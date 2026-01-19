import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/i18n';
import { conciergeStore, type ConciergeMessage } from '@/data/concierge-store';
import { sendMessageToAI, createConciergeMessage } from '@/services/ai-concierge';

interface AssistantBubbleProps {
  className?: string;
}

const AssistantBubble: React.FC<AssistantBubbleProps> = ({ className }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [messages, setMessages] = React.useState<ConciergeMessage[]>([]);
  const [isTyping, setIsTyping] = React.useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const suggestions = [
    'Как записаться на пробное занятие?',
    'Какие программы есть для детей 5 лет?',
    'Какой график работы?',
  ];

  React.useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([conciergeStore.getGreeting(false)]);
    }
  }, [isOpen, messages.length]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = React.useCallback(async () => {
    if (!message.trim() || isTyping) return;

    const userMessage: ConciergeMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentMessage = message;
    setMessage('');
    setIsTyping(true);

    try {
      // Build conversation history
      const conversationHistory = messages
        .filter(m => !m.isLoading)
        .map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({ role: 'user', content: currentMessage });

      // Call real AI
      const response = await sendMessageToAI(conversationHistory, { isAuthenticated: false });
      const aiMessage = createConciergeMessage(response);
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI error:', error);
      const fallbackResponse = conciergeStore.processMessage(currentMessage);
      setMessages((prev) => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  }, [message, messages, isTyping]);

  const handleSuggestionClick = (suggestion: string) => {
    setMessage(suggestion);
  };

  const handleFullScreen = () => {
    setIsOpen(false);
    navigate('/concierge');
  };

  return (
    <div className={cn('fixed bottom-20 md:bottom-6 right-4 z-40', className)}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute bottom-16 right-0 w-80 sm:w-96 glass-strong rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-accent-cyan/10 to-accent-purple/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-cyan to-accent-pink flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">
                    {t('assistant.title')}
                  </h3>
                  <button 
                    onClick={handleFullScreen}
                    className="text-xs text-accent-cyan hover:underline"
                  >
                    Открыть на весь экран
                  </button>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
                aria-label={t('assistant.close')}
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="h-72 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-accent-pink flex-shrink-0 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={cn(
                    'rounded-2xl px-4 py-3 max-w-[80%]',
                    msg.role === 'user' 
                      ? 'bg-accent-cyan text-white rounded-tr-sm' 
                      : 'bg-secondary rounded-tl-sm'
                  )}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-cyan to-accent-pink flex-shrink-0 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3">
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
                </div>
              )}

              {messages.length <= 1 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground px-2">
                    {t('assistant.suggestions')}
                  </p>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setMessage(suggestion);
                      }}
                      className="block w-full text-left px-4 py-2 rounded-xl text-sm text-foreground bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={t('assistant.placeholder')}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent-cyan/50"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || isTyping}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                  aria-label={t('assistant.send')}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? t('assistant.close') : t('assistant.open')}
        className={cn(
          'w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300',
          isOpen
            ? 'bg-secondary text-foreground'
            : 'bg-gradient-to-r from-accent-cyan to-accent-pink text-white'
        )}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <>
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent-yellow animate-pulse" />
          </>
        )}
      </motion.button>
    </div>
  );
};

export { AssistantBubble };
