// User types
export type UserRole = 'user' | 'expert' | 'admin';

export interface User {
    _id: string;
    email: string;
    name: string;
    role: UserRole;
    profile_image?: string;
    is_active: boolean;
    is_verified: boolean;
    created_at: string;
    notification_preferences?: NotificationPreferences;
}

export interface Expert {
    _id: string;
    email: string;
    name: string;
    skills: string[];
    bio?: string;
    experience?: string;
    hourly_rate?: number;
    rate_currency?: string;
    availability: boolean;
    profile_image?: string;
    verification_status: 'pending' | 'approved' | 'rejected' | 'suspended';
    verification_document?: string;
    is_active: boolean;
    created_at: string;
    available_hours?: string;
}

// Auth types
export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupData {
    email: string;
    name: string;
    password: string;
    skills?: string[];
}

export interface AuthResponse {
    success: boolean;
    message: string;
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    user: User;
}

// Task types
export type TaskStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled' | 'closed';

export interface TaskBudget {
    amount: number;
    currency: string;
}

export interface Task {
    _id: string;
    user_id: string;
    expert_id?: string;
    title: string;
    description: string;
    category: string;
    budget: TaskBudget;
    deadline: string;
    status: TaskStatus;
    created_at: string;
    updated_at: string;
    started_at?: string;
    completed_at?: string;
    expert_rating?: number;
    feedback?: string;
}

export interface CreateTaskData {
    title: string;
    description: string;
    category: string;
    budget: TaskBudget;
    deadline: string;
}

// Chat types
export interface Chat {
    _id: string;
    participants: string[];
    chat_type: 'user-expert' | 'user-admin' | 'expert-admin';
    title?: string;
    is_active: boolean;
    is_archived: boolean;
    created_at: string;
    last_message_at?: string;
}

export interface Message {
    _id: string;
    chat_id: string;
    sender_id: string;
    content: string;
    message_type: 'text' | 'file' | 'image' | 'system';
    is_read: boolean;
    created_at: string;
}

// Notification types
export interface Notification {
    _id: string;
    recipient: string;
    type: 'task' | 'chat' | 'payment' | 'expert' | 'dispute' | 'system' | 'admin';
    title: string;
    message: string;
    is_read: boolean;
    is_archived: boolean;
    redirect_url?: string;
    created_at: string;
}

export interface NotificationPreferences {
    email_notifications: boolean;
    push_notifications: boolean;
    task_updates: boolean;
    chat_messages: boolean;
    expert_matches: boolean;
    marketing: boolean;
}

// Match types
export interface ExpertMatch {
    expert: {
        id: string;
        name: string;
        skills: string[];
        bio?: string;
        hourly_rate?: number;
        availability?: boolean;
    };
    score: number;
}

export interface MatchExplanation {
    expert_id: string;
    expert_name: string;
    task_description: string;
    score: number;
    confidence: 'high' | 'medium' | 'low' | 'very_low';
    recommendation: string;
    matching_skills: string[];
    total_skills: number;
    skill_relevance: Array<{
        skill: string;
        relevance: 'high' | 'medium';
        reason: string;
    }>;
    reasons: string[];
}

// Analytics types
export interface Analytics {
    total_users: number;
    total_experts: number;
    total_tasks: number;
    active_tasks: number;
    completed_tasks: number;
    total_revenue: number;
    active_disputes: number;
    user_growth: Array<{ _id: string; count: number }>;
    task_stats: Array<{ _id: string; count: number }>;
}

// Dispute types
export interface Dispute {
    _id: string;
    user_id: string;
    task_id: string;
    reason: string;
    status: 'open' | 'in_review' | 'resolved' | 'closed';
    resolution?: string;
    resolution_details?: string;
    created_at: string;
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
}

export interface PaginatedResponse<T> {
    success: boolean;
    count: number;
    total: number;
    items: T[];
}
