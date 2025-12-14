import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Menu,
    X,
    Bell,
    Sun,
    Moon,
    LogOut,
    User,
    Settings,
    ChevronDown,
    Home,
    Users,
    Briefcase,
    MessageSquare,
    BarChart3,
    Search,
    Zap,
} from 'lucide-react';
import { useAuthStore, useThemeStore, useNotificationStore, useUIStore } from '../store';
import { Avatar, Badge } from '../components/common';
import { authApi, notificationsApi } from '../api';
import { clearTokens } from '../api/client';

export const DashboardLayout: React.FC = () => {
    const { user, logout: logoutStore } = useAuthStore();
    const { isDarkMode, toggleTheme } = useThemeStore();
    const { unreadCount, setUnreadCount } = useNotificationStore();
    const { sidebarOpen, mobileMenuOpen, toggleSidebar, toggleMobileMenu, closeMobileMenu } = useUIStore();
    const location = useLocation();
    const navigate = useNavigate();
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    // Fetch unread notifications
    useEffect(() => {
        const fetchUnread = async () => {
            try {
                const result = await notificationsApi.getUnreadCount();
                setUnreadCount(result.count);
            } catch (error) {
                console.error('Failed to fetch notifications:', error);
            }
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [setUnreadCount]);

    const handleLogout = async () => {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
            try {
                await authApi.logout(refreshToken);
            } catch (error) {
                console.error('Logout error:', error);
            }
        }
        clearTokens();
        logoutStore();
        navigate('/login');
    };

    // Navigation items based on role
    const getNavItems = () => {
        const role = user?.role;

        if (role === 'admin') {
            return [
                { path: '/admin', icon: Home, label: 'Dashboard' },
                { path: '/admin/users', icon: Users, label: 'Users' },
                { path: '/admin/experts', icon: Briefcase, label: 'Experts' },
                { path: '/admin/tasks', icon: Zap, label: 'Tasks' },
                { path: '/admin/disputes', icon: MessageSquare, label: 'Disputes' },
                { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
            ];
        }

        if (role === 'expert') {
            return [
                { path: '/expert', icon: Home, label: 'Dashboard' },
                { path: '/expert/tasks', icon: Briefcase, label: 'My Tasks' },
                { path: '/expert/profile', icon: User, label: 'Profile' },
                { path: '/expert/earnings', icon: BarChart3, label: 'Earnings' },
                { path: '/expert/messages', icon: MessageSquare, label: 'Messages' },
            ];
        }

        // Default: User
        return [
            { path: '/dashboard', icon: Home, label: 'Dashboard' },
            { path: '/experts', icon: Search, label: 'Find Experts' },
            { path: '/tasks', icon: Briefcase, label: 'My Tasks' },
            { path: '/messages', icon: MessageSquare, label: 'Messages' },
            { path: '/profile', icon: User, label: 'Profile' },
        ];
    };

    const navItems = getNavItems();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Skip link for accessibility */}
            <a href="#main-content" className="skip-link">
                Skip to main content
            </a>

            {/* Top Navigation */}
            <header className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-50">
                <div className="flex items-center justify-between h-full px-4">
                    {/* Left: Logo & Menu Toggle */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleMobileMenu}
                            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                            aria-label="Toggle menu"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                        <button
                            onClick={toggleSidebar}
                            className="hidden lg:block p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                            aria-label="Toggle sidebar"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <Link to="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
                                ProVeloce
                            </span>
                        </Link>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>

                        {/* Notifications */}
                        <Link
                            to="/notifications"
                            className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                        >
                            <Bell className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--coral-orange)] text-white text-xs rounded-full flex items-center justify-center">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </Link>

                        {/* User Menu */}
                        <div className="relative">
                            <button
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                <Avatar name={user?.name} size="sm" />
                                <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    {user?.name}
                                </span>
                                <ChevronDown className="w-4 h-4 text-gray-500" />
                            </button>

                            {userMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 animate-fadeIn">
                                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                                        <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                                        <p className="text-sm text-gray-500">{user?.email}</p>
                                        <Badge variant={user?.role === 'admin' ? 'danger' : user?.role === 'expert' ? 'info' : 'default'} size="sm">
                                            {user?.role}
                                        </Badge>
                                    </div>
                                    <Link
                                        to="/profile"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        <User className="w-4 h-4" /> Profile
                                    </Link>
                                    <Link
                                        to="/settings"
                                        onClick={() => setUserMenuOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        <Settings className="w-4 h-4" /> Settings
                                    </Link>
                                    <hr className="my-2 border-gray-100 dark:border-gray-700" />
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        <LogOut className="w-4 h-4" /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 lg:hidden mobile-overlay"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed top-16 left-0 bottom-0 z-40 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          ${sidebarOpen ? 'lg:translate-x-0 lg:w-64' : 'lg:-translate-x-full lg:w-0'}
          w-64
        `}
            >
                <nav className="p-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={closeMobileMenu}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200
                  ${isActive
                                        ? 'bg-[var(--coral-orange)] text-white'
                                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }
                `}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main
                id="main-content"
                className={`
          pt-16 min-h-screen transition-all duration-300
          ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}
        `}
            >
                <div className="p-6">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
