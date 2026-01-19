import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Bot, User, ExternalLink, Phone, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ConciergeMessage, ConciergeAction } from '@/data/concierge-store';

// Chat Message Bubble
interface ChatBubbleProps {
  message: ConciergeMessage;
  onSuggestionClick?: (suggestion: string) => void;
  onActionClick?: (action: ConciergeAction) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  onSuggestionClick,
  onActionClick,
}) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-gradient-to-br from-accent-cyan to-accent-purple text-white'
        )}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Content */}
      <div className={cn('flex flex-col gap-2 max-w-[85%]', isUser && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3',
            isUser
              ? 'bg-primary text-primary-foreground rounded-tr-sm'
              : 'glass rounded-tl-sm'
          )}
        >
          {message.isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Думаю...</span>
            </div>
          ) : (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          )}
        </div>

        {/* Actions */}
        {!message.isLoading && message.actions && message.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.actions.map((action, index) => (
              <Button
                key={index}
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5"
                onClick={() => onActionClick?.(action)}
              >
                {action.type === 'link' && <ExternalLink className="w-3.5 h-3.5" />}
                {action.type === 'contact' && <Phone className="w-3.5 h-3.5" />}
                {action.label}
              </Button>
            ))}
          </div>
        )}

        {/* Suggestions */}
        {!message.isLoading && message.suggestions && message.suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {message.suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => onSuggestionClick?.(suggestion)}
                className="px-3 py-1.5 text-xs rounded-full bg-secondary/80 hover:bg-secondary text-foreground transition-colors flex items-center gap-1"
              >
                {suggestion}
                <ChevronRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <p className="text-xs text-muted-foreground px-1">
          {message.timestamp.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </motion.div>
  );
};

// Quick Actions Grid
interface QuickActionsProps {
  actions: Array<{ id: string; label: string; icon: string; query: string }>;
  onActionClick: (query: string) => void;
  className?: string;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  actions,
  onActionClick,
  className,
}) => {
  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-3 gap-2', className)}>
      {actions.map((action) => (
        <motion.button
          key={action.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onActionClick(action.query)}
          className="flex items-center gap-2 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-left"
        >
          <span className="text-xl">{action.icon}</span>
          <span className="text-sm font-medium text-foreground">{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
};

// Chat Input
interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  placeholder = 'Введите сообщение...',
  disabled = false,
  className,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim()) onSend();
    }
  };

  return (
    <div className={cn('flex gap-2', className)}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="flex-1 h-12 px-4 rounded-xl bg-secondary/50 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm"
      />
      <Button
        onClick={onSend}
        disabled={disabled || !value.trim()}
        className="h-12 px-6"
      >
        Отправить
      </Button>
    </div>
  );
};

// Typing Indicator
export const TypingIndicator: React.FC = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="flex items-center gap-2 text-muted-foreground text-sm"
  >
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-muted-foreground"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.1,
          }}
        />
      ))}
    </div>
    <span>Помощник печатает...</span>
  </motion.div>
);
