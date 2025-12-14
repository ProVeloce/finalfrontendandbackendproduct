import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Plus,
    Filter,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    ChevronRight,
    Calendar,
    DollarSign,
    User,
} from 'lucide-react';
import { Card, Badge, Button, Spinner, EmptyState } from '../../components/common';
import { tasksApi } from '../../api';
import type { Task, TaskStatus } from '../../types';

const statusTabs: { value: TaskStatus | 'all'; label: string; icon: React.ReactNode }[] = [
    { value: 'all', label: 'All Tasks', icon: <Filter className="w-4 h-4" /> },
    { value: 'open', label: 'Open', icon: <AlertCircle className="w-4 h-4" /> },
    { value: 'in_progress', label: 'In Progress', icon: <Clock className="w-4 h-4" /> },
    { value: 'completed', label: 'Completed', icon: <CheckCircle className="w-4 h-4" /> },
    { value: 'cancelled', label: 'Cancelled', icon: <XCircle className="w-4 h-4" /> },
];

export const TasksPage: React.FC = () => {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TaskStatus | 'all'>('all');

    useEffect(() => {
        fetchTasks();
    }, [activeTab]);

    const fetchTasks = async () => {
        setIsLoading(true);
        try {
            const params = activeTab !== 'all' ? { status: activeTab } : {};
            const result = await tasksApi.getAll(params);
            setTasks(result.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, { variant: 'success' | 'warning' | 'danger' | 'info' | 'default'; label: string }> = {
            open: { variant: 'info', label: 'Open' },
            assigned: { variant: 'warning', label: 'Assigned' },
            in_progress: { variant: 'warning', label: 'In Progress' },
            completed: { variant: 'success', label: 'Completed' },
            cancelled: { variant: 'danger', label: 'Cancelled' },
            closed: { variant: 'default', label: 'Closed' },
        };
        const config = variants[status] || { variant: 'default', label: status };
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'open':
                return <AlertCircle className="w-5 h-5 text-blue-500" />;
            case 'in_progress':
            case 'assigned':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            case 'completed':
            case 'closed':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'cancelled':
                return <XCircle className="w-5 h-5 text-red-500" />;
            default:
                return <AlertCircle className="w-5 h-5 text-gray-500" />;
        }
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage and track your tasks</p>
                </div>
                <Link to="/tasks/new">
                    <Button leftIcon={<Plus className="w-4 h-4" />}>Create Task</Button>
                </Link>
            </div>

            {/* Status Tabs */}
            <Card className="p-2">
                <div className="flex flex-wrap gap-1">
                    {statusTabs.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => setActiveTab(tab.value)}
                            className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${activeTab === tab.value
                                    ? 'bg-[var(--coral-orange)] text-white'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                }
              `}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </Card>

            {/* Tasks List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Spinner size="lg" />
                </div>
            ) : tasks.length === 0 ? (
                <EmptyState
                    icon={<CheckCircle className="w-16 h-16" />}
                    title={activeTab === 'all' ? 'No tasks yet' : `No ${activeTab.replace('_', ' ')} tasks`}
                    description="Create your first task and find the perfect expert to help you."
                    action={
                        <Link to="/tasks/new">
                            <Button leftIcon={<Plus className="w-4 h-4" />}>Create Task</Button>
                        </Link>
                    }
                />
            ) : (
                <div className="space-y-4">
                    {tasks.map((task) => (
                        <Card
                            key={task._id}
                            className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => navigate(`/tasks/${task._id}`)}
                        >
                            <div className="flex items-start gap-4">
                                <div className="hidden sm:block p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                                    {getStatusIcon(task.status)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                                                {task.title}
                                            </h3>
                                            <p className="text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                                                {task.description}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {getStatusBadge(task.status)}
                                            <ChevronRight className="w-5 h-5 text-gray-400" />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500 dark:text-gray-400">
                                        <span className="flex items-center gap-1">
                                            <DollarSign className="w-4 h-4" />
                                            ${task.budget?.amount || 0} {task.budget?.currency || 'USD'}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(task.deadline).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            Created {new Date(task.created_at).toLocaleDateString()}
                                        </span>
                                        {task.expert_id && (
                                            <span className="flex items-center gap-1 text-[var(--teal-blue)]">
                                                <User className="w-4 h-4" />
                                                Expert assigned
                                            </span>
                                        )}
                                    </div>

                                    {/* Progress Bar for In-Progress Tasks */}
                                    {task.status === 'in_progress' && (
                                        <div className="mt-4">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-gray-600 dark:text-gray-400">Progress</span>
                                                <span className="font-medium text-[var(--teal-blue)]">In Progress</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[var(--teal-blue)] rounded-full animate-pulse-custom"
                                                    style={{ width: '50%' }}
                                                />
                                            </div>
                                        </div>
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

export default TasksPage;
