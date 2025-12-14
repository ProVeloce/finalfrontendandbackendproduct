import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore, useThemeStore } from './store';
import { Spinner } from './components/common';

// Layouts
import { DashboardLayout } from './layouts/DashboardLayout';

// Lazy-loaded pages - Auth
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const GoogleCallback = lazy(() => import('./pages/auth/GoogleCallback'));

// User pages
const UserDashboard = lazy(() => import('./pages/user/Dashboard'));
const ExpertSearch = lazy(() => import('./pages/user/ExpertSearch'));
const TasksPage = lazy(() => import('./pages/user/Tasks'));
const CreateTask = lazy(() => import('./pages/user/CreateTask'));
const NotificationsPage = lazy(() => import('./pages/user/Notifications'));
const UserProfile = lazy(() => import('./pages/user/Profile'));
const UserSettings = lazy(() => import('./pages/user/Settings'));
const UserMessages = lazy(() => import('./pages/user/Messages'));

// Expert pages
const ExpertDashboard = lazy(() => import('./pages/expert/Dashboard'));
const ExpertTasks = lazy(() => import('./pages/expert/Tasks'));
const ExpertProfile = lazy(() => import('./pages/expert/Profile'));
const ExpertEarnings = lazy(() => import('./pages/expert/Earnings'));
const ExpertMessages = lazy(() => import('./pages/expert/Messages'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const AdminExperts = lazy(() => import('./pages/admin/Experts'));
const AdminTasks = lazy(() => import('./pages/admin/Tasks'));
const AdminDisputes = lazy(() => import('./pages/admin/Disputes'));
const AdminAnalytics = lazy(() => import('./pages/admin/Analytics'));

// Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('user' | 'expert' | 'admin')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (user.role === 'expert') {
      return <Navigate to="/expert" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

// Public Route (redirect if already logged in)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (user.role === 'expert') {
      return <Navigate to="/expert" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

// Loading fallback
const PageLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div className="text-center">
      <Spinner size="lg" />
      <p className="mt-4 text-gray-500 dark:text-gray-400">Loading...</p>
    </div>
  </div>
);

function App() {
  const { setDarkMode } = useThemeStore();
  const { setLoading } = useAuthStore();

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme-storage');
    if (savedTheme) {
      try {
        const { state } = JSON.parse(savedTheme);
        if (state?.isDarkMode) {
          document.documentElement.classList.add('dark');
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
    // Mark loading as complete
    setLoading(false);
  }, [setDarkMode, setLoading]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />

            {/* Google OAuth Callback */}
            <Route path="/auth/google/callback" element={<GoogleCallback />} />

            {/* User Routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/experts" element={<ExpertSearch />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/new" element={<CreateTask />} />
              <Route path="/messages" element={<UserMessages />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<UserSettings />} />
            </Route>

            {/* Expert Routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['expert']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/expert" element={<ExpertDashboard />} />
              <Route path="/expert/tasks" element={<ExpertTasks />} />
              <Route path="/expert/profile" element={<ExpertProfile />} />
              <Route path="/expert/earnings" element={<ExpertEarnings />} />
              <Route path="/expert/messages" element={<ExpertMessages />} />
            </Route>

            {/* Admin Routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/experts" element={<AdminExperts />} />
              <Route path="/admin/tasks" element={<AdminTasks />} />
              <Route path="/admin/disputes" element={<AdminDisputes />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
            </Route>

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                  <div className="text-center">
                    <h1 className="text-6xl font-bold text-gray-300 dark:text-gray-700">404</h1>
                    <p className="text-xl text-gray-500 mt-4">Page not found</p>
                    <a href="/login" className="text-[var(--coral-orange)] hover:underline mt-2 inline-block">
                      Go to Login
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
