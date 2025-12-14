import api, { setTokens, clearTokens } from './client';
import type { LoginCredentials, SignupData, AuthResponse, User } from '../types';

export const authApi = {
    // User authentication
    userLogin: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post('/auth/user/login', credentials);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    userSignup: async (data: SignupData): Promise<AuthResponse> => {
        const response = await api.post('/auth/user/signup', data);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    // Expert authentication
    expertLogin: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post('/auth/expert/login', credentials);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    expertSignup: async (data: SignupData): Promise<AuthResponse> => {
        const response = await api.post('/auth/expert/signup', data);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    // Admin authentication
    adminLogin: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post('/auth/admin/login', credentials);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    // General login (role auto-detected)
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post('/auth/login', credentials);
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    // Logout
    logout: async (refreshToken: string): Promise<void> => {
        try {
            await api.post('/auth/logout', { refresh_token: refreshToken });
        } finally {
            clearTokens();
        }
    },

    // Refresh token
    refresh: async (refreshToken: string): Promise<AuthResponse> => {
        const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },

    // Google OAuth
    getGoogleAuthUrl: async (userType: 'user' | 'expert' = 'user'): Promise<{ success: boolean; auth_url: string }> => {
        const response = await api.get('/auth/google/login', { params: { user_type: userType } });
        return response.data;
    },

    // Check if Google OAuth is enabled
    getGoogleAuthStatus: async (): Promise<{ success: boolean; google_oauth_enabled: boolean }> => {
        const response = await api.get('/auth/google/status');
        return response.data;
    },

    // Handle Google OAuth callback (for SPA flow)
    googleLogin: async (code: string, userType: 'user' | 'expert' = 'user'): Promise<AuthResponse> => {
        const response = await api.post('/auth/google/token', null, {
            params: { code, user_type: userType }
        });
        if (response.data.access_token) {
            setTokens(response.data.access_token, response.data.refresh_token);
        }
        return response.data;
    },
};

export const usersApi = {
    // Get current user profile
    getMe: async (): Promise<{ success: boolean; user: User }> => {
        const response = await api.get('/users/me');
        return response.data;
    },

    // Update profile
    updateProfile: async (data: Partial<User>): Promise<{ success: boolean; user: User }> => {
        const response = await api.put('/users/profile', data);
        return response.data;
    },

    // Change password
    changePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean }> => {
        const response = await api.post('/users/change-password', {
            current_password: currentPassword,
            new_password: newPassword,
        });
        return response.data;
    },

    // Deactivate account
    deactivate: async (password: string, reason?: string): Promise<{ success: boolean }> => {
        const response = await api.post('/users/deactivate', { password, reason });
        return response.data;
    },

    // Delete account
    deleteAccount: async (): Promise<{ success: boolean }> => {
        const response = await api.delete('/users/me');
        return response.data;
    },

    // Upload profile image
    uploadProfileImage: async (file: File): Promise<{ success: boolean; profile_image: string }> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/users/upload-profile-image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};
