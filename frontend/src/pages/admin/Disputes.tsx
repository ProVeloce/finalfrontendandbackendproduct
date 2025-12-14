import React, { useState, useEffect } from 'react';
import {
    AlertTriangle,
    Search,
    MessageSquare,
    Clock,
    CheckCircle,
    XCircle,
    User,
    Briefcase,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton } from '../../components/common';
import { adminApi } from '../../api';
import type { Dispute } from '../../types';

export const AdminDisputes: React.FC = () => {
    const [disputes, setDisputes] = useState<Dispute[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [resolution, setResolution] = useState('');

    useEffect(() => {
        fetchDisputes();
    }, []);

    const fetchDisputes = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getDisputes();
            setDisputes(response.disputes || []);
        } catch (error) {
            console.error('Failed to fetch disputes:', error);
            setDisputes([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResolve = async (disputeId: string, status: 'resolved' | 'closed') => {
        setActionLoading(disputeId);
        try {
            await adminApi.resolveDispute(disputeId, status, resolution);
            setSelectedDispute(null);
            setResolution('');
            fetchDisputes();
        } catch (error) {
            console.error('Failed to resolve dispute:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open':
                return 'warning';
            case 'in_review':
                return 'info';
            case 'resolved':
                return 'success';
            case 'closed':
                return 'default';
            default:
                return 'default';
        }
    };

    const filteredDisputes = disputes.filter(
        (dispute) =>
            dispute.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
            dispute._id.includes(searchQuery)
    );

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="space-y-4">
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Dispute Management
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Handle user disputes and resolve conflicts
                    </p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="warning" className="px-3 py-1">
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        {disputes.filter((d) => d.status === 'open').length} Open
                    </Badge>
                    <Badge variant="info" className="px-3 py-1">
                        <Clock className="w-4 h-4 mr-1" />
                        {disputes.filter((d) => d.status === 'in_review').length} In Review
                    </Badge>
                </div>
            </div>

            {/* Search */}
            <Card className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search disputes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                    />
                </div>
            </Card>

            {/* Disputes List */}
            {filteredDisputes.length === 0 ? (
                <Card className="p-8 text-center">
                    <AlertTriangle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">No disputes found</p>
                    <p className="text-sm text-gray-400 mt-1">All disputes have been resolved!</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {filteredDisputes.map((dispute) => (
                        <Card key={dispute._id} className="p-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge variant={getStatusColor(dispute.status) as any}>
                                            {dispute.status === 'open' && (
                                                <AlertTriangle className="w-3 h-3 mr-1" />
                                            )}
                                            {dispute.status === 'in_review' && (
                                                <Clock className="w-3 h-3 mr-1" />
                                            )}
                                            {dispute.status === 'resolved' && (
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                            )}
                                            {dispute.status.replace('_', ' ')}
                                        </Badge>
                                        <span className="text-sm text-gray-500">
                                            ID: {dispute._id.slice(-8)}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        Dispute Reason
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                                        {dispute.reason}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <User className="w-4 h-4" />
                                            User: {dispute.user_id.slice(-6)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Briefcase className="w-4 h-4" />
                                            Task: {dispute.task_id.slice(-6)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {new Date(dispute.created_at).toLocaleDateString()}
                                        </span>
                                    </div>

                                    {dispute.resolution && (
                                        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                            <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                                Resolution:
                                            </p>
                                            <p className="text-sm text-green-600 dark:text-green-300">
                                                {dispute.resolution}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    {(dispute.status === 'open' ||
                                        dispute.status === 'in_review') && (
                                            <>
                                                <Button
                                                    size="sm"
                                                    onClick={() => setSelectedDispute(dispute)}
                                                >
                                                    Review
                                                </Button>
                                            </>
                                        )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        leftIcon={<MessageSquare className="w-4 h-4" />}
                                    >
                                        Message
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Resolution Modal */}
            {selectedDispute && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <Card className="w-full max-w-lg p-6 m-4">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                            Resolve Dispute
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            {selectedDispute.reason}
                        </p>
                        <textarea
                            value={resolution}
                            onChange={(e) => setResolution(e.target.value)}
                            placeholder="Enter resolution details..."
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent mb-4"
                        />
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    setSelectedDispute(null);
                                    setResolution('');
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => handleResolve(selectedDispute._id, 'closed')}
                                isLoading={actionLoading === selectedDispute._id}
                                leftIcon={<XCircle className="w-4 h-4" />}
                            >
                                Close
                            </Button>
                            <Button
                                onClick={() => handleResolve(selectedDispute._id, 'resolved')}
                                isLoading={actionLoading === selectedDispute._id}
                                leftIcon={<CheckCircle className="w-4 h-4" />}
                            >
                                Resolve
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default AdminDisputes;
