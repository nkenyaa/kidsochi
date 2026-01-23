import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UserContext {
  isAuthenticated: boolean;
  role?: 'parent' | 'student' | 'teacher' | 'admin';
  childName?: string;
  groupName?: string;
  tomorrowSchedule?: Array<{ time: string; subject: string; teacher: string }>;
  homeworkDeadlines?: Array<{ title: string; subject: string; dueDate: string; urgent: boolean }>;
  unreadMessages?: number;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Требуется авторизация' }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing Supabase configuration");
      return new Response(
        JSON.stringify({ error: 'Сервис не настроен' }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({ error: 'Недействительный токен' }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = user.id;
    console.log("Authenticated user:", userId);

    const { messages, context } = await req.json() as {
      messages: ChatMessage[];
      context?: UserContext;
    };

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("AI service not configured");
    }

    console.log("Processing AI concierge request:", {
      userId,
      messageCount: messages.length,
      isAuthenticated: context?.isAuthenticated,
      role: context?.role,
    });

    // Build context-aware system prompt
    const systemPrompt = buildSystemPrompt(context);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Слишком много запросов. Попробуйте через минуту." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Сервис временно недоступен. Попробуйте позже." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "Извините, не удалось получить ответ.";

    console.log("AI response generated successfully for user:", userId);

    return new Response(
      JSON.stringify({ 
        content,
        suggestions: generateSuggestions(content, context),
        actions: generateActions(content, context),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("AI concierge error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Произошла ошибка",
        content: "Извините, сейчас я не могу ответить. Попробуйте позже или свяжитесь с администрацией по телефону.",
        actions: [
          { label: "Позвонить", type: "contact", phone: "+7 (800) 123-45-67" }
        ]
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function buildSystemPrompt(context?: UserContext): string {
  const basePrompt = `Ты — дружелюбный помощник детского образовательного центра "Kids Academy" в Сочи. 
Твоя задача — помогать родителям и посетителям с информацией о центре.

ВАЖНЫЕ ПРАВИЛА:
1. Отвечай ТОЛЬКО на русском языке
2. Будь кратким и конкретным (2-4 предложения)
3. Используй эмодзи умеренно для дружелюбности
4. НИКОГДА не выдумывай информацию — если не знаешь точного ответа, предложи связаться с администрацией
5. Не упоминай, что ты ИИ или бот — просто помогай

ИНФОРМАЦИЯ О ЦЕНТРЕ:
- Филиалы: Центральный (ул. Ленина, 15), Приморский (ул. Морская, 42)
- Программы: Раннее развитие (1.5-3 года), Подготовка к школе (4-6 лет), Начальная школа (7-10 лет), Языки, Творчество, Спорт
- Стоимость: от 15 000 ₽/месяц (зависит от программы)
- Телефон: +7 (800) 123-45-67
- Пробное занятие: бесплатно`;

  if (context?.isAuthenticated && context.childName) {
    let contextInfo = `\n\nКОНТЕКСТ ПОЛЬЗОВАТЕЛЯ:
- Ребёнок: ${context.childName}
- Группа: ${context.groupName || 'не указана'}`;

    if (context.tomorrowSchedule && context.tomorrowSchedule.length > 0) {
      const scheduleText = context.tomorrowSchedule
        .map(s => `  • ${s.time} — ${s.subject} (${s.teacher})`)
        .join('\n');
      contextInfo += `\n- Расписание на завтра:\n${scheduleText}`;
    } else {
      contextInfo += `\n- Расписание на завтра: занятий нет`;
    }

    if (context.homeworkDeadlines && context.homeworkDeadlines.length > 0) {
      const hwText = context.homeworkDeadlines
        .map(h => `  • ${h.title} (${h.subject})${h.urgent ? ' — СРОЧНО!' : ''}`)
        .join('\n');
      contextInfo += `\n- Домашние задания:\n${hwText}`;
    } else {
      contextInfo += `\n- Домашние задания: всё выполнено`;
    }

    if (context.unreadMessages && context.unreadMessages > 0) {
      contextInfo += `\n- Непрочитанных сообщений: ${context.unreadMessages}`;
    }

    return basePrompt + contextInfo;
  }

  return basePrompt;
}

function generateSuggestions(content: string, context?: UserContext): string[] | undefined {
  const lowerContent = content.toLowerCase();
  
  // Don't add suggestions if the response already seems complete
  if (lowerContent.includes('свяжитесь') || lowerContent.includes('позвоните')) {
    return undefined;
  }

  if (context?.isAuthenticated) {
    if (lowerContent.includes('расписани')) {
      return ['Домашние задания', 'Связаться с учителем'];
    }
    if (lowerContent.includes('задани') || lowerContent.includes('домаш')) {
      return ['Расписание на завтра', 'Открыть чат'];
    }
    return undefined;
  }

  // Guest suggestions
  if (lowerContent.includes('программ')) {
    return ['Стоимость обучения', 'Записаться на экскурсию'];
  }
  if (lowerContent.includes('стоимост') || lowerContent.includes('цен')) {
    return ['Какие программы есть?', 'Как записаться?'];
  }
  
  return undefined;
}

function generateActions(content: string, context?: UserContext): Array<{label: string; type: string; href?: string; phone?: string}> | undefined {
  const lowerContent = content.toLowerCase();
  const actions: Array<{label: string; type: string; href?: string; phone?: string}> = [];

  // Authenticated user actions
  if (context?.isAuthenticated) {
    if (lowerContent.includes('расписани')) {
      actions.push({ label: 'Открыть расписание', type: 'link', href: '/dashboard/schedule' });
    }
    if (lowerContent.includes('задани') || lowerContent.includes('домаш')) {
      actions.push({ label: 'Все задания', type: 'link', href: '/dashboard/homework' });
    }
    if (lowerContent.includes('сообщени') || lowerContent.includes('чат')) {
      actions.push({ label: 'Открыть чат', type: 'link', href: '/dashboard/chat' });
    }
    if (lowerContent.includes('учител')) {
      actions.push({ label: 'Написать учителю', type: 'link', href: '/dashboard/chat' });
    }
  } else {
    // Guest actions
    if (lowerContent.includes('запис') || lowerContent.includes('заявк')) {
      actions.push({ label: 'Оставить заявку', type: 'link', href: '/apply' });
    }
    if (lowerContent.includes('адрес') || lowerContent.includes('филиал') || lowerContent.includes('карт')) {
      actions.push({ label: 'Контакты', type: 'link', href: '/contacts' });
    }
    if (lowerContent.includes('программ')) {
      actions.push({ label: 'Все программы', type: 'link', href: '/programs' });
    }
  }

  // Always offer phone contact for complex queries
  if (lowerContent.includes('позвонит') || lowerContent.includes('свяжит') || lowerContent.includes('администра')) {
    actions.push({ label: 'Позвонить', type: 'contact', phone: '+7 (800) 123-45-67' });
  }

  return actions.length > 0 ? actions : undefined;
}
