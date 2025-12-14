import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    Briefcase,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    Clock,
    ArrowRight,
    Download,
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { Card, Button, Skeleton } from '../../components/common';
import { adminApi } from '../../api';
import type { Analytics } from '../../types';

const COLORS = ['#FF6B6B', '#4ECDC4', '#95A5A6', '#3498DB', '#9B59B6'];

export const AdminDashboard: React.FC = () => {
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const result = await adminApi.getAnalytics();
            setAnalytics(result.analytics);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExport = async (format: 'json' | 'csv') => {
        try {
            const result = await adminApi.exportAnalytics(format, true);
            if (format === 'json') {
                const blob = new Blob([JSON.stringify(result.data, null, 2)], {
                    type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `analytics_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
            }
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <Card key={i} className="p-6">
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-8 w-16" />
                        </Card>
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6 h-80">
                        <Skeleton className="h-full w-full" />
                    </Card>
                    <Card className="p-6 h-80">
                        <Skeleton className="h-full w-full" />
                    </Card>
                </div>
            </div>
        );
    }

    const userGrowthData = analytics?.user_growth?.map((item: { _id: string; count: number }) => ({
        date: item._id,
        users: item.count,
    })) || [];

    const taskStatsData = analytics?.task_stats?.map((item: { _id: string; count: number }) => ({
        name: item._id || 'Unknown',
        value: item.count,
    })) || [];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Platform overview and analytics
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => handleExport('json')}
                        leftIcon={<Download className="w-4 h-4" />}
                    >
                        Export JSON
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleExport('csv')}
                        leftIcon={<Download className="w-4 h-4" />}
                    >
                        Export CSV
                    </Button>
                </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.total_users || 0}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        <span>+12% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Experts</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.total_experts || 0}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        <span>+8% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Revenue</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${(analytics?.total_revenue || 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        <span>+23% from last month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Disputes</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {analytics?.active_disputes || 0}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                    </div>
                    <Link
                        to="/admin/disputes"
                        className="mt-4 flex items-center text-sm text-[var(--coral-orange)] hover:underline"
                    >
                        View disputes <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Growth Chart */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        User Growth (Last 30 Days)
                    </h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={userGrowthData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={(value) => value.split('-').slice(1).join('/')}
                                />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#FF6B6B"
                                    fill="url(#colorUsers)"
                                    strokeWidth={2}
                                />
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Task Status Distribution */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Task Status Distribution
                    </h2>
                    <div className="h-64 flex items-center">
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={taskStatsData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {taskStatsData.map((_: { name: string; value: number }, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex-1 space-y-2">
                            {taskStatsData.map((item: { name: string; value: number }, index: number) => (
                                <div key={item.name} className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                    />
                                    <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                                        {item.name}
                                    </span>
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Link to="/admin/users">
                    <Card className="p-6 card-hover">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Manage Users</h3>
                                <p className="text-sm text-gray-500">{analytics?.total_users} users</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Link to="/admin/experts">
                    <Card className="p-6 card-hover">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                                <Briefcase className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Verify Experts</h3>
                                <p className="text-sm text-gray-500">{analytics?.total_experts} experts</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Link to="/admin/tasks">
                    <Card className="p-6 card-hover">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                                <Clock className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Active Tasks</h3>
                                <p className="text-sm text-gray-500">{analytics?.active_tasks} active</p>
                            </div>
                        </div>
                    </Card>
                </Link>

                <Link to="/admin/disputes">
                    <Card className="p-6 card-hover">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Disputes</h3>
                                <p className="text-sm text-gray-500">{analytics?.active_disputes} pending</p>
                            </div>
                        </div>
                    </Card>
                </Link>
            </div>
        </div>
    );
};

export default AdminDashboard;
