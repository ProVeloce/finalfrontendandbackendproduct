import React, { useState, useEffect } from 'react';
import {
    Briefcase,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    Shield,
} from 'lucide-react';
import { Card, Badge, Button, Avatar, Skeleton } from '../../components/common';
import { adminApi } from '../../api';

interface Expert {
    _id: string;
    name: string;
    email: string;
    skills: string[];
    verification_status: 'pending' | 'approved' | 'rejected' | 'suspended';
    is_active: boolean;
    hourly_rate?: number;
    created_at: string;
    profile_image?: string;
}

export const AdminExperts: React.FC = () => {
    const [experts, setExperts] = useState<Expert[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('all');

    useEffect(() => {
        fetchExperts();
    }, []);

    const fetchExperts = async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.getExperts();
            setExperts(response.experts || []);
        } catch (error) {
            console.error('Failed to fetch experts:', error);
            setExperts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async (expertId: string, status: 'approved' | 'rejected') => {
        setActionLoading(expertId);
        try {
            await adminApi.verifyExpert(expertId, status);
            fetchExperts();
        } catch (error) {
            console.error('Failed to verify expert:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'success';
            case 'pending':
                return 'warning';
            case 'rejected':
                return 'danger';
            case 'suspended':
                return 'danger';
            default:
                return 'default';
        }
    };

    const filteredExperts = experts.filter((expert) => {
        const matchesSearch =
            expert.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            expert.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            expert.skills.some((skill) =>
                skill.toLowerCase().includes(searchQuery.toLowerCase())
            );
        const matchesFilter =
            filterStatus === 'all' || expert.verification_status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-24 w-full" />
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
                        Expert Management
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Manage and verify expert accounts
                    </p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="warning" className="px-3 py-1">
                        <Clock className="w-4 h-4 mr-1" />
                        {experts.filter((e) => e.verification_status === 'pending').length} Pending
                    </Badge>
                    <Badge variant="success" className="px-3 py-1">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        {experts.filter((e) => e.verification_status === 'approved').length} Verified
                    </Badge>
                </div>
            </div>

            {/* Search & Filters */}
            <Card className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search experts by name, email, or skills..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                        />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
            </Card>

            {/* Experts List */}
            <div className="space-y-4">
                {filteredExperts.length === 0 ? (
                    <Card className="p-8 text-center">
                        <Briefcase className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-500">No experts found</p>
                    </Card>
                ) : (
                    filteredExperts.map((expert) => (
                        <Card key={expert._id} className="p-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <Avatar
                                        name={expert.name}
                                        src={expert.profile_image}
                                        size="lg"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                {expert.name}
                                            </h3>
                                            <Badge
                                                variant={getStatusColor(expert.verification_status) as any}
                                                size="sm"
                                            >
                                                <Shield className="w-3 h-3 mr-1" />
                                                {expert.verification_status}
                                            </Badge>
                                        </div>
                                        <p className="text-gray-500 mb-2">{expert.email}</p>
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {expert.skills.slice(0, 5).map((skill) => (
                                                <Badge key={skill} size="sm">
                                                    {skill}
                                                </Badge>
                                            ))}
                                            {expert.skills.length > 5 && (
                                                <Badge size="sm">+{expert.skills.length - 5}</Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            {expert.hourly_rate && (
                                                <span>${expert.hourly_rate}/hr</span>
                                            )}
                                            <span>
                                                Joined:{' '}
                                                {new Date(expert.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    {expert.verification_status === 'pending' && (
                                        <>
                                            <Button
                                                size="sm"
                                                leftIcon={<CheckCircle className="w-4 h-4" />}
                                                onClick={() => handleVerify(expert._id, 'approved')}
                                                isLoading={actionLoading === expert._id}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                leftIcon={<XCircle className="w-4 h-4" />}
                                                onClick={() => handleVerify(expert._id, 'rejected')}
                                                isLoading={actionLoading === expert._id}
                                                className="text-red-500 border-red-500 hover:bg-red-50"
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                    {expert.verification_status === 'approved' && (
                                        <Button variant="outline" size="sm">
                                            View Profile
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default AdminExperts;
