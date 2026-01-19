import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Users, Shield, Search, Plus, Clock } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { ChatRoomCard, ChatConversation } from '@/components/chat';
import { chatStore, type ExtendedChatRoom, type ThreadType } from '@/data/chat-store';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const threadFilters: { id: ThreadType | 'all'; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'Все', icon: MessageCircle },
  { id: 'direct', label: 'С родителями', icon: MessageCircle },
  { id: 'class_announcement', label: 'Объявления', icon: Users },
];

const TeacherChats = () => {
  const { t } = useTranslation();
  const [selectedFilter, setSelectedFilter] = useState<ThreadType | 'all'>('all');
  const [selectedRoom, setSelectedRoom] = useState<ExtendedChatRoom | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [showQuietHoursDialog, setShowQuietHoursDialog] = useState(false);
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  
  // Mock current teacher
  const currentUserId = 'teacher-1';
  const currentUserName = 'Елена Петрова';
  const currentUserRole = 'teacher' as const;
  
  // Get rooms (mock teacher rooms)
  const rooms = useMemo(() => {
    // For demo, we'll reuse the same store but filter differently
    let list: ExtendedChatRoom[] = [
      {
        id: 'room-t1',
        type: 'direct',
        name: 'Анна Иванова',
        description: 'Родитель Маши',
        participants: [
          { userId: 'teacher-1', name: 'Елена Петрова', role: 'teacher', isOnline: true },
          { userId: 'parent-1', name: 'Анна Иванова', role: 'parent', isOnline: true },
        ],
        isOnline: true,
        unreadCount: 1,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: 'room-t2',
        type: 'direct',
        name: 'Мария Сидорова',
        description: 'Родитель Пети',
        participants: [
          { userId: 'teacher-1', name: 'Елена Петрова', role: 'teacher', isOnline: true },
          { userId: 'parent-2', name: 'Мария Сидорова', role: 'parent', isOnline: false, lastSeen: new Date(Date.now() - 1 * 60 * 60 * 1000) },
        ],
        isOnline: false,
        lastSeen: new Date(Date.now() - 1 * 60 * 60 * 1000),
        unreadCount: 0,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        id: 'room-announce-t1',
        type: 'class_announcement',
        name: 'Объявления: Умники',
        description: 'Группа "Умники" (5-6 лет)',
        groupId: 'group-3',
        canWrite: true, // Teachers can write
        participants: [
          { userId: 'teacher-1', name: 'Елена Петрова', role: 'teacher', isOnline: true },
        ],
        unreadCount: 0,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        id: 'room-announce-t2',
        type: 'class_announcement',
        name: 'Объявления: Звёздочки',
        description: 'Группа "Звёздочки" (4-5 лет)',
        groupId: 'group-2',
        canWrite: true,
        participants: [
          { userId: 'teacher-1', name: 'Елена Петрова', role: 'teacher', isOnline: true },
        ],
        unreadCount: 0,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      },
    ];
    
    if (selectedFilter !== 'all') {
      list = list.filter(r => r.type === selectedFilter);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      list = list.filter(r => 
        r.name.toLowerCase().includes(query) ||
        r.description?.toLowerCase().includes(query)
      );
    }
    
    return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [selectedFilter, searchQuery, refreshKey]);
  
  const totalUnread = rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
  
  if (selectedRoom) {
    return (
      <ChatConversation
        room={selectedRoom}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
        currentUserRole={currentUserRole}
        onBack={() => {
          setSelectedRoom(null);
          setRefreshKey(k => k + 1);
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
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowQuietHoursDialog(true)}
              className={cn(
                'rounded-xl gap-2',
                quietHoursEnabled && 'border-accent-purple text-accent-purple'
              )}
            >
              <Clock className="w-4 h-4" />
              {quietHoursEnabled ? 'Тихий режим' : 'Тихие часы'}
            </Button>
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
      
      {/* Quiet hours notice */}
      {quietHoursEnabled && (
        <div className="mx-4 mt-4 p-3 rounded-xl bg-accent-purple/10 border border-accent-purple/20 flex items-center gap-3">
          <Clock className="w-5 h-5 text-accent-purple" />
          <div className="flex-1">
            <p className="text-sm font-medium">Тихий режим включён</p>
            <p className="text-xs text-muted-foreground">Уведомления отложены до 08:00</p>
          </div>
        </div>
      )}
      
      {/* Chat list */}
      <main className="p-4 space-y-3">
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
                  : 'Здесь появятся переписки с родителями'}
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
      </main>
      
      {/* Quiet hours dialog */}
      <Dialog open={showQuietHoursDialog} onOpenChange={setShowQuietHoursDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Тихие часы</DialogTitle>
            <DialogDescription>
              В тихие часы уведомления будут отложены. Сообщения всё равно будут приходить, но без звука.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
              <div>
                <p className="font-medium">Включить тихий режим</p>
                <p className="text-sm text-muted-foreground">22:00 — 08:00</p>
              </div>
              <Switch
                checked={quietHoursEnabled}
                onCheckedChange={setQuietHoursEnabled}
              />
            </div>
            
            <GlassCard className="p-4">
              <h4 className="font-medium mb-2">Автоответ</h4>
              <p className="text-sm text-muted-foreground">
                Когда тихий режим включён, отправителям будет показано уведомление о том, что вы ответите позже.
              </p>
            </GlassCard>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setShowQuietHoursDialog(false)}>
              Готово
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

export default TeacherChats;
