/**
 * API Configuration for ProVeloce Microservices
 * 
 * This file contains all API base URLs for the microservices architecture
 */

// Microservices base URLs
export const API_CONFIG = {
  // Module1 - Authentication & User Management (Port 5001)
  AUTH_SERVICE: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:5001',
  
  // Module-2 - Expert Matching Service (Port 5002)
  MATCHING_SERVICE: import.meta.env.VITE_MATCHING_SERVICE_URL || 'http://localhost:5002',
  
  // Module-2 AI Engine - FastAPI (Port 8001)
  AI_ENGINE: import.meta.env.VITE_AI_ENGINE_URL || 'http://localhost:8001',
  
  // Module-5 - Admin Panel + Chat + Notifications (Port 5003)
  ADMIN_SERVICE: import.meta.env.VITE_ADMIN_SERVICE_URL || 'http://localhost:5003',
} as const;

// API Endpoints by Service
export const API_ENDPOINTS = {
  // Auth Service (Module1)
  AUTH: {
    BASE: `${API_CONFIG.AUTH_SERVICE}/api`,
    USER_SIGNUP: `${API_CONFIG.AUTH_SERVICE}/api/auth/user/signup`,
    USER_LOGIN: `${API_CONFIG.AUTH_SERVICE}/api/auth/user/login`,
    EXPERT_SIGNUP: `${API_CONFIG.AUTH_SERVICE}/api/auth/expert/signup`,
    EXPERT_LOGIN: `${API_CONFIG.AUTH_SERVICE}/api/auth/expert/login`,
    ADMIN_LOGIN: `${API_CONFIG.AUTH_SERVICE}/api/auth/admin/login`,
    REFRESH: `${API_CONFIG.AUTH_SERVICE}/api/auth/refresh`,
    LOGOUT: `${API_CONFIG.AUTH_SERVICE}/api/auth/logout`,
    USER_ME: `${API_CONFIG.AUTH_SERVICE}/api/user/me`,
    EXPERT_ME: `${API_CONFIG.AUTH_SERVICE}/api/expert/me`,
  },
  
  // Matching Service (Module-2)
  MATCHING: {
    BASE: `${API_CONFIG.MATCHING_SERVICE}/api`,
    EXPERTS: `${API_CONFIG.MATCHING_SERVICE}/api/experts`,
    EXPERTS_RECOMMENDED: `${API_CONFIG.MATCHING_SERVICE}/api/experts/recommended`,
    MATCH: `${API_CONFIG.MATCHING_SERVICE}/api/match`,
    HEALTH: `${API_CONFIG.MATCHING_SERVICE}/api/health`,
  },
  
  // AI Engine (Module-2 FastAPI)
  AI: {
    BASE: API_CONFIG.AI_ENGINE,
    HEALTH: `${API_CONFIG.AI_ENGINE}/health`,
    MATCH: `${API_CONFIG.AI_ENGINE}/match`,
    DOCS: `${API_CONFIG.AI_ENGINE}/docs`,
  },
  
  // Admin Service (Module-5)
  ADMIN: {
    BASE: `${API_CONFIG.ADMIN_SERVICE}/api`,
    AUTH: `${API_CONFIG.ADMIN_SERVICE}/api/auth`,
    USER: `${API_CONFIG.ADMIN_SERVICE}/api/user`,
    ADMIN: `${API_CONFIG.ADMIN_SERVICE}/api/admin`,
    CHAT: `${API_CONFIG.ADMIN_SERVICE}/api/chat`,
    NOTIFICATIONS: `${API_CONFIG.ADMIN_SERVICE}/api/notifications`,
    EMAIL: `${API_CONFIG.ADMIN_SERVICE}/api/email`,
    HEALTH: `${API_CONFIG.ADMIN_SERVICE}/health`,
  },
} as const;

// Helper function to get service URL by endpoint path
export const getServiceUrl = (endpoint: string): string => {
  // Auth endpoints -> Module1
  if (endpoint.startsWith('/auth') || endpoint.startsWith('/user/me') || endpoint.startsWith('/expert/me')) {
    return API_CONFIG.AUTH_SERVICE;
  }
  
  // Expert matching endpoints -> Module-2
  if (endpoint.startsWith('/experts') || endpoint.startsWith('/match')) {
    return API_CONFIG.MATCHING_SERVICE;
  }
  
  // Admin/Chat/Notifications -> Module-5
  if (endpoint.startsWith('/admin') || endpoint.startsWith('/chat') || endpoint.startsWith('/notifications')) {
    return API_CONFIG.ADMIN_SERVICE;
  }
  
  // Default to Auth Service
  return API_CONFIG.AUTH_SERVICE;
};

export default API_CONFIG;


