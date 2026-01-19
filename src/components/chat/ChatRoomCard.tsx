import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Users, Shield, ChevronRight, Check, CheckCheck } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';
import type { ExtendedChatRoom, ThreadType } from '@/data/chat-store';
import { threadTypeLabels } from '@/data/chat-store';
import { format, isToday, isYesterday } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ChatRoomCardProps {
  room: ExtendedChatRoom;
  currentUserId: string;
  onClick: () => void;
}

export const ChatRoomCard: React.FC<ChatRoomCardProps> = ({
  room,
  currentUserId,
  onClick,
}) => {
  const lastMessage = room.lastMessage;
  const isUnread = (room.unreadCount || 0) > 0;
  
  const formatTime = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) {
      return format(d, 'HH:mm');
    }
    if (isYesterday(d)) {
      return 'Вчера';
    }
    return format(d, 'd MMM', { locale: ru });
  };
  
  const getTypeIcon = (type: ThreadType) => {
    switch (type) {
      case 'admin_support':
        return <Shield className="w-5 h-5" />;
      case 'class_announcement':
        return <Users className="w-5 h-5" />;
      default:
        return <MessageCircle className="w-5 h-5" />;
    }
  };
  
  const getAvatarColor = (type: ThreadType) => {
    switch (type) {
      case 'admin_support':
        return 'bg-accent-purple/20 text-accent-purple';
      case 'class_announcement':
        return 'bg-accent-pink/20 text-accent-pink';
      default:
        return 'bg-accent-cyan/20 text-accent-cyan';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
    >
      <GlassCard
        className={cn(
          'p-4 cursor-pointer transition-all hover:shadow-lg',
          isUnread && 'border-l-4 border-l-accent-cyan'
        )}
        onClick={onClick}
      >
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className={cn(
              'w-12 h-12 rounded-full flex items-center justify-center',
              getAvatarColor(room.type)
            )}>
              {getTypeIcon(room.type)}
            </div>
            {room.isOnline && room.type === 'direct' && (
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-accent-green border-2 border-background" />
            )}
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={cn('font-semibold truncate', isUnread && 'text-foreground')}>
                {room.name}
              </h3>
              {room.type !== 'direct' && (
                <Chip 
                  variant={threadTypeLabels[room.type].color as any} 
                  size="sm"
                >
                  {room.type === 'admin_support' ? 'Поддержка' : 'Объявления'}
                </Chip>
              )}
            </div>
            
            {room.description && room.type === 'direct' && (
              <p className="text-xs text-muted-foreground">{room.description}</p>
            )}
            
            {lastMessage && (
              <p className={cn(
                'text-sm truncate mt-1',
                isUnread ? 'text-foreground font-medium' : 'text-muted-foreground'
              )}>
                {lastMessage.senderId === currentUserId && (
                  <span className="inline-flex items-center gap-0.5 mr-1">
                    {lastMessage.isRead ? (
                      <CheckCheck className="w-3.5 h-3.5 text-accent-cyan" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </span>
                )}
                {lastMessage.content.slice(0, 50)}
                {lastMessage.content.length > 50 && '...'}
              </p>
            )}
          </div>
          
          {/* Meta */}
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className="text-xs text-muted-foreground">
              {formatTime(new Date(room.updatedAt))}
            </span>
            {isUnread && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-accent-cyan text-white text-xs font-bold flex items-center justify-center">
                {room.unreadCount}
              </span>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};
