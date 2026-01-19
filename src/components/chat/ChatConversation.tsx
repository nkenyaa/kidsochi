import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, MoreVertical, Phone, Info, Send, Paperclip, 
  Image, X, Check, CheckCheck, Clock, AlertTriangle,
  Calendar, BookOpen, UserMinus, Flag, Ban, VolumeX
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { 
  chatStore, 
  type ExtendedChatRoom, 
  type ExtendedChatMessage,
  type QuickActionType,
  quickActionLabels,
} from '@/data/chat-store';
import { toast } from '@/hooks/use-toast';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ChatConversationProps {
  room: ExtendedChatRoom;
  currentUserId: string;
  currentUserName: string;
  currentUserRole: 'parent' | 'teacher' | 'admin';
  onBack: () => void;
}

const quickActions: QuickActionType[] = [
  'meeting_request',
  'homework_question', 
  'absence_report',
  'schedule_question',
];

export const ChatConversation: React.FC<ChatConversationProps> = ({
  room,
  currentUserId,
  currentUserName,
  currentUserRole,
  onBack,
}) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ExtendedChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportingMessageId, setReportingMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const canWrite = room.type !== 'class_announcement' || room.canWrite;
  const autoReply = chatStore.getAutoReply(room.id);
  
  useEffect(() => {
    setMessages(chatStore.getMessages(room.id));
    chatStore.markRoomAsRead(room.id);
  }, [room.id]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const newMessage = chatStore.sendMessage(
      room.id,
      currentUserId,
      currentUserName,
      currentUserRole,
      inputValue.trim()
    );
    
    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setShowQuickActions(false);
  };
  
  const handleQuickAction = (actionType: QuickActionType) => {
    const action = quickActionLabels[actionType];
    setInputValue(action.template + ' ');
    setShowQuickActions(false);
  };
  
  const handleReport = (messageId: string) => {
    setReportingMessageId(messageId);
    setShowReportDialog(true);
  };
  
  const submitReport = (reason: string) => {
    if (reportingMessageId) {
      chatStore.reportMessage(reportingMessageId, reason);
      toast({
        title: 'Жалоба отправлена',
        description: 'Мы рассмотрим ваше обращение в ближайшее время',
      });
    }
    setShowReportDialog(false);
    setReportingMessageId(null);
  };
  
  const formatMessageTime = (date: Date) => {
    return format(new Date(date), 'HH:mm');
  };
  
  const formatDateSeparator = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) return 'Сегодня';
    if (isYesterday(d)) return 'Вчера';
    return format(d, 'd MMMM', { locale: ru });
  };
  
  const getQuickActionIcon = (type: QuickActionType) => {
    switch (type) {
      case 'meeting_request': return Calendar;
      case 'homework_question': return BookOpen;
      case 'absence_report': return UserMinus;
      case 'schedule_question': return Clock;
    }
  };
  
  // Group messages by date
  const groupedMessages: { date: Date; messages: ExtendedChatMessage[] }[] = [];
  messages.forEach(msg => {
    const msgDate = new Date(msg.createdAt);
    const lastGroup = groupedMessages[groupedMessages.length - 1];
    
    if (!lastGroup || !isSameDay(new Date(lastGroup.date), msgDate)) {
      groupedMessages.push({ date: msgDate, messages: [msg] });
    } else {
      lastGroup.messages.push(msg);
    }
  });

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40 flex-shrink-0">
        <div className="px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="rounded-xl flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex-1 min-w-0">
              <h1 className="font-semibold truncate">{room.name}</h1>
              <p className="text-xs text-muted-foreground">
                {room.isOnline ? (
                  <span className="text-accent-green">В сети</span>
                ) : room.lastSeen ? (
                  `Был(а) ${format(new Date(room.lastSeen), "d MMM в HH:mm", { locale: ru })}`
                ) : (
                  room.description
                )}
              </p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Info className="w-4 h-4 mr-2" />
                  Информация
                </DropdownMenuItem>
                {room.type === 'direct' && (
                  <DropdownMenuItem>
                    <Phone className="w-4 h-4 mr-2" />
                    Позвонить
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <VolumeX className="w-4 h-4 mr-2" />
                  Тихий режим
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">
                  <Ban className="w-4 h-4 mr-2" />
                  Заблокировать
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Auto-reply notice */}
        {autoReply && (
          <div className="flex justify-center">
            <div className="px-4 py-2 rounded-xl bg-accent-yellow/10 border border-accent-yellow/20 text-sm text-center">
              <Clock className="w-4 h-4 inline mr-2 text-accent-yellow" />
              {autoReply}
            </div>
          </div>
        )}
        
        {groupedMessages.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-3">
            {/* Date separator */}
            <div className="flex justify-center">
              <span className="px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">
                {formatDateSeparator(group.date)}
              </span>
            </div>
            
            {/* Messages */}
            {group.messages.map((msg, msgIdx) => {
              const isOwn = msg.senderId === currentUserId;
              const isSystem = msg.isSystemMessage;
              
              if (isSystem) {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className="max-w-[90%] px-4 py-3 rounded-xl bg-muted/50 text-sm text-center whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                );
              }
              
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[80%] px-4 py-3 rounded-2xl relative group',
                      isOwn 
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'glass rounded-bl-md'
                    )}
                  >
                    {/* Quick action badge */}
                    {msg.quickActionType && (
                      <div className={cn(
                        'text-xs font-medium mb-1 flex items-center gap-1',
                        isOwn ? 'text-primary-foreground/70' : 'text-accent-cyan'
                      )}>
                        {React.createElement(getQuickActionIcon(msg.quickActionType), { className: 'w-3 h-3' })}
                        {quickActionLabels[msg.quickActionType].label}
                      </div>
                    )}
                    
                    {/* Sender name for group chats */}
                    {!isOwn && room.type !== 'direct' && (
                      <p className="text-xs font-medium text-accent-purple mb-1">
                        {msg.senderName}
                      </p>
                    )}
                    
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    
                    {/* Attachments */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {msg.attachments.map(att => (
                          <div
                            key={att.id}
                            className={cn(
                              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
                              isOwn ? 'bg-primary-foreground/10' : 'bg-muted/50'
                            )}
                          >
                            <Paperclip className="w-4 h-4" />
                            <span className="truncate">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Time and status */}
                    <div className={cn(
                      'flex items-center gap-1 mt-1',
                      isOwn ? 'justify-end' : 'justify-start'
                    )}>
                      <span className={cn(
                        'text-[10px]',
                        isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground'
                      )}>
                        {formatMessageTime(new Date(msg.createdAt))}
                      </span>
                      {isOwn && (
                        msg.status === 'read' ? (
                          <CheckCheck className="w-3.5 h-3.5 text-accent-cyan" />
                        ) : msg.status === 'delivered' ? (
                          <CheckCheck className="w-3.5 h-3.5 text-primary-foreground/60" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-primary-foreground/60" />
                        )
                      )}
                    </div>
                    
                    {/* Report button (hidden until hover) */}
                    {!isOwn && (
                      <button
                        onClick={() => handleReport(msg.id)}
                        className="absolute -right-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-muted"
                      >
                        <Flag className="w-4 h-4 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        ))}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Quick actions */}
      <AnimatePresence>
        {showQuickActions && canWrite && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-2"
          >
            <div className="flex flex-wrap gap-2">
              {quickActions.map(action => {
                const Icon = getQuickActionIcon(action);
                return (
                  <button
                    key={action}
                    onClick={() => handleQuickAction(action)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-sm"
                  >
                    <Icon className="w-4 h-4 text-accent-cyan" />
                    {quickActionLabels[action].label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Composer */}
      {canWrite ? (
        <div className="glass-strong safe-bottom p-4 flex-shrink-0">
          <div className="flex items-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl flex-shrink-0"
              onClick={() => setShowQuickActions(!showQuickActions)}
            >
              {showQuickActions ? <X className="w-5 h-5" /> : <Paperclip className="w-5 h-5" />}
            </Button>
            
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Сообщение..."
              className="min-h-[44px] max-h-[120px] rounded-xl resize-none flex-1"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            
            <Button
              size="icon"
              className="rounded-xl flex-shrink-0"
              onClick={handleSend}
              disabled={!inputValue.trim()}
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="glass-strong safe-bottom p-4 flex-shrink-0">
          <p className="text-center text-sm text-muted-foreground">
            Только учителя и администраторы могут писать в этот канал
          </p>
        </div>
      )}
      
      {/* Report dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Пожаловаться на сообщение</DialogTitle>
            <DialogDescription>
              Выберите причину жалобы. Мы рассмотрим ваше обращение в течение 24 часов.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {['Спам', 'Оскорбление', 'Неуместный контент', 'Другое'].map(reason => (
              <button
                key={reason}
                onClick={() => submitReport(reason)}
                className="w-full p-3 text-left rounded-xl hover:bg-muted transition-colors"
              >
                {reason}
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReportDialog(false)}>
              Отмена
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
