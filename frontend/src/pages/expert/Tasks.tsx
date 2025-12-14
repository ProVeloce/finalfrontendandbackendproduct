import React, { useEffect, useState } from 'react';
import {
    Briefcase,
    Clock,
    Play,
    CheckCircle,
    XCircle,
    Eye,
    DollarSign,
    Calendar,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton, Avatar } from '../../components/common';
import { useAuthStore } from '../../store';
import { tasksApi } from '../../api';
import type { Task, TaskStatus } from '../../types';

export const ExpertTasks: React.FC = () => {
    const { user } = useAuthStore();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'assigned' | 'in_progress' | 'completed'>('assigned');
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        setIsLoading(true);
        try {
            const response = await tasksApi.getAll();
            setTasks(response.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStartTask = async (taskId: string) => {
        setActionLoading(taskId);
        try {
            await tasksApi.start(taskId);
            fetchTasks();
        } catch (error) {
            console.error('Failed to start task:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleCompleteTask = async (taskId: string) => {
        setActionLoading(taskId);
        try {
            await tasksApi.complete(taskId);
            fetchTasks();
        } catch (error) {
            console.error('Failed to complete task:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'assigned':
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

    const filteredTasks = tasks.filter((task) => {
        if (activeTab === 'assigned') return task.status === 'assigned';
        if (activeTab === 'in_progress') return task.status === 'in_progress';
        if (activeTab === 'completed') return task.status === 'completed' || task.status === 'closed';
        return true;
    });

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-1 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    My Tasks
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                    Manage and track your assigned tasks
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
                <button
                    onClick={() => setActiveTab('assigned')}
                    className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'assigned'
                            ? 'border-[var(--coral-orange)] text-[var(--coral-orange)]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <Clock className="w-4 h-4 inline mr-2" />
                    Assigned ({tasks.filter((t) => t.status === 'assigned').length})
                </button>
                <button
                    onClick={() => setActiveTab('in_progress')}
                    className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'in_progress'
                            ? 'border-[var(--coral-orange)] text-[var(--coral-orange)]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <Play className="w-4 h-4 inline mr-2" />
                    In Progress ({tasks.filter((t) => t.status === 'in_progress').length})
                </button>
                <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'completed'
                            ? 'border-[var(--coral-orange)] text-[var(--coral-orange)]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <CheckCircle className="w-4 h-4 inline mr-2" />
                    Completed ({tasks.filter((t) => t.status === 'completed' || t.status === 'closed').length})
                </button>
            </div>

            {/* Tasks List */}
            {filteredTasks.length === 0 ? (
                <Card className="p-8 text-center">
                    <Briefcase className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">No tasks in this category</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {filteredTasks.map((task) => (
                        <Card key={task._id} className="p-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {task.title}
                                        </h3>
                                        <Badge variant={getStatusColor(task.status) as any}>
                                            {task.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                                        {task.description}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <DollarSign className="w-4 h-4" />
                                            ${task.budget?.amount} {task.budget?.currency}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            Due: {new Date(task.deadline).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            Created: {new Date(task.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        leftIcon={<Eye className="w-4 h-4" />}
                                    >
                                        View Details
                                    </Button>
                                    {task.status === 'assigned' && (
                                        <Button
                                            size="sm"
                                            leftIcon={<Play className="w-4 h-4" />}
                                            isLoading={actionLoading === task._id}
                                            onClick={() => handleStartTask(task._id)}
                                        >
                                            Start Task
                                        </Button>
                                    )}
                                    {task.status === 'in_progress' && (
                                        <Button
                                            size="sm"
                                            variant="success"
                                            leftIcon={<CheckCircle className="w-4 h-4" />}
                                            isLoading={actionLoading === task._id}
                                            onClick={() => handleCompleteTask(task._id)}
                                        >
                                            Mark Complete
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ExpertTasks;
