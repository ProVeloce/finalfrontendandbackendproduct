import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Zap, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { setTokens } from '../../api/client';
import { usersApi } from '../../api/auth';
import { useAuthStore } from '../../store';

export const GoogleCallback: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { setUser } = useAuthStore();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const handleCallback = async () => {
            const accessToken = searchParams.get('access_token');
            const refreshToken = searchParams.get('refresh_token');
            const userType = searchParams.get('user_type') || 'user';
            const error = searchParams.get('error');

            if (error) {
                setStatus('error');
                setErrorMessage(decodeURIComponent(error));
                return;
            }

            if (accessToken && refreshToken) {
                try {
                    // Store tokens
                    setTokens(accessToken, refreshToken);

                    // Fetch user profile
                    const userResponse = await usersApi.getMe();
                    setUser(userResponse.user);

                    setStatus('success');

                    // Redirect based on user type
                    setTimeout(() => {
                        if (userType === 'expert') {
                            navigate('/expert');
                        } else if (userResponse.user.role === 'admin') {
                            navigate('/admin');
                        } else {
                            navigate('/dashboard');
                        }
                    }, 1500);
                } catch (err) {
                    setStatus('error');
                    setErrorMessage('Failed to fetch user profile');
                }
            } else {
                setStatus('error');
                setErrorMessage('No tokens received from authentication');
            }
        };

        handleCallback();
    }, [searchParams, navigate, setUser]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="text-center p-8 max-w-md">
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
                        <Zap className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">ProVeloce</span>
                </div>

                {status === 'loading' && (
                    <div className="animate-fadeIn">
                        <Loader2 className="w-16 h-16 mx-auto mb-4 text-[var(--coral-orange)] animate-spin" />
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Completing Sign In...
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">
                            Please wait while we verify your credentials
                        </p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="animate-fadeIn">
                        <div className="w-16 h-16 mx-auto mb-4 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Successfully Signed In!
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">
                            Redirecting you to the dashboard...
                        </p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="animate-fadeIn">
                        <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                            <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Authentication Failed
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                            {errorMessage || 'An error occurred during sign in'}
                        </p>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-6 py-2 bg-[var(--coral-orange)] text-white rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Back to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GoogleCallback;
