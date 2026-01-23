import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FeedbackRequest {
  homeworkTitle: string;
  homeworkDescription: string;
  rubric?: string;
  maxGrade?: number;
  studentName: string;
  studentSubmission: string;
  attachmentNames?: string[];
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: FeedbackRequest = await req.json();
    const { 
      homeworkTitle, 
      homeworkDescription, 
      rubric, 
      maxGrade, 
      studentName, 
      studentSubmission,
      attachmentNames 
    } = body;

    console.log(`Generating feedback for ${studentName}'s submission on: ${homeworkTitle}`);

    const systemPrompt = `Ты — опытный педагог детского образовательного центра "Kids Academy" в России. Твоя задача — помочь учителю написать конструктивный и доброжелательный комментарий к работе ученика.

Правила:
1. Пиши на русском языке
2. Комментарий должен быть позитивным и мотивирующим
3. Отмечай сильные стороны работы
4. Давай конкретные советы по улучшению (если нужно)
5. Используй простой, понятный язык
6. Комментарий должен быть 2-4 предложения
7. Учитывай возраст детей (5-8 лет) — избегай сложных терминов
8. Также предложи оценку, если указана максимальная оценка

Формат ответа — JSON:
{
  "feedback": "Твой комментарий здесь",
  "suggestedGrade": число или null,
  "strengths": ["сильная сторона 1", "сильная сторона 2"],
  "improvements": ["что можно улучшить"] 
}`;

    const userPrompt = `Задание: ${homeworkTitle}
Описание: ${homeworkDescription}
${rubric ? `Критерии оценивания:\n${rubric}` : ''}
${maxGrade ? `Максимальная оценка: ${maxGrade}` : ''}

Имя ученика: ${studentName}
Ответ ученика: ${studentSubmission || 'Нет текстового ответа'}
${attachmentNames?.length ? `Прикреплённые файлы: ${attachmentNames.join(', ')}` : ''}

Сгенерируй комментарий для этой работы.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Слишком много запросов. Попробуйте позже." }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Исчерпан лимит AI. Пополните баланс." }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Ошибка AI сервиса" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return new Response(
        JSON.stringify({ error: "Пустой ответ от AI" }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse JSON from content
    let parsed;
    try {
      // Extract JSON from potential markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      const jsonStr = jsonMatch[1]?.trim() || content.trim();
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      console.log("Raw AI response:", content);
      // Fallback: treat content as plain text feedback
      parsed = {
        feedback: content.trim(),
        suggestedGrade: null,
        strengths: [],
        improvements: []
      };
    }

    console.log("Generated feedback successfully");

    return new Response(
      JSON.stringify(parsed),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("Error generating feedback:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Неизвестная ошибка" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
