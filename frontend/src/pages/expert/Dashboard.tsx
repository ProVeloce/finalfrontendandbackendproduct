import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Briefcase,
    DollarSign,
    TrendingUp,
    Clock,
    Star,
    CheckCircle,
    AlertCircle,
    ArrowRight,
    Zap,
    Calendar,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton, Avatar } from '../../components/common';
import { expertsApi, tasksApi } from '../../api';
import type { Task, Expert } from '../../types';

export const ExpertDashboard: React.FC = () => {
    const [expertData, setExpertData] = useState<Expert | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        activeTasks: 0,
        completedTasks: 0,
        totalEarnings: 0,
        avgRating: 4.8,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch expert profile
                const expertResult = await expertsApi.getMe();
                setExpertData(expertResult.expert);

                // Fetch tasks assigned to this expert
                const tasksResult = await tasksApi.getAll({ limit: 5 });
                setTasks(tasksResult.tasks);

                // Calculate stats
                const active = tasksResult.tasks.filter(
                    (t) => t.status === 'in_progress' || t.status === 'assigned'
                ).length;
                const completed = tasksResult.tasks.filter((t) => t.status === 'completed').length;
                const earnings = tasksResult.tasks
                    .filter((t) => t.status === 'completed')
                    .reduce((sum, t) => sum + (t.budget?.amount || 0), 0);

                setStats({
                    activeTasks: active,
                    completedTasks: completed,
                    totalEarnings: earnings,
                    avgRating: 4.8,
                });
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const getVerificationBadge = () => {
        if (!expertData) return null;
        const status = expertData.verification_status;
        if (status === 'approved') {
            return (
                <Badge variant="success">
                    <CheckCircle className="w-3 h-3 mr-1" /> Verified
                </Badge>
            );
        } else if (status === 'pending') {
            return (
                <Badge variant="warning">
                    <Clock className="w-3 h-3 mr-1" /> Pending Verification
                </Badge>
            );
        } else {
            return (
                <Badge variant="danger">
                    <AlertCircle className="w-3 h-3 mr-1" /> {status}
                </Badge>
            );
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
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Profile Summary */}
            <Card className="p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                    <Avatar name={expertData?.name} src={expertData?.profile_image} size="xl" />
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Welcome back, {expertData?.name?.split(' ')[0]}!
                            </h1>
                            {getVerificationBadge()}
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                            {expertData?.bio || 'Complete your bio to attract more clients'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {expertData?.skills?.slice(0, 5).map((skill: string) => (
                                <Badge key={skill} variant="info">
                                    {skill}
                                </Badge>
                            ))}
                            {(expertData?.skills?.length || 0) > 5 && (
                                <Badge>+{(expertData?.skills?.length || 0) - 5} more</Badge>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Link to="/expert/profile">
                            <Button variant="outline" className="w-full">
                                Edit Profile
                            </Button>
                        </Link>
                        <Badge
                            variant={expertData?.availability ? 'success' : 'danger'}
                            className="text-center justify-center py-2"
                        >
                            {expertData?.availability ? '✓ Available for work' : 'Not available'}
                        </Badge>
                    </div>
                </div>
            </Card>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Tasks</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.activeTasks}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        <span>Tasks in progress</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Completed</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.completedTasks}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>This month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Earnings</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.totalEarnings.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>All time earnings</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Rating</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.avgRating}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                            <Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>Based on reviews</span>
                    </div>
                </Card>
            </div>

            {/* Tasks & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Tasks */}
                <Card className="p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">My Tasks</h2>
                        <Link
                            to="/expert/tasks"
                            className="text-sm text-[var(--coral-orange)] hover:underline flex items-center gap-1"
                        >
                            View all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No tasks assigned yet</p>
                            <p className="text-sm mt-1">Complete your profile to get matched with clients!</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {tasks.map((task) => (
                                <Link
                                    key={task._id}
                                    to={`/expert/tasks/${task._id}`}
                                    className="block p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-gray-900 dark:text-white truncate">
                                                {task.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 truncate mt-1">{task.description}</p>
                                        </div>
                                        <Badge
                                            variant={
                                                task.status === 'completed'
                                                    ? 'success'
                                                    : task.status === 'in_progress'
                                                        ? 'warning'
                                                        : 'info'
                                            }
                                            size="sm"
                                        >
                                            {task.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <DollarSign className="w-4 h-4" />
                                            ${task.budget?.amount}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            Due {new Date(task.deadline).toLocaleDateString()}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Quick Actions */}
                <div className="space-y-6">
                    <Card className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Quick Actions
                        </h2>
                        <div className="space-y-3">
                            <Link to="/expert/profile" className="block">
                                <Button variant="outline" className="w-full justify-start">
                                    <Zap className="w-4 h-4 mr-2" />
                                    Update Availability
                                </Button>
                            </Link>
                            <Link to="/expert/profile" className="block">
                                <Button variant="outline" className="w-full justify-start">
                                    <DollarSign className="w-4 h-4 mr-2" />
                                    Set Hourly Rate
                                </Button>
                            </Link>
                            <Link to="/expert/earnings" className="block">
                                <Button variant="outline" className="w-full justify-start">
                                    <TrendingUp className="w-4 h-4 mr-2" />
                                    View Earnings
                                </Button>
                            </Link>
                        </div>
                    </Card>

                    {/* Profile Completeness */}
                    <Card className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Profile Strength
                        </h2>
                        <div className="relative pt-1">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {expertData?.hourly_rate && expertData?.bio ? 'Strong' : 'Needs work'}
                                </span>
                                <span className="text-sm font-semibold text-[var(--teal-blue)]">
                                    {expertData?.hourly_rate && expertData?.bio ? '80%' : '40%'}
                                </span>
                            </div>
                            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-[var(--teal-blue)] rounded-full transition-all"
                                    style={{ width: expertData?.hourly_rate && expertData?.bio ? '80%' : '40%' }}
                                />
                            </div>
                            {(!expertData?.hourly_rate || !expertData?.bio) && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Complete your profile to get more job matches!
                                </p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ExpertDashboard;
