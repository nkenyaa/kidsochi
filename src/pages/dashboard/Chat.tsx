import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Users, Shield, Search } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { ChatRoomCard, ChatConversation } from '@/components/chat';
import { useChatRooms, useTotalUnreadCount } from '@/hooks/useChat';
import type { ChatRoom as ServiceChatRoom, ThreadType } from '@/services/chat';
import type { ExtendedChatRoom, ThreadType as MockThreadType } from '@/data/chat-store';

// Adapter function to convert service room to UI format
const adaptRoomForUI = (room: ServiceChatRoom): ExtendedChatRoom => ({
  id: room.id,
  name: room.name || 'Чат',
  type: room.roomType as MockThreadType,
  participants: [],
  unreadCount: room.unreadCount,
  createdAt: room.createdAt,
  updatedAt: room.lastMessage?.createdAt || room.createdAt,
  lastMessage: room.lastMessage ? {
    id: room.lastMessage.id,
    roomId: room.lastMessage.roomId,
    senderId: room.lastMessage.senderId,
    content: room.lastMessage.content,
    attachments: room.lastMessage.attachments,
    isRead: room.lastMessage.isRead,
    createdAt: room.lastMessage.createdAt,
  } : undefined,
  description: '',
  isOnline: false,
});

const threadFilters: { id: ThreadType | 'all'; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'Все', icon: MessageCircle },
  { id: 'direct', label: 'Личные', icon: MessageCircle },
  { id: 'admin_support', label: 'Поддержка', icon: Shield },
  { id: 'class_announcement', label: 'Объявления', icon: Users },
];

const Chat = () => {
  const { t } = useTranslation();
  const { user, profile } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState<ThreadType | 'all'>('all');
  const [selectedRoom, setSelectedRoom] = useState<ExtendedChatRoom | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Get current user info from auth
  const currentUserId = user?.id || '';
  const currentUserName = profile?.full_name || 'Пользователь';
  const currentUserRole = 'parent' as const;
  
  // Fetch chat rooms
  const { data: rawRooms = [], isLoading, refetch } = useChatRooms(currentUserId);
  const { data: totalUnread = 0 } = useTotalUnreadCount(currentUserId);
  
  // Transform and filter rooms
  const rooms = useMemo(() => {
    let list = rawRooms.map(adaptRoomForUI);
    
    if (selectedFilter !== 'all') {
      list = list.filter(r => r.type === selectedFilter);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      list = list.filter(r => 
        r.name.toLowerCase().includes(query)
      );
    }
    
    return list;
  }, [rawRooms, selectedFilter, searchQuery]);
  
  if (selectedRoom) {
    return (
      <ChatConversation
        room={selectedRoom}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        currentUserRole={currentUserRole}
        onBack={() => {
          setSelectedRoom(null);
          refetch();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold">{t('nav.chat')}</h1>
              {totalUnread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-accent-pink text-white text-xs font-bold">
                  {totalUnread}
                </span>
              )}
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по чатам..."
              className="pl-10 rounded-xl"
            />
          </div>
        </div>
        
        {/* Thread type filters */}
        <div className="px-4 pb-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2">
            {threadFilters.map((filter) => {
              const Icon = filter.icon;
              const isActive = selectedFilter === filter.id;
              
              return (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all',
                    isActive 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>
      
      {/* Chat list */}
      <main className="p-4 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {rooms.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <MessageCircle className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Нет чатов</h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">
                  {searchQuery 
                    ? 'По вашему запросу ничего не найдено'
                    : 'Здесь появятся ваши переписки с педагогами'}
                </p>
              </motion.div>
            ) : (
              rooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ChatRoomCard
                    room={room}
                    currentUserId={currentUserId}
                    onClick={() => setSelectedRoom(room)}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        )}
      </main>
      
      <GlassBottomNav />
    </div>
  );
};

export default Chat;
