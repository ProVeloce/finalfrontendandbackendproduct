import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Zap,
    Star,
    DollarSign,
    CheckCircle,
    X,
    Sparkles,
    ChevronDown,
    Filter,
} from 'lucide-react';
import { Card, Badge, Button, Input, Spinner, Avatar, EmptyState } from '../../components/common';
import { expertsApi, matchingApi } from '../../api';
import type { Expert, ExpertMatch, MatchExplanation } from '../../types';

export const ExpertSearch: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [experts, setExperts] = useState<Expert[]>([]);
    const [matchedExperts, setMatchedExperts] = useState<ExpertMatch[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedExplanation, setSelectedExplanation] = useState<MatchExplanation | null>(null);

    // Filters
    const [filters, setFilters] = useState({
        skill: '',
        available: true,
        minRate: '',
        maxRate: '',
    });

    useEffect(() => {
        fetchExperts();
    }, []);

    const fetchExperts = async () => {
        setIsLoading(true);
        try {
            const result = await expertsApi.getAll({
                available: filters.available,
                skill: filters.skill || undefined,
            });
            setExperts(result.experts);
            setMatchedExperts([]);
        } catch (error) {
            console.error('Failed to fetch experts:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAISearch = async () => {
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        try {
            const result = await matchingApi.getExperts(searchQuery, 20);
            setMatchedExperts(result.matches);
            setExperts([]); // Clear regular experts when using AI search
        } catch (error) {
            console.error('AI search failed:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleExplainMatch = async (expertId: string) => {
        try {
            const result = await matchingApi.explainMatch(expertId, searchQuery);
            setSelectedExplanation(result.explanation);
        } catch (error) {
            console.error('Failed to get explanation:', error);
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        setMatchedExperts([]);
        fetchExperts();
    };

    const isAIMode = matchedExperts.length > 0;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Find Experts</h1>
                <p className="text-gray-500 dark:text-gray-400">
                    Discover the perfect expert for your task using AI-powered matching
                </p>
            </div>

            {/* AI Search Bar */}
            <Card className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Input
                            type="text"
                            placeholder="Describe your task... (e.g., 'Build a React dashboard with charts')"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
                            leftIcon={<Sparkles className="w-5 h-5 text-[var(--coral-orange)]" />}
                            rightIcon={
                                searchQuery && (
                                    <button onClick={clearSearch} className="text-gray-400 hover:text-gray-600">
                                        <X className="w-5 h-5" />
                                    </button>
                                )
                            }
                        />
                    </div>
                    <Button
                        onClick={handleAISearch}
                        isLoading={isSearching}
                        leftIcon={<Zap className="w-4 h-4" />}
                        disabled={!searchQuery.trim()}
                    >
                        AI Match
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setShowFilters(!showFilters)}
                        rightIcon={<ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />}
                    >
                        <Filter className="w-4 h-4 mr-2" /> Filters
                    </Button>
                </div>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Input
                            label="Skill"
                            placeholder="e.g., Python"
                            value={filters.skill}
                            onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
                        />
                        <Input
                            label="Min Rate ($/hr)"
                            type="number"
                            placeholder="0"
                            value={filters.minRate}
                            onChange={(e) => setFilters({ ...filters, minRate: e.target.value })}
                        />
                        <Input
                            label="Max Rate ($/hr)"
                            type="number"
                            placeholder="200"
                            value={filters.maxRate}
                            onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
                        />
                        <div className="flex items-end gap-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.available}
                                    onChange={(e) => setFilters({ ...filters, available: e.target.checked })}
                                    className="rounded border-gray-300"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">Available only</span>
                            </label>
                            <Button variant="ghost" size="sm" onClick={fetchExperts}>
                                Apply
                            </Button>
                        </div>
                    </div>
                )}

                {isAIMode && (
                    <div className="mt-4 p-3 bg-[var(--teal-blue)]/10 border border-[var(--teal-blue)]/30 rounded-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[var(--teal-blue)]" />
                        <span className="text-sm text-[var(--teal-blue)] font-medium">
                            AI matched {matchedExperts.length} experts for: "{searchQuery}"
                        </span>
                        <button
                            onClick={clearSearch}
                            className="ml-auto text-sm text-[var(--teal-blue)] hover:underline"
                        >
                            Clear search
                        </button>
                    </div>
                )}
            </Card>

            {/* Results */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Spinner size="lg" />
                </div>
            ) : isAIMode ? (
                // AI Matched Results
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {matchedExperts.map((match) => (
                        <Card key={match.expert.id} className="p-6 card-hover">
                            <div className="flex items-start gap-4">
                                <Avatar name={match.expert.name} size="lg" />
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        {match.expert.name}
                                    </h3>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {match.expert.skills?.slice(0, 3).map((skill: string) => (
                                            <Badge key={skill} size="sm" variant="info">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Match Score */}
                            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-green-700 dark:text-green-400">
                                        AI Match Score
                                    </span>
                                    <span className="text-lg font-bold text-green-700 dark:text-green-400">
                                        {Math.round(match.score * 100)}%
                                    </span>
                                </div>
                                <div className="mt-2 h-2 bg-green-200 dark:bg-green-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 rounded-full transition-all"
                                        style={{ width: `${match.score * 100}%` }}
                                    />
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                                {match.expert.hourly_rate && (
                                    <span className="flex items-center gap-1">
                                        <DollarSign className="w-4 h-4" />
                                        ${match.expert.hourly_rate}/hr
                                    </span>
                                )}
                                {match.expert.availability && (
                                    <span className="flex items-center gap-1 text-green-600">
                                        <CheckCircle className="w-4 h-4" />
                                        Available
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => handleExplainMatch(match.expert.id)}
                                >
                                    <Sparkles className="w-4 h-4 mr-1" /> Why?
                                </Button>
                                <Link to={`/experts/${match.expert.id}`} className="flex-1">
                                    <Button size="sm" className="w-full">
                                        View Profile
                                    </Button>
                                </Link>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : experts.length === 0 ? (
                <EmptyState
                    icon={<Search className="w-16 h-16" />}
                    title="No experts found"
                    description="Try adjusting your filters or using AI search to find the perfect match."
                    action={
                        <Button onClick={clearSearch} variant="outline">
                            Reset Filters
                        </Button>
                    }
                />
            ) : (
                // Regular Expert Grid
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {experts.map((expert) => (
                        <Card key={expert._id} className="p-6 card-hover">
                            <div className="flex items-start gap-4">
                                <Avatar name={expert.name} src={expert.profile_image} size="lg" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">{expert.name}</h3>
                                        {expert.verification_status === 'approved' && (
                                            <CheckCircle className="w-4 h-4 text-blue-500" />
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 truncate">{expert.bio || 'No bio'}</p>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-1">
                                {expert.skills?.slice(0, 4).map((skill: string) => (
                                    <Badge key={skill} size="sm">
                                        {skill}
                                    </Badge>
                                ))}
                                {(expert.skills?.length || 0) > 4 && (
                                    <Badge size="sm" variant="default">
                                        +{(expert.skills?.length || 0) - 4} more
                                    </Badge>
                                )}
                            </div>

                            <div className="mt-4 flex items-center justify-between text-sm">
                                <div className="flex items-center gap-4 text-gray-500">
                                    {expert.hourly_rate && (
                                        <span className="flex items-center gap-1">
                                            <DollarSign className="w-4 h-4" />
                                            ${expert.hourly_rate}/hr
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                        <Star className="w-4 h-4 text-yellow-500" />
                                        4.8
                                    </span>
                                </div>
                                <Badge variant={expert.availability ? 'success' : 'default'} size="sm">
                                    {expert.availability ? 'Available' : 'Busy'}
                                </Badge>
                            </div>

                            <Link to={`/experts/${expert._id}`} className="mt-4 block">
                                <Button variant="outline" className="w-full">
                                    View Profile
                                </Button>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}

            {/* Explanation Modal */}
            {selectedExplanation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <Card className="w-full max-w-lg p-6 animate-fadeIn">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-[var(--coral-orange)]" />
                                AI Match Explanation
                            </h3>
                            <button
                                onClick={() => setSelectedExplanation(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <Avatar name={selectedExplanation.expert_name} size="lg" />
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                        {selectedExplanation.expert_name}
                                    </h4>
                                    <Badge
                                        variant={
                                            selectedExplanation.confidence === 'high'
                                                ? 'success'
                                                : selectedExplanation.confidence === 'medium'
                                                    ? 'warning'
                                                    : 'danger'
                                        }
                                    >
                                        {selectedExplanation.confidence} confidence
                                    </Badge>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Match Score</span>
                                    <span className="font-bold text-[var(--teal-blue)]">
                                        {Math.round(selectedExplanation.score * 100)}%
                                    </span>
                                </div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[var(--teal-blue)] rounded-full"
                                        style={{ width: `${selectedExplanation.score * 100}%` }}
                                    />
                                </div>
                            </div>

                            <div>
                                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Matching Skills ({selectedExplanation.matching_skills.length}/{selectedExplanation.total_skills})
                                </h5>
                                <div className="flex flex-wrap gap-1">
                                    {selectedExplanation.matching_skills.map((skill: string) => (
                                        <Badge key={skill} variant="success" size="sm">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Reasons
                                </h5>
                                <ul className="space-y-1">
                                    {selectedExplanation.reasons.map((reason: string, idx: number) => (
                                        <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-500" />
                                            {reason}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="p-3 bg-[var(--teal-blue)]/10 rounded-lg">
                                <p className="text-sm font-medium text-[var(--teal-blue)]">
                                    💡 {selectedExplanation.recommendation}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <Button variant="outline" className="flex-1" onClick={() => setSelectedExplanation(null)}>
                                Close
                            </Button>
                            <Link to={`/experts/${selectedExplanation.expert_id}`} className="flex-1">
                                <Button className="w-full">View Profile</Button>
                            </Link>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default ExpertSearch;
