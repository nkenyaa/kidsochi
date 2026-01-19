import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, ArrowLeft, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { ChatBubble, QuickActions, ChatInput } from '@/components/concierge';
import { useAuth } from '@/contexts/AuthContext';
import {
  conciergeStore,
  authQuickActions,
  type ConciergeMessage,
  type ConciergeAction,
} from '@/data/concierge-store';
import { sendMessageToAI, createConciergeMessage } from '@/services/ai-concierge';

const DashboardConcierge = () => {
  const navigate = useNavigate();
  const { user, selectedChild } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const userName = selectedChild?.firstName || 'Пользователь';
  const [messages, setMessages] = useState<ConciergeMessage[]>([
    conciergeStore.getGreeting(true, userName),
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Get user context for AI
  const userContext = conciergeStore.getMockUserContext();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const userMessage: ConciergeMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsTyping(true);

      try {
        // Build conversation history for AI
        const conversationHistory = messages
          .filter(m => !m.isLoading)
          .map(m => ({ role: m.role, content: m.content }));
        
        // Add current user message
        conversationHistory.push({ role: 'user', content: text });

        // Call real AI
        const response = await sendMessageToAI(conversationHistory, userContext);
        const aiMessage = createConciergeMessage(response);
        
        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        console.error('AI error:', error);
        // Fallback to local response
        const fallbackResponse = conciergeStore.processMessage(text, userContext);
        setMessages((prev) => [...prev, fallbackResponse]);
      } finally {
        setIsTyping(false);
      }
    },
    [messages, userContext]
  );

  const handleActionClick = (action: ConciergeAction) => {
    if (action.type === 'link' && action.href) {
      navigate(action.href);
    } else if (action.type === 'contact' && action.phone) {
      window.open(`tel:${action.phone}`, '_self');
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold">Помощник</h1>
            <p className="text-xs text-muted-foreground">
              Отвечу на вопросы и помогу найти информацию
            </p>
          </div>
        </div>
      </header>

      {/* Context Banner */}
      <div className="px-4 pt-4">
        <GlassCard className="p-3 bg-gradient-to-r from-accent-cyan/5 to-accent-purple/5 border-accent-purple/20">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-accent-purple" />
            <div className="text-sm">
              <span className="text-muted-foreground">Привязан к профилю: </span>
              <span className="font-medium text-foreground">
                {userContext.childName} ({userContext.groupName})
              </span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <ChatBubble
              key={message.id}
              message={message}
              onSuggestionClick={handleSuggestionClick}
              onActionClick={handleActionClick}
            />
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="glass rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-muted-foreground"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions (shown when few messages) */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-muted-foreground mb-2">Быстрые вопросы:</p>
          <QuickActions
            actions={authQuickActions}
            onActionClick={sendMessage}
          />
        </div>
      )}

      {/* Input */}
      <div className="sticky bottom-20 p-4 bg-background/80 backdrop-blur-xl border-t border-border">
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => sendMessage(input)}
          placeholder="Спросите о расписании, заданиях..."
          disabled={isTyping}
        />
      </div>

      <GlassBottomNav />
    </div>
  );
};

export default DashboardConcierge;
