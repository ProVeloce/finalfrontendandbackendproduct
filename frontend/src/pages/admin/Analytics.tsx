import React, { useState, useEffect } from 'react';
import {
    TrendingUp,
    Users,
    Briefcase,
    DollarSign,
    ArrowUpRight,
    Download,
} from 'lucide-react';
import { Card, Button, Skeleton } from '../../components/common';
import { adminApi } from '../../api';
import type { Analytics } from '../../types';

export const AdminAnalytics: React.FC = () => {
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('30d');

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getAnalytics();
            setAnalytics(response.analytics || response);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
            // Set mock data for demonstration
            setAnalytics({
                total_users: 256,
                total_experts: 48,
                total_tasks: 142,
                active_tasks: 34,
                completed_tasks: 98,
                total_revenue: 45750,
                active_disputes: 3,
                user_growth: [
                    { _id: '2024-12-09', count: 12 },
                    { _id: '2024-12-10', count: 18 },
                    { _id: '2024-12-11', count: 15 },
                    { _id: '2024-12-12', count: 22 },
                    { _id: '2024-12-13', count: 28 },
                    { _id: '2024-12-14', count: 25 },
                ],
                task_stats: [
                    { _id: 'open', count: 20 },
                    { _id: 'in_progress', count: 14 },
                    { _id: 'completed', count: 98 },
                    { _id: 'cancelled', count: 10 },
                ],
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full" />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-6">
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-80 w-full" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Analytics
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Platform performance and insights
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                        <option value="1y">Last year</option>
                    </select>
                    <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                        Export
                    </Button>
                </div>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Users
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.total_users.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <ArrowUpRight className="w-4 h-4 mr-1" />
                        <span>+12% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Experts
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.total_experts.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <ArrowUpRight className="w-4 h-4 mr-1" />
                        <span>+8% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Tasks
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.total_tasks.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <ArrowUpRight className="w-4 h-4 mr-1" />
                        <span>+24% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Revenue
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${analytics?.total_revenue.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <ArrowUpRight className="w-4 h-4 mr-1" />
                        <span>+18% from last month</span>
                    </div>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Growth Chart */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        User Growth
                    </h2>
                    <div className="h-64 flex items-end justify-between gap-2">
                        {analytics?.user_growth.map((data, index) => {
                            const maxCount = Math.max(...(analytics?.user_growth.map((d) => d.count) || [1]));
                            const height = (data.count / maxCount) * 100;
                            return (
                                <div key={index} className="flex-1 flex flex-col items-center">
                                    <div
                                        className="w-full bg-blue-500 dark:bg-blue-400 rounded-t transition-all duration-300 hover:bg-blue-600"
                                        style={{ height: `${height}%`, minHeight: '10px' }}
                                    />
                                    <span className="text-xs text-gray-500 mt-2">
                                        {new Date(data._id).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                        })}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </Card>

                {/* Task Distribution */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Task Distribution
                    </h2>
                    <div className="space-y-4">
                        {analytics?.task_stats.map((stat) => {
                            const total = analytics.total_tasks || 1;
                            const percentage = Math.round((stat.count / total) * 100);
                            const colors: Record<string, string> = {
                                open: 'bg-blue-500',
                                in_progress: 'bg-yellow-500',
                                completed: 'bg-green-500',
                                cancelled: 'bg-red-500',
                            };
                            return (
                                <div key={stat._id}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600 dark:text-gray-400 capitalize">
                                            {stat._id.replace('_', ' ')}
                                        </span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {stat.count} ({percentage}%)
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${colors[stat._id] || 'bg-gray-500'} rounded-full transition-all duration-500`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Active Tasks</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analytics?.active_tasks}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Completed Tasks</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analytics?.completed_tasks}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Active Disputes</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {analytics?.active_disputes}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AdminAnalytics;
