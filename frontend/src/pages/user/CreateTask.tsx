import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, DollarSign, FileText, ArrowLeft, Zap } from 'lucide-react';
import { Card, Button, Input, Badge } from '../../components/common';
import { tasksApi, matchingApi } from '../../api';
import type { ExpertMatch } from '../../types';

const categories = [
    'Development',
    'Design',
    'Marketing',
    'Writing',
    'Data Analysis',
    'Consulting',
    'Research',
    'Other',
];

export const CreateTask: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [matchedExperts, setMatchedExperts] = useState<ExpertMatch[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Development',
        budget: '',
        currency: 'USD',
        deadline: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.budget || parseFloat(formData.budget) <= 0)
            newErrors.budget = 'Valid budget is required';
        if (!formData.deadline) newErrors.deadline = 'Deadline is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePreview = async () => {
        if (!validate()) return;

        setIsLoading(true);
        try {
            // Get AI-matched experts for this task
            const result = await matchingApi.getExperts(
                `${formData.title}. ${formData.description}`,
                5
            );
            setMatchedExperts(result.matches);
            setShowPreview(true);
        } catch (error) {
            console.error('Failed to get matches:', error);
            setShowPreview(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setIsLoading(true);
        try {
            await tasksApi.create({
                title: formData.title,
                description: formData.description,
                category: formData.category,
                budget: {
                    amount: parseFloat(formData.budget),
                    currency: formData.currency,
                },
                deadline: formData.deadline,
            });
            navigate('/tasks');
        } catch (error) {
            console.error('Failed to create task:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate(-1)}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Task</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Describe your task and find the perfect expert
                    </p>
                </div>
            </div>

            {!showPreview ? (
                /* Task Form */
                <Card className="p-6">
                    <div className="space-y-6">
                        <Input
                            label="Task Title *"
                            placeholder="e.g., Build a React Dashboard with Charts"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            error={errors.title}
                            leftIcon={<FileText className="w-5 h-5" />}
                        />

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Description *
                            </label>
                            <textarea
                                className={`
                  w-full px-4 py-3 rounded-lg border transition-colors duration-200
                  ${errors.description
                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 dark:border-gray-600 focus:border-[var(--teal-blue)] focus:ring-[var(--teal-blue)]'
                                    }
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-opacity-50
                `}
                                rows={5}
                                placeholder="Describe your task in detail. Include requirements, technologies, timeline expectations..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Category
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, category: cat })}
                                        className={`
                      px-4 py-2 rounded-lg text-sm font-medium transition-colors
                      ${formData.category === cat
                                                ? 'bg-[var(--coral-orange)] text-white'
                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                            }
                    `}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Budget *
                                </label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            type="number"
                                            placeholder="500"
                                            value={formData.budget}
                                            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                            error={errors.budget}
                                            leftIcon={<DollarSign className="w-5 h-5" />}
                                        />
                                    </div>
                                    <select
                                        value={formData.currency}
                                        onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                        className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                        <option value="INR">INR</option>
                                    </select>
                                </div>
                            </div>

                            <Input
                                type="date"
                                label="Deadline *"
                                value={formData.deadline}
                                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                error={errors.deadline}
                                leftIcon={<Calendar className="w-5 h-5" />}
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button variant="outline" onClick={() => navigate(-1)} className="flex-1">
                                Cancel
                            </Button>
                            <Button
                                onClick={handlePreview}
                                isLoading={isLoading}
                                className="flex-1"
                                leftIcon={<Zap className="w-4 h-4" />}
                            >
                                Preview & Find Experts
                            </Button>
                        </div>
                    </div>
                </Card>
            ) : (
                /* Preview & Matched Experts */
                <div className="space-y-6">
                    {/* Task Preview */}
                    <Card className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Task Preview
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <span className="text-sm text-gray-500">Title</span>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formData.title}
                                </h3>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Description</span>
                                <p className="text-gray-700 dark:text-gray-300">{formData.description}</p>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                <div>
                                    <span className="text-sm text-gray-500">Category</span>
                                    <Badge variant="info">{formData.category}</Badge>
                                </div>
                                <div>
                                    <span className="text-sm text-gray-500 block">Budget</span>
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        ${formData.budget} {formData.currency}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-sm text-gray-500 block">Deadline</span>
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {new Date(formData.deadline).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* AI Matched Experts */}
                    {matchedExperts.length > 0 && (
                        <Card className="p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Zap className="w-5 h-5 text-[var(--coral-orange)]" />
                                AI-Matched Experts
                            </h2>
                            <p className="text-sm text-gray-500 mb-4">
                                These experts match your task requirements. You can assign one after creating the task.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {matchedExperts.map((match) => (
                                    <div
                                        key={match.expert.id}
                                        className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {match.expert.name}
                                            </span>
                                            <Badge variant="success" size="sm">
                                                {Math.round(match.score * 100)}% match
                                            </Badge>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {match.expert.skills?.slice(0, 3).map((skill: string) => (
                                                <Badge key={skill} size="sm">
                                                    {skill}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setShowPreview(false)} className="flex-1">
                            Edit Task
                        </Button>
                        <Button onClick={handleSubmit} isLoading={isLoading} className="flex-1">
                            Create Task
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateTask;
