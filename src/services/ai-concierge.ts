import { supabase } from '@/integrations/supabase/client';
import type { ConciergeMessage, ConciergeAction, UserContext } from '@/data/concierge-store';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AIResponse {
  content: string;
  suggestions?: string[];
  actions?: ConciergeAction[];
  error?: string;
}

export async function sendMessageToAI(
  messages: ChatMessage[],
  context?: UserContext
): Promise<AIResponse> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-concierge', {
      body: { 
        messages,
        context: context ? {
          ...context,
          homeworkDeadlines: context.homeworkDeadlines?.map(h => ({
            ...h,
            dueDate: h.dueDate instanceof Date ? h.dueDate.toISOString() : h.dueDate,
          })),
        } : undefined,
      },
    });

    if (error) {
      console.error('AI concierge error:', error);
      throw new Error(error.message || 'Ошибка сервиса');
    }

    return {
      content: data.content || 'Извините, не удалось получить ответ.',
      suggestions: data.suggestions,
      actions: data.actions,
    };
  } catch (error) {
    console.error('Failed to send message to AI:', error);
    
    // Return a graceful fallback
    return {
      content: 'Извините, сейчас я не могу ответить. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.',
      actions: [
        { label: 'Позвонить', type: 'contact', phone: '+7 (800) 123-45-67' },
      ],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export function createConciergeMessage(
  response: AIResponse,
  isLoading = false
): ConciergeMessage {
  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: response.content,
    timestamp: new Date(),
    suggestions: response.suggestions,
    actions: response.actions,
    isLoading,
  };
}
