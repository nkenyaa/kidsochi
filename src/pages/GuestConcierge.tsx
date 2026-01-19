import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Bot, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ChatBubble, QuickActions, ChatInput } from '@/components/concierge';
import {
  conciergeStore,
  guestQuickActions,
  type ConciergeMessage,
  type ConciergeAction,
} from '@/data/concierge-store';
import { sendMessageToAI, createConciergeMessage } from '@/services/ai-concierge';

interface GuestConciergeProps {
  isOpen?: boolean;
  onClose?: () => void;
  embedded?: boolean;
}

const GuestConcierge: React.FC<GuestConciergeProps> = ({
  isOpen = true,
  onClose,
  embedded = false,
}) => {
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ConciergeMessage[]>([
    conciergeStore.getGreeting(false),
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      // Add user message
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

        // Call real AI (guest context - not authenticated)
        const response = await sendMessageToAI(conversationHistory, { isAuthenticated: false });
        const aiMessage = createConciergeMessage(response);
        
        setMessages((prev) => [...prev, aiMessage]);
      } catch (error) {
        console.error('AI error:', error);
        // Fallback to local response
        const fallbackResponse = conciergeStore.processMessage(text);
        setMessages((prev) => [...prev, fallbackResponse]);
      } finally {
        setIsTyping(false);
      }
    },
    [messages]
  );

  const handleActionClick = (action: ConciergeAction) => {
    if (action.type === 'link' && action.href) {
      navigate(action.href);
      onClose?.();
    } else if (action.type === 'contact' && action.phone) {
      window.open(`tel:${action.phone}`, '_self');
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  const content = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-accent-cyan/10 to-accent-purple/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Помощник</h3>
            <p className="text-xs text-muted-foreground">Kids Academy</p>
          </div>
        </div>
        {!embedded && onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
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

      {/* Quick Actions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-muted-foreground mb-2">Быстрые вопросы:</p>
          <QuickActions
            actions={guestQuickActions}
            onActionClick={sendMessage}
          />
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border bg-background/50">
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => sendMessage(input)}
          placeholder="Задайте вопрос..."
          disabled={isTyping}
        />
      </div>
    </div>
  );

  if (embedded) {
    return <div className="h-full">{content}</div>;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Chat window */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] h-[600px] max-h-[80vh] z-50 rounded-2xl overflow-hidden shadow-2xl bg-background border border-border"
          >
            {content}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Floating button to open concierge
export const ConciergeFAB: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-accent-cyan to-accent-purple text-white shadow-lg shadow-accent-purple/30 flex items-center justify-center"
      >
        <Sparkles className="w-6 h-6" />
      </motion.button>

      <GuestConcierge
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};

export default GuestConcierge;
