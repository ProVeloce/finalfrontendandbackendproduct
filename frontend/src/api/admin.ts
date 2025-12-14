import api from './client';
import type { Analytics, User, Expert, Task, Dispute } from '../types';

export const adminApi = {
    // Analytics
    getAnalytics: async (): Promise<{ success: boolean; analytics: Analytics }> => {
        const response = await api.get('/admin/analytics');
        return response.data;
    },

    getCustomAnalytics: async (params?: {
        start_date?: string;
        end_date?: string;
    }): Promise<{
        success: boolean;
        period: { start: string | null; end: string | null };
        analytics: { new_users: number; new_experts: number; new_tasks: number };
    }> => {
        const response = await api.get('/admin/analytics/custom', { params });
        return response.data;
    },

    exportAnalytics: async (format: 'json' | 'csv', includeDetails?: boolean): Promise<{
        success: boolean;
        format: string;
        data: Analytics;
    }> => {
        const response = await api.get('/admin/analytics/export', {
            params: { format, include_details: includeDetails },
        });
        return response.data;
    },

    // Audit Logs
    getAuditLogs: async (params?: {
        user_id?: string;
        action?: string;
        resource?: string;
        skip?: number;
        limit?: number;
    }): Promise<{
        success: boolean;
        count: number;
        logs: Array<{
            _id: string;
            user_id: string;
            action: string;
            resource: string;
            resource_id?: string;
            details?: Record<string, unknown>;
            timestamp: string;
        }>;
    }> => {
        const response = await api.get('/admin/audit-logs', { params });
        return response.data;
    },

    // User Management
    getUsers: async (params?: {
        role?: string;
        is_active?: boolean;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; users: User[] }> => {
        const response = await api.get('/admin/users', { params });
        return response.data;
    },

    getUser: async (userId: string): Promise<{ success: boolean; user: User }> => {
        const response = await api.get(`/admin/users/${userId}`);
        return response.data;
    },

    updateUser: async (userId: string, data: Partial<User>): Promise<{ success: boolean; user: User }> => {
        const response = await api.put(`/admin/users/${userId}`, data);
        return response.data;
    },

    deleteUser: async (userId: string): Promise<{ success: boolean }> => {
        const response = await api.delete(`/admin/users/${userId}`);
        return response.data;
    },

    activateUser: async (userId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/admin/users/${userId}/activate`);
        return response.data;
    },

    deactivateUser: async (userId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/admin/users/${userId}/deactivate`);
        return response.data;
    },

    // Expert Management
    getExperts: async (params?: {
        verification_status?: string;
        is_active?: boolean;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; experts: Expert[] }> => {
        const response = await api.get('/admin/experts', { params });
        return response.data;
    },

    getExpert: async (expertId: string): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.get(`/admin/experts/${expertId}`);
        return response.data;
    },

    verifyExpert: async (
        expertId: string,
        status: 'approved' | 'rejected' | 'suspended',
        reason?: string
    ): Promise<{ success: boolean }> => {
        const response = await api.post(`/admin/experts/${expertId}/verify`, null, {
            params: { status, reason },
        });
        return response.data;
    },

    // Task Management
    getTasks: async (params?: {
        status?: string;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; tasks: Task[] }> => {
        const response = await api.get('/admin/tasks', { params });
        return response.data;
    },

    getTask: async (taskId: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.get(`/admin/tasks/${taskId}`);
        return response.data;
    },

    updateTask: async (taskId: string, status: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.put(`/admin/tasks/${taskId}`, null, { params: { status } });
        return response.data;
    },

    // Dispute Management
    getDisputes: async (params?: {
        status?: string;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; disputes: Dispute[] }> => {
        const response = await api.get('/admin/disputes', { params });
        return response.data;
    },

    getDispute: async (disputeId: string): Promise<{ success: boolean; dispute: Dispute }> => {
        const response = await api.get(`/admin/disputes/${disputeId}`);
        return response.data;
    },

    resolveDispute: async (
        disputeId: string,
        resolution: 'refund_user' | 'pay_expert' | 'partial_refund' | 'no_action',
        resolutionDetails: string,
        refundAmount?: number
    ): Promise<{ success: boolean }> => {
        const response = await api.post(`/admin/disputes/${disputeId}/resolve`, {
            resolution,
            resolution_details: resolutionDetails,
            refund_amount: refundAmount,
        });
        return response.data;
    },

    assignDispute: async (disputeId: string, adminId: string): Promise<{ success: boolean }> => {
        const response = await api.post(`/admin/disputes/${disputeId}/assign`, { admin_id: adminId });
        return response.data;
    },

    // Mass Notification
    sendMassNotification: async (
        recipientIds: string[],
        type: string,
        title: string,
        message: string,
        redirectUrl?: string
    ): Promise<{ success: boolean; count: number }> => {
        const response = await api.post('/admin/notifications/mass', {
            recipient_ids: recipientIds,
            type,
            title,
            message,
            redirect_url: redirectUrl,
        });
        return response.data;
    },
};
