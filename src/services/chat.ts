import { supabase } from '@/integrations/supabase/client';
import type { Attachment, UserRole } from '@/types';

export type { Attachment };

export type ThreadType = 'direct' | 'admin_support' | 'class_announcement';

export interface ChatRoom {
  id: string;
  name: string | null;
  roomType: ThreadType;
  groupId: string | null;
  createdAt: Date;
  lastMessage?: ChatMessage;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName?: string;
  senderRole?: UserRole;
  content: string;
  attachments: Attachment[];
  isRead: boolean;
  createdAt: Date;
}

const mapRoomRow = (row: any): Omit<ChatRoom, 'lastMessage' | 'unreadCount'> => ({
  id: row.id,
  name: row.name,
  roomType: row.room_type as ThreadType,
  groupId: row.group_id,
  createdAt: new Date(row.created_at),
});

const mapMessageRow = (row: any): ChatMessage => ({
  id: row.id,
  roomId: row.room_id,
  senderId: row.sender_id,
  content: row.content,
  attachments: (row.attachments as Attachment[]) || [],
  isRead: row.is_read || false,
  createdAt: new Date(row.created_at),
});

export const chatService = {
  async getRoomsForUser(userId: string): Promise<ChatRoom[]> {
    // Get rooms where user is a participant
    const { data: participantData, error: participantError } = await supabase
      .from('chat_participants')
      .select('room_id')
      .eq('user_id', userId);

    if (participantError) {
      console.error('Error fetching chat participants:', participantError);
      return [];
    }

    const roomIds = (participantData || []).map((p) => p.room_id);
    if (roomIds.length === 0) return [];

    const { data: roomsData, error: roomsError } = await supabase
      .from('chat_rooms')
      .select('*')
      .in('id', roomIds);

    if (roomsError) {
      console.error('Error fetching chat rooms:', roomsError);
      return [];
    }

    // Get last message and unread count for each room
    const rooms: ChatRoom[] = await Promise.all(
      (roomsData || []).map(async (room) => {
        const baseRoom = mapRoomRow(room);

        // Get last message
        const { data: lastMsgData } = await supabase
          .from('messages')
          .select('*')
          .eq('room_id', room.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        // Get unread count
        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('room_id', room.id)
          .eq('is_read', false)
          .neq('sender_id', userId);

        return {
          ...baseRoom,
          lastMessage: lastMsgData ? mapMessageRow(lastMsgData) : undefined,
          unreadCount: count || 0,
        };
      })
    );

    return rooms.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || a.createdAt;
      const bTime = b.lastMessage?.createdAt || b.createdAt;
      return bTime.getTime() - aTime.getTime();
    });
  },

  async getMessagesForRoom(roomId: string, limit = 50): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return (data || []).map(mapMessageRow);
  },

  async sendMessage(
    roomId: string,
    senderId: string,
    content: string,
    attachments: Attachment[] = []
  ): Promise<ChatMessage | null> {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        room_id: roomId,
        sender_id: senderId,
        content,
        attachments: attachments as any,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      return null;
    }

    return mapMessageRow(data);
  },

  async markRoomAsRead(roomId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('room_id', roomId)
      .neq('sender_id', userId)
      .eq('is_read', false);

    if (error) {
      console.error('Error marking messages as read:', error);
    }
  },

  async createRoom(
    name: string | null,
    roomType: ThreadType,
    participantIds: string[],
    groupId?: string
  ): Promise<ChatRoom | null> {
    const { data: roomData, error: roomError } = await supabase
      .from('chat_rooms')
      .insert({
        name,
        room_type: roomType,
        group_id: groupId || null,
      })
      .select()
      .single();

    if (roomError) {
      console.error('Error creating chat room:', roomError);
      return null;
    }

    // Add participants
    const participants = participantIds.map((userId) => ({
      room_id: roomData.id,
      user_id: userId,
    }));

    const { error: participantError } = await supabase
      .from('chat_participants')
      .insert(participants);

    if (participantError) {
      console.error('Error adding participants:', participantError);
    }

    return {
      ...mapRoomRow(roomData),
      unreadCount: 0,
    };
  },

  subscribeToMessages(roomId: string, callback: (message: ChatMessage) => void) {
    const channel = supabase
      .channel(`messages:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          callback(mapMessageRow(payload.new));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  async getTotalUnreadCount(userId: string): Promise<number> {
    const rooms = await this.getRoomsForUser(userId);
    return rooms.reduce((total, room) => total + room.unreadCount, 0);
  },
};
