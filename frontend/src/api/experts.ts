import api from './client';
import type { Expert, ExpertMatch, MatchExplanation } from '../types';

export const expertsApi = {
    // Get all experts
    getAll: async (params?: {
        skill?: string;
        available?: boolean;
        skip?: number;
        limit?: number;
    }): Promise<{ success: boolean; count: number; total: number; experts: Expert[] }> => {
        const response = await api.get('/experts', { params });
        return response.data;
    },

    // Get expert by ID
    getById: async (id: string): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.get(`/experts/${id}`);
        return response.data;
    },

    // Get recommended experts for a task
    getRecommended: async (task: string, limit?: number): Promise<{
        success: boolean;
        task: string;
        count: number;
        experts: ExpertMatch[];
    }> => {
        const response = await api.get('/experts/recommended', { params: { task, limit } });
        return response.data;
    },

    // Get current expert profile
    getMe: async (): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.get('/experts/me');
        return response.data;
    },

    // Update expert profile
    updateProfile: async (data: Partial<Expert>): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.put('/experts/me', data);
        return response.data;
    },

    // Update skills
    updateSkills: async (skills: string[]): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.put('/experts/skills', { skills });
        return response.data;
    },

    // Update availability
    updateAvailability: async (
        available: boolean,
        availableHours?: string,
        unavailableUntil?: string
    ): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.put('/experts/availability', {
            available,
            available_hours: availableHours,
            unavailable_until: unavailableUntil,
        });
        return response.data;
    },

    // Update hourly rate
    updateRate: async (
        hourlyRate: number,
        currency?: string,
        minimumHours?: number
    ): Promise<{ success: boolean; expert: Expert }> => {
        const response = await api.put('/experts/rate', {
            hourly_rate: hourlyRate,
            currency: currency || 'USD',
            minimum_hours: minimumHours,
        });
        return response.data;
    },

    // Get expert status
    getStatus: async (): Promise<{
        success: boolean;
        status: {
            availability: boolean;
            is_active: boolean;
            verification_status: string;
            profile_completeness: number;
            hourly_rate?: number;
            skills_count: number;
        };
    }> => {
        const response = await api.get('/experts/status');
        return response.data;
    },

    // Upload verification document
    uploadVerification: async (file: File): Promise<{ success: boolean; document_url: string }> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/experts/upload-verification', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};

export const matchingApi = {
    // AI Match experts
    match: async (
        taskDescription: string,
        experts: Array<{ id: string | number; name: string; skills: string[] }>
    ): Promise<{
        success: boolean;
        task_description: string;
        count: number;
        matches: ExpertMatch[];
    }> => {
        const response = await api.post('/match', {
            task_description: taskDescription,
            experts,
        });
        return response.data;
    },

    // Get matching experts from database
    getExperts: async (task: string, limit?: number): Promise<{
        success: boolean;
        task: string;
        count: number;
        matches: ExpertMatch[];
    }> => {
        const response = await api.get('/match/experts', { params: { task, limit } });
        return response.data;
    },

    // Batch match
    batchMatch: async (tasks: string[]): Promise<{
        success: boolean;
        count: number;
        results: Array<{ task: string; matches: ExpertMatch[] }>;
    }> => {
        const response = await api.post('/match/batch', tasks);
        return response.data;
    },

    // Explain match
    explainMatch: async (expertId: string, task: string): Promise<{
        success: boolean;
        explanation: MatchExplanation;
    }> => {
        const response = await api.get(`/match/explain/${expertId}`, { params: { task } });
        return response.data;
    },

    // Explain multiple matches
    explainBatch: async (task: string, expertIds: string[]): Promise<{
        success: boolean;
        task: string;
        count: number;
        explanations: Array<{
            expert_id: string;
            name: string;
            score: number;
            matching_skills: string[];
            available: boolean;
            hourly_rate?: number;
        }>;
    }> => {
        const response = await api.post('/match/explain', { task, expert_ids: expertIds });
        return response.data;
    },
};
