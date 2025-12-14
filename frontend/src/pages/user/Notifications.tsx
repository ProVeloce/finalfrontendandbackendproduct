import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Bell,
    CheckCircle,
    MessageSquare,
    Briefcase,
    DollarSign,
    AlertTriangle,
    Settings,
    Check,
    Trash2,
} from 'lucide-react';
import { Card, Button, Spinner, EmptyState } from '../../components/common';
import { notificationsApi } from '../../api';
import type { Notification, NotificationPreferences } from '../../types';
import { useNotificationStore } from '../../store';

export const NotificationsPage: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showPreferences, setShowPreferences] = useState(false);
    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
    const { setUnreadCount, clearUnread } = useNotificationStore();

    useEffect(() => {
        fetchNotifications();
        fetchPreferences();
    }, []);

    const fetchNotifications = async () => {
        try {
            const result = await notificationsApi.getAll({ limit: 50 });
            setNotifications(result.notifications);
            setUnreadCount(result.notifications.filter((n) => !n.is_read).length);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchPreferences = async () => {
        try {
            const result = await notificationsApi.getPreferences();
            setPreferences(result.preferences);
        } catch (error) {
            console.error('Failed to fetch preferences:', error);
        }
    };

    const handleMarkAsRead = async (id: string) => {
        try {
            await notificationsApi.markAsRead(id);
            setNotifications((prev) =>
                prev.map((n) => (n._id === id ? { ...n, is_read: true } : n))
            );
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationsApi.markAllAsRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
            clearUnread();
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleArchive = async (id: string) => {
        try {
            await notificationsApi.archive(id);
            setNotifications((prev) => prev.filter((n) => n._id !== id));
        } catch (error) {
            console.error('Failed to archive notification:', error);
        }
    };

    const handleSavePreferences = async () => {
        if (!preferences) return;
        try {
            await notificationsApi.updatePreferences(preferences);
            setShowPreferences(false);
        } catch (error) {
            console.error('Failed to save preferences:', error);
        }
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'task':
                return <Briefcase className="w-5 h-5 text-blue-500" />;
            case 'chat':
                return <MessageSquare className="w-5 h-5 text-green-500" />;
            case 'payment':
                return <DollarSign className="w-5 h-5 text-purple-500" />;
            case 'expert':
                return <CheckCircle className="w-5 h-5 text-teal-500" />;
            case 'dispute':
                return <AlertTriangle className="w-5 h-5 text-red-500" />;
            default:
                return <Bell className="w-5 h-5 text-gray-500" />;
        }
    };

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
                    </p>
                </div>
                <div className="flex gap-2">
                    {unreadCount > 0 && (
                        <Button variant="outline" size="sm" onClick={handleMarkAllAsRead}>
                            <Check className="w-4 h-4 mr-1" /> Mark all read
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPreferences(!showPreferences)}
                    >
                        <Settings className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Preferences Panel */}
            {showPreferences && preferences && (
                <Card className="p-6 animate-fadeIn">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Notification Preferences
                    </h2>
                    <div className="space-y-4">
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Email Notifications</span>
                            <input
                                type="checkbox"
                                checked={preferences.email_notifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, email_notifications: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Push Notifications</span>
                            <input
                                type="checkbox"
                                checked={preferences.push_notifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, push_notifications: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Task Updates</span>
                            <input
                                type="checkbox"
                                checked={preferences.task_updates}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, task_updates: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Chat Messages</span>
                            <input
                                type="checkbox"
                                checked={preferences.chat_messages}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, chat_messages: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Expert Matches</span>
                            <input
                                type="checkbox"
                                checked={preferences.expert_matches}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, expert_matches: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                        <label className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Marketing</span>
                            <input
                                type="checkbox"
                                checked={preferences.marketing}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, marketing: e.target.checked })
                                }
                                className="rounded border-gray-300"
                            />
                        </label>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <Button variant="outline" onClick={() => setShowPreferences(false)} className="flex-1">
                            Cancel
                        </Button>
                        <Button onClick={handleSavePreferences} className="flex-1">
                            Save Preferences
                        </Button>
                    </div>
                </Card>
            )}

            {/* Notifications List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Spinner size="lg" />
                </div>
            ) : notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell className="w-16 h-16" />}
                    title="No notifications"
                    description="You're all caught up! New notifications will appear here."
                />
            ) : (
                <div className="space-y-2">
                    {notifications.map((notification) => (
                        <Card
                            key={notification._id}
                            className={`
                p-4 transition-all
                ${!notification.is_read ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500' : ''}
              `}
                        >
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                                    {getNotificationIcon(notification.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3
                                            className={`font-medium ${!notification.is_read
                                                ? 'text-gray-900 dark:text-white'
                                                : 'text-gray-600 dark:text-gray-400'
                                                }`}
                                        >
                                            {notification.title}
                                        </h3>
                                        <span className="text-xs text-gray-400 whitespace-nowrap">
                                            {new Date(notification.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        {notification.message}
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                        {notification.redirect_url && (
                                            <Link
                                                to={notification.redirect_url}
                                                className="text-sm text-[var(--coral-orange)] hover:underline"
                                            >
                                                View details →
                                            </Link>
                                        )}
                                        {!notification.is_read && (
                                            <button
                                                onClick={() => handleMarkAsRead(notification._id)}
                                                className="text-sm text-gray-500 hover:text-gray-700"
                                            >
                                                Mark as read
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleArchive(notification._id)}
                                            className="text-sm text-gray-400 hover:text-red-500 ml-auto"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
