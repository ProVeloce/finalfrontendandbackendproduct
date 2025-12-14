import React, { useState } from 'react';
import {
    Bell,
    Moon,
    Sun,
    Globe,
    Shield,
    Mail,
    MessageSquare,
    Zap,
    CheckCircle,
} from 'lucide-react';
import { Card, Button } from '../../components/common';
import { useThemeStore } from '../../store';

export const UserSettings: React.FC = () => {
    const { isDarkMode, toggleTheme } = useThemeStore();
    const [successMessage, setSuccessMessage] = useState('');
    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        taskUpdates: true,
        chatMessages: true,
        expertMatches: true,
        marketing: false,
    });

    const handleNotificationChange = (key: keyof typeof notifications) => {
        setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
        setSuccessMessage('Settings saved!');
        setTimeout(() => setSuccessMessage(''), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Settings
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                    Customize your experience and preferences
                </p>
            </div>

            {successMessage && (
                <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-600 dark:text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    {successMessage}
                </div>
            )}

            {/* Appearance */}
            <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Appearance
                </h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            {isDarkMode ? (
                                <Moon className="w-5 h-5 text-gray-500" />
                            ) : (
                                <Sun className="w-5 h-5 text-gray-500" />
                            )}
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Dark Mode
                                </p>
                                <p className="text-sm text-gray-500">
                                    Toggle dark/light theme
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDarkMode ? 'bg-[var(--coral-orange)]' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                            <Globe className="w-5 h-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Language
                                </p>
                                <p className="text-sm text-gray-500">
                                    Select your preferred language
                                </p>
                            </div>
                        </div>
                        <select className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                        </select>
                    </div>
                </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Bell className="w-5 h-5 text-[var(--coral-orange)]" />
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Notifications
                    </h2>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <Mail className="w-5 h-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Email Notifications
                                </p>
                                <p className="text-sm text-gray-500">
                                    Receive updates via email
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleNotificationChange('email')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.email ? 'bg-[var(--coral-orange)]' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.email ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <Bell className="w-5 h-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Push Notifications
                                </p>
                                <p className="text-sm text-gray-500">
                                    Receive push notifications
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleNotificationChange('push')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.push ? 'bg-[var(--coral-orange)]' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.push ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <MessageSquare className="w-5 h-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Chat Messages
                                </p>
                                <p className="text-sm text-gray-500">
                                    Get notified for new messages
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleNotificationChange('chatMessages')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.chatMessages ? 'bg-[var(--coral-orange)]' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.chatMessages ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                            <Zap className="w-5 h-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    Expert Matches
                                </p>
                                <p className="text-sm text-gray-500">
                                    AI-powered expert recommendations
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleNotificationChange('expertMatches')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.expertMatches ? 'bg-[var(--coral-orange)]' : 'bg-gray-200'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.expertMatches ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>
                </div>
            </Card>

            {/* Privacy & Security */}
            <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-5 h-5 text-[var(--coral-orange)]" />
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Privacy & Security
                    </h2>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                                Profile Visibility
                            </p>
                            <p className="text-sm text-gray-500">
                                Control who can see your profile
                            </p>
                        </div>
                        <select className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                            <option value="public">Public</option>
                            <option value="experts">Experts Only</option>
                            <option value="private">Private</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                                Activity Status
                            </p>
                            <p className="text-sm text-gray-500">
                                Show when you're online
                            </p>
                        </div>
                        <button
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors bg-[var(--coral-orange)]`}
                        >
                            <span className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform translate-x-6" />
                        </button>
                    </div>
                </div>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
                <Button
                    onClick={() => {
                        setSuccessMessage('All settings saved!');
                        setTimeout(() => setSuccessMessage(''), 2000);
                    }}
                >
                    Save All Changes
                </Button>
            </div>
        </div>
    );
};

export default UserSettings;
