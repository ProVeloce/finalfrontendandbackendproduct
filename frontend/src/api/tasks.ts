import api from './client';
import type { Task, CreateTaskData, TaskStatus } from '../types';

export const tasksApi = {
    // Get tasks for current user
    getAll: async (params?: {
        status?: TaskStatus;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; tasks: Task[] }> => {
        const response = await api.get('/tasks', { params });
        return response.data;
    },

    // Create new task
    create: async (data: CreateTaskData): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post('/tasks', data);
        return response.data;
    },

    // Get task by ID
    getById: async (id: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.get(`/tasks/${id}`);
        return response.data;
    },

    // Update task
    update: async (id: string, data: Partial<Task>): Promise<{ success: boolean; task: Task }> => {
        const response = await api.put(`/tasks/${id}`, data);
        return response.data;
    },

    // Delete task
    delete: async (id: string): Promise<{ success: boolean }> => {
        const response = await api.delete(`/tasks/${id}`);
        return response.data;
    },

    // Assign task to expert
    assign: async (taskId: string, expertId: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post(`/tasks/${taskId}/assign`, null, {
            params: { expert_id: expertId },
        });
        return response.data;
    },

    // Start task (Expert)
    start: async (taskId: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post(`/tasks/${taskId}/start`);
        return response.data;
    },

    // Complete task (Expert)
    complete: async (taskId: string, completionNotes?: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post(`/tasks/${taskId}/complete`, null, {
            params: { completion_notes: completionNotes },
        });
        return response.data;
    },

    // Cancel task
    cancel: async (taskId: string, cancelReason?: string): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post(`/tasks/${taskId}/cancel`, null, {
            params: { cancel_reason: cancelReason },
        });
        return response.data;
    },

    // Close task (User - after completion)
    close: async (
        taskId: string,
        rating?: number,
        feedback?: string
    ): Promise<{ success: boolean; task: Task }> => {
        const response = await api.post(`/tasks/${taskId}/close`, null, {
            params: { rating, feedback },
        });
        return response.data;
    },
};
