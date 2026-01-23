import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService, type Notification } from '@/services/notifications';

export const useNotifications = (userId: string | null, limit = 50) => {
  return useQuery({
    queryKey: ['notifications', userId, limit],
    queryFn: () => userId ? notificationService.getNotificationsForUser(userId, limit) : Promise.resolve([]),
    enabled: !!userId,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000, // Refetch every minute
  });
};

export const useUnreadNotificationCount = (userId: string | null) => {
  return useQuery({
    queryKey: ['notifications', 'unread', userId],
    queryFn: () => userId ? notificationService.getUnreadCount(userId) : Promise.resolve(0),
    enabled: !!userId,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (notificationId: string) => notificationService.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userId: string) => notificationService.markAllAsRead(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (notificationId: string) => notificationService.deleteNotification(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

// Hook for realtime notifications
export const useRealtimeNotifications = (
  userId: string | null, 
  onNewNotification?: (notification: Notification) => void
) => {
  const queryClient = useQueryClient();
  const [realtimeNotifications, setRealtimeNotifications] = useState<Notification[]>([]);

  const handleNewNotification = useCallback((notification: Notification) => {
    setRealtimeNotifications(prev => [notification, ...prev]);
    queryClient.invalidateQueries({ queryKey: ['notifications', 'unread', userId] });
    onNewNotification?.(notification);
  }, [userId, onNewNotification, queryClient]);

  useEffect(() => {
    if (!userId) return;

    const unsubscribe = notificationService.subscribeToNotifications(userId, handleNewNotification);
    
    return () => {
      unsubscribe();
    };
  }, [userId, handleNewNotification]);

  return realtimeNotifications;
};

// Combined hook for all notifications with realtime
export const useAllNotifications = (userId: string | null) => {
  const { data: storedNotifications = [], isLoading, error, refetch } = useNotifications(userId);
  const { data: unreadCount = 0 } = useUnreadNotificationCount(userId);
  const realtimeNotifications = useRealtimeNotifications(userId);

  // Combine stored and realtime, removing duplicates
  const allNotifications = [
    ...realtimeNotifications.filter(
      rn => !storedNotifications.some(sn => sn.id === rn.id)
    ),
    ...storedNotifications,
  ];

  return {
    notifications: allNotifications,
    unreadCount,
    isLoading,
    error,
    refetch,
  };
};
