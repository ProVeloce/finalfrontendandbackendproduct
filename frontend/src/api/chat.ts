import api from './client';
import type { Chat, Message, Notification, NotificationPreferences } from '../types';

export const chatsApi = {
    // Create chat
    create: async (
        participantId: string,
        chatType: 'user-expert' | 'user-admin' | 'expert-admin',
        title?: string
    ): Promise<{ success: boolean; chat: Chat }> => {
        const response = await api.post('/chats/create', {
            participant_id: participantId,
            chat_type: chatType,
            title,
        });
        return response.data;
    },

    // Get user's chats
    getAll: async (): Promise<{ success: boolean; count: number; chats: Chat[] }> => {
        const response = await api.get('/chats/user');
        return response.data;
    },

    // Get chat by ID
    getById: async (chatId: string): Promise<{ success: boolean; chat: Chat }> => {
        const response = await api.get(`/chats/${chatId}`);
        return response.data;
    },

    // Get messages
    getMessages: async (chatId: string, params?: {
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; messages: Message[] }> => {
        const response = await api.get(`/chats/${chatId}/messages`, { params });
        return response.data;
    },

    // Send message
    sendMessage: async (
        chatId: string,
        content: string,
        messageType?: 'text' | 'file' | 'image'
    ): Promise<{ success: boolean; message: Message }> => {
        const response = await api.post(`/chats/${chatId}/messages`, {
            content,
            message_type: messageType || 'text',
        });
        return response.data;
    },

    // Mark messages as read
    markAsRead: async (chatId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/chats/${chatId}/read`);
        return response.data;
    },

    // Archive chat
    archive: async (chatId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/chats/${chatId}/archive`);
        return response.data;
    },
};

export const notificationsApi = {
    // Get notifications
    getAll: async (params?: {
        skip?: number;
        limit?: number;
        include_archived?: boolean;
    }): Promise<{ success: boolean; count: number; notifications: Notification[] }> => {
        const response = await api.get('/notifications', { params });
        return response.data;
    },

    // Get unread count
    getUnreadCount: async (): Promise<{ success: boolean; count: number }> => {
        const response = await api.get('/notifications/unread-count');
        return response.data;
    },

    // Mark as read
    markAsRead: async (notificationId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/notifications/${notificationId}/read`);
        return response.data;
    },

    // Mark all as read
    markAllAsRead: async (): Promise<{ success: boolean; count: number }> => {
        const response = await api.post('/notifications/read-all');
        return response.data;
    },

    // Archive notification
    archive: async (notificationId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/notifications/${notificationId}/archive`);
        return response.data;
    },

    // Get preferences
    getPreferences: async (): Promise<{ success: boolean; preferences: NotificationPreferences }> => {
        const response = await api.get('/notifications/preferences');
        return response.data;
    },

    // Update preferences
    updatePreferences: async (
        preferences: NotificationPreferences
    ): Promise<{ success: boolean; preferences: NotificationPreferences }> => {
        const response = await api.put('/notifications/preferences', preferences);
        return response.data;
    },
};
