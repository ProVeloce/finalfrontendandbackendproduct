import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Briefcase,
    Users,
    TrendingUp,
    Clock,
    ArrowRight,
    Zap,
    Star,
    DollarSign,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton, Avatar } from '../../components/common';
import { useAuthStore } from '../../store';
import { tasksApi, expertsApi } from '../../api';
import type { Task, ExpertMatch } from '../../types';

export const UserDashboard: React.FC = () => {
    const { user } = useAuthStore();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [recommendedExperts, setRecommendedExperts] = useState<ExpertMatch[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        activeTasks: 0,
        completedTasks: 0,
        totalSpent: 0,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch tasks
                const tasksResult = await tasksApi.getAll({ limit: 5 });
                setTasks(tasksResult.tasks);

                // Calculate stats
                const active = tasksResult.tasks.filter(
                    (t) => t.status === 'open' || t.status === 'in_progress'
                ).length;
                const completed = tasksResult.tasks.filter((t) => t.status === 'completed').length;
                setStats({
                    activeTasks: active,
                    completedTasks: completed,
                    totalSpent: tasksResult.tasks.reduce((sum, t) => sum + (t.budget?.amount || 0), 0),
                });

                // Fetch recommended experts (using a generic task description)
                const expertsResult = await expertsApi.getRecommended('general business task', 4);
                setRecommendedExperts(expertsResult.experts);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open':
                return 'info';
            case 'in_progress':
                return 'warning';
            case 'completed':
                return 'success';
            case 'cancelled':
                return 'danger';
            default:
                return 'default';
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
                    <Card className="p-6">
                        <Skeleton className="h-6 w-32 mb-4" />
                        {[...Array(3)].map((_, i) => (
                            <Skeleton key={i} className="h-20 w-full mb-2" />
                        ))}
                    </Card>
                    <Card className="p-6">
                        <Skeleton className="h-6 w-40 mb-4" />
                        {[...Array(2)].map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full mb-2" />
                        ))}
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Welcome back, {user?.name?.split(' ')[0]}! 👋
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Here's what's happening with your tasks today.
                    </p>
                </div>
                <Link to="/experts">
                    <Button leftIcon={<Zap className="w-4 h-4" />}>Find Experts</Button>
                </Link>
            </div>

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
                        <span>2 new this week</span>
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
                            <Star className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>This month</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Spent</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.totalSpent.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>All time</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Experts Hired</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">12</p>
                        </div>
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>Verified experts</span>
                    </div>
                </Card>
            </div>

            {/* Recent Tasks & Recommended Experts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Tasks */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Tasks</h2>
                        <Link
                            to="/tasks"
                            className="text-sm text-[var(--coral-orange)] hover:underline flex items-center gap-1"
                        >
                            View all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No tasks yet. Create your first task!</p>
                            <Link to="/tasks/new">
                                <Button variant="outline" size="sm" className="mt-4">
                                    Create Task
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {tasks.map((task) => (
                                <Link
                                    key={task._id}
                                    to={`/tasks/${task._id}`}
                                    className="block p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-gray-900 dark:text-white truncate">
                                                {task.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 truncate mt-1">{task.description}</p>
                                        </div>
                                        <Badge variant={getStatusColor(task.status) as any} size="sm">
                                            {task.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span>${task.budget?.amount}</span>
                                        <span>•</span>
                                        <span>{new Date(task.created_at).toLocaleDateString()}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Recommended Experts */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            <Zap className="w-5 h-5 inline mr-2 text-[var(--coral-orange)]" />
                            AI Recommended Experts
                        </h2>
                        <Link
                            to="/experts"
                            className="text-sm text-[var(--coral-orange)] hover:underline flex items-center gap-1"
                        >
                            Browse all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {recommendedExperts.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No experts available right now</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recommendedExperts.map((match) => (
                                <Link
                                    key={match.expert.id}
                                    to={`/experts/${match.expert.id}`}
                                    className="flex items-center gap-4 p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    <Avatar name={match.expert.name} size="lg" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-gray-900 dark:text-white">
                                            {match.expert.name}
                                        </h3>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {match.expert.skills?.slice(0, 3).map((skill: string) => (
                                                <Badge key={skill} size="sm">
                                                    {skill}
                                                </Badge>
                                            ))}
                                            {(match.expert.skills?.length || 0) > 3 && (
                                                <Badge size="sm">+{(match.expert.skills?.length || 0) - 3}</Badge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-medium text-green-600">
                                            {Math.round(match.score * 100)}% match
                                        </div>
                                        {match.expert.hourly_rate && (
                                            <div className="text-sm text-gray-500">${match.expert.hourly_rate}/hr</div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="p-6 gradient-primary text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold mb-1">Ready to get started?</h2>
                        <p className="opacity-90">Find the perfect expert for your next task.</p>
                    </div>
                    <div className="flex gap-3">
                        <Link to="/tasks/new">
                            <Button variant="outline" className="border-white text-white hover:bg-white/20">
                                Create Task
                            </Button>
                        </Link>
                        <Link to="/experts">
                            <Button className="bg-white text-[var(--coral-orange)] hover:bg-gray-100">
                                Browse Experts
                            </Button>
                        </Link>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default UserDashboard;
