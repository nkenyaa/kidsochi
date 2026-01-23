import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService, type ChatRoom, type ChatMessage, type ThreadType, type Attachment } from '@/services/chat';

export const useChatRooms = (userId: string | null) => {
  return useQuery({
    queryKey: ['chat', 'rooms', userId],
    queryFn: () => userId ? chatService.getRoomsForUser(userId) : Promise.resolve([]),
    enabled: !!userId,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
};

export const useChatMessages = (roomId: string | null) => {
  return useQuery({
    queryKey: ['chat', 'messages', roomId],
    queryFn: () => roomId ? chatService.getMessagesForRoom(roomId) : Promise.resolve([]),
    enabled: !!roomId,
    staleTime: 10 * 1000,
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      roomId,
      senderId,
      content,
      attachments = [],
    }: {
      roomId: string;
      senderId: string;
      content: string;
      attachments?: Attachment[];
    }) => chatService.sendMessage(roomId, senderId, content, attachments),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', variables.roomId] });
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });
};

export const useMarkRoomAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) => 
      chatService.markRoomAsRead(roomId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });
};

export const useCreateRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      name,
      roomType,
      participantIds,
      groupId,
    }: {
      name: string | null;
      roomType: ThreadType;
      participantIds: string[];
      groupId?: string;
    }) => chatService.createRoom(name, roomType, participantIds, groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });
};

export const useTotalUnreadCount = (userId: string | null) => {
  return useQuery({
    queryKey: ['chat', 'unread', userId],
    queryFn: () => userId ? chatService.getTotalUnreadCount(userId) : Promise.resolve(0),
    enabled: !!userId,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

// Hook for realtime messages subscription
export const useRealtimeMessages = (roomId: string | null, onNewMessage: (message: ChatMessage) => void) => {
  useEffect(() => {
    if (!roomId) return;

    const unsubscribe = chatService.subscribeToMessages(roomId, onNewMessage);
    
    return () => {
      unsubscribe();
    };
  }, [roomId, onNewMessage]);
};

// Combined hook for chat room with realtime
export const useChatRoom = (roomId: string | null, userId: string | null) => {
  const queryClient = useQueryClient();
  const [realtimeMessages, setRealtimeMessages] = useState<ChatMessage[]>([]);
  
  const { data: initialMessages = [], isLoading, error } = useChatMessages(roomId);
  const markAsReadMutation = useMarkRoomAsRead();
  const sendMessageMutation = useSendMessage();

  // Combine initial messages with realtime messages
  const allMessages = [...initialMessages, ...realtimeMessages.filter(
    rm => !initialMessages.some(im => im.id === rm.id)
  )];

  const handleNewMessage = useCallback((message: ChatMessage) => {
    // Don't add if it's from the current user (already added optimistically)
    if (message.senderId !== userId) {
      setRealtimeMessages(prev => [...prev, message]);
    }
  }, [userId]);

  useRealtimeMessages(roomId, handleNewMessage);

  // Mark room as read when opened
  useEffect(() => {
    if (roomId && userId) {
      markAsReadMutation.mutate({ roomId, userId });
    }
  }, [roomId, userId]);

  // Reset realtime messages when room changes
  useEffect(() => {
    setRealtimeMessages([]);
  }, [roomId]);

  const sendMessage = async (content: string, attachments: Attachment[] = []) => {
    if (!roomId || !userId) return;
    
    // Optimistically add message
    const optimisticMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      roomId,
      senderId: userId,
      content,
      attachments,
      isRead: false,
      createdAt: new Date(),
    };
    
    setRealtimeMessages(prev => [...prev, optimisticMessage]);
    
    const result = await sendMessageMutation.mutateAsync({
      roomId,
      senderId: userId,
      content,
      attachments,
    });

    // Replace optimistic message with real one
    if (result) {
      setRealtimeMessages(prev => 
        prev.map(m => m.id === optimisticMessage.id ? result : m)
      );
    }

    return result;
  };

  return {
    messages: allMessages,
    isLoading,
    error,
    sendMessage,
    isSending: sendMessageMutation.isPending,
  };
};
