import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Zap, User, Briefcase, Shield } from 'lucide-react';
import { Button, Input, Card } from '../../components/common';
import { authApi } from '../../api';
import { useAuthStore } from '../../store';
import type { UserRole } from '../../types';

type LoginRole = 'user' | 'expert' | 'admin';

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { setUser } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState<LoginRole>('user');
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [googleEnabled, setGoogleEnabled] = useState(false);
    const [error, setError] = useState('');

    // Check for error from Google OAuth callback
    useEffect(() => {
        const errorParam = searchParams.get('error');
        if (errorParam) {
            setError(decodeURIComponent(errorParam));
        }

        // Check Google OAuth status
        checkGoogleAuthStatus();
    }, [searchParams]);

    const checkGoogleAuthStatus = async () => {
        try {
            const response = await authApi.getGoogleAuthStatus();
            setGoogleEnabled(response.google_oauth_enabled);
        } catch (err) {
            console.log('Google OAuth not available');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            let response;
            switch (selectedRole) {
                case 'expert':
                    response = await authApi.expertLogin({ email, password });
                    break;
                case 'admin':
                    response = await authApi.adminLogin({ email, password });
                    break;
                default:
                    response = await authApi.userLogin({ email, password });
            }

            setUser(response.user);

            // Navigate based on role
            const role = response.user.role as UserRole;
            if (role === 'admin') {
                navigate('/admin');
            } else if (role === 'expert') {
                navigate('/expert');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);
        setError('');

        try {
            const userType = selectedRole === 'expert' ? 'expert' : 'user';
            const response = await authApi.getGoogleAuthUrl(userType);

            // Redirect to Google OAuth
            window.location.href = response.auth_url;
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to start Google login');
            setIsGoogleLoading(false);
        }
    };

    const roleOptions = [
        { value: 'user', label: 'Company', icon: User, description: 'Hire experts for tasks' },
        { value: 'expert', label: 'Expert', icon: Briefcase, description: 'Offer your expertise' },
        { value: 'admin', label: 'Admin', icon: Shield, description: 'Platform management' },
    ];

    return (
        <div className="min-h-screen flex">
            {/* Left: Branding */}
            <div className="hidden lg:flex lg:w-1/2 gradient-primary items-center justify-center p-12">
                <div className="max-w-md text-white">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Zap className="w-7 h-7" />
                        </div>
                        <span className="text-3xl font-bold">ProVeloce</span>
                    </div>
                    <h1 className="text-4xl font-bold mb-4 leading-tight">
                        AI-Powered Skill-as-a-Service Platform
                    </h1>
                    <p className="text-lg opacity-90 mb-8">
                        Connect with verified experts. Execute micro-tasks. Scale your business.
                    </p>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                <Zap className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-semibold">AI-Powered Matching</p>
                                <p className="text-sm opacity-80">Find the perfect expert instantly</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                <Shield className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-semibold">Verified Experts</p>
                                <p className="text-sm opacity-80">Quality guaranteed professionals</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900">
                <Card className="w-full max-w-md p-8">
                    <div className="text-center mb-8">
                        <div className="lg:hidden flex items-center justify-center gap-2 mb-4">
                            <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">ProVeloce</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Sign in to your account</p>
                    </div>

                    {/* Role Selection */}
                    <div className="grid grid-cols-3 gap-2 mb-6">
                        {roleOptions.map((role) => {
                            const Icon = role.icon;
                            return (
                                <button
                                    key={role.value}
                                    type="button"
                                    onClick={() => setSelectedRole(role.value as LoginRole)}
                                    className={`
                    p-3 rounded-lg border-2 transition-all duration-200 text-center
                    ${selectedRole === role.value
                                            ? 'border-[var(--coral-orange)] bg-[var(--coral-orange)]/5'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                        }
                  `}
                                >
                                    <Icon
                                        className={`w-5 h-5 mx-auto mb-1 ${selectedRole === role.value ? 'text-[var(--coral-orange)]' : 'text-gray-500'
                                            }`}
                                    />
                                    <span
                                        className={`text-sm font-medium ${selectedRole === role.value
                                            ? 'text-[var(--coral-orange)]'
                                            : 'text-gray-700 dark:text-gray-300'
                                            }`}
                                    >
                                        {role.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Google Sign In Button */}
                    {googleEnabled && selectedRole !== 'admin' && (
                        <>
                            <button
                                onClick={handleGoogleLogin}
                                disabled={isGoogleLoading}
                                className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGoogleLoading ? (
                                    <div className="w-5 h-5 border-2 border-gray-300 border-t-[var(--coral-orange)] rounded-full animate-spin" />
                                ) : (
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path
                                            fill="#4285F4"
                                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        />
                                        <path
                                            fill="#EA4335"
                                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        />
                                    </svg>
                                )}
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                    {isGoogleLoading ? 'Connecting...' : 'Continue with Google'}
                                </span>
                            </button>

                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">or</span>
                                </div>
                            </div>
                        </>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            type="email"
                            label="Email"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            leftIcon={<Mail className="w-5 h-5" />}
                            required
                            autoComplete="email"
                        />

                        <Input
                            type={showPassword ? 'text' : 'password'}
                            label="Password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            leftIcon={<Lock className="w-5 h-5" />}
                            rightIcon={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="focus:outline-none"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            }
                            required
                            autoComplete="current-password"
                        />

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <input type="checkbox" className="rounded border-gray-300" />
                                Remember me
                            </label>
                            <Link to="/forgot-password" className="text-sm text-[var(--coral-orange)] hover:underline">
                                Forgot password?
                            </Link>
                        </div>

                        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                            Sign In
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-gray-600 dark:text-gray-400">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-[var(--coral-orange)] font-medium hover:underline">
                            Sign up
                        </Link>
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
