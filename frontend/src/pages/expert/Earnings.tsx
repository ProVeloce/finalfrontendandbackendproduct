import React, { useState, useEffect } from 'react';
import {
    DollarSign,
    TrendingUp,
    Calendar,
    Download,
    CreditCard,
    Clock,
    CheckCircle,
    ArrowUpRight,
    ArrowDownRight,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton } from '../../components/common';
import { useAuthStore } from '../../store';

interface Transaction {
    id: string;
    type: 'earning' | 'withdrawal' | 'pending';
    amount: number;
    description: string;
    date: string;
    status: 'completed' | 'pending' | 'processing';
}

export const ExpertEarnings: React.FC = () => {
    const { user } = useAuthStore();
    const [isLoading, setIsLoading] = useState(true);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [stats, setStats] = useState({
        totalEarnings: 0,
        pendingPayouts: 0,
        availableBalance: 0,
        thisMonthEarnings: 0,
    });

    useEffect(() => {
        // Simulate loading data
        setTimeout(() => {
            setStats({
                totalEarnings: 2450,
                pendingPayouts: 350,
                availableBalance: 1850,
                thisMonthEarnings: 650,
            });
            setTransactions([
                {
                    id: '1',
                    type: 'earning',
                    amount: 150,
                    description: 'Task: Website Design',
                    date: '2024-12-14',
                    status: 'completed',
                },
                {
                    id: '2',
                    type: 'earning',
                    amount: 200,
                    description: 'Task: Logo Design',
                    date: '2024-12-12',
                    status: 'completed',
                },
                {
                    id: '3',
                    type: 'withdrawal',
                    amount: 500,
                    description: 'Bank Transfer',
                    date: '2024-12-10',
                    status: 'completed',
                },
                {
                    id: '4',
                    type: 'pending',
                    amount: 350,
                    description: 'Task: Mobile App UI',
                    date: '2024-12-13',
                    status: 'pending',
                },
            ]);
            setIsLoading(false);
        }, 1000);
    }, []);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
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
                        Earnings
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Track your income and manage payouts
                    </p>
                </div>
                <Button leftIcon={<Download className="w-4 h-4" />} variant="outline">
                    Export Report
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Earnings
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.totalEarnings.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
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
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Available Balance
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.availableBalance.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <Button size="sm" className="w-full">
                            Withdraw
                        </Button>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Pending Payouts
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.pendingPayouts.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                            <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                        <span>Awaiting task completion</span>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                This Month
                            </p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ${stats.thisMonthEarnings.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-green-600 dark:text-green-400">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        <span>On track</span>
                    </div>
                </Card>
            </div>

            {/* Transaction History */}
            <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Recent Transactions
                    </h2>
                    <Button variant="ghost" size="sm">
                        View All
                    </Button>
                </div>

                <div className="space-y-4">
                    {transactions.map((transaction) => (
                        <div
                            key={transaction.id}
                            className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0"
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center ${transaction.type === 'earning'
                                            ? 'bg-green-100 dark:bg-green-900/30'
                                            : transaction.type === 'withdrawal'
                                                ? 'bg-red-100 dark:bg-red-900/30'
                                                : 'bg-yellow-100 dark:bg-yellow-900/30'
                                        }`}
                                >
                                    {transaction.type === 'earning' ? (
                                        <ArrowDownRight className="w-5 h-5 text-green-600 dark:text-green-400" />
                                    ) : transaction.type === 'withdrawal' ? (
                                        <ArrowUpRight className="w-5 h-5 text-red-600 dark:text-red-400" />
                                    ) : (
                                        <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                        {transaction.description}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        {new Date(transaction.date).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                        })}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p
                                    className={`font-semibold ${transaction.type === 'earning'
                                            ? 'text-green-600 dark:text-green-400'
                                            : transaction.type === 'withdrawal'
                                                ? 'text-red-600 dark:text-red-400'
                                                : 'text-yellow-600 dark:text-yellow-400'
                                        }`}
                                >
                                    {transaction.type === 'earning' ? '+' : transaction.type === 'withdrawal' ? '-' : ''}
                                    ${transaction.amount}
                                </p>
                                <Badge
                                    variant={
                                        transaction.status === 'completed'
                                            ? 'success'
                                            : transaction.status === 'pending'
                                                ? 'warning'
                                                : 'info'
                                    }
                                    size="sm"
                                >
                                    {transaction.status}
                                </Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Payment Methods */}
            <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Payment Methods
                </h2>
                <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-gray-500" />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                                Bank Account
                            </p>
                            <p className="text-sm text-gray-500">****4242</p>
                        </div>
                    </div>
                    <Badge variant="success" size="sm">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Primary
                    </Badge>
                </div>

                <Button variant="outline" className="mt-4" size="sm">
                    Add Payment Method
                </Button>
            </Card>
        </div>
    );
};

export default ExpertEarnings;
