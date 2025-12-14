import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Zap, User as UserIcon, Briefcase, X, Plus } from 'lucide-react';
import { Button, Input, Card, Badge } from '../../components/common';
import { authApi } from '../../api';
import { useAuthStore } from '../../store';

type RegisterRole = 'user' | 'expert';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { setUser } = useAuthStore();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState<RegisterRole>('user');
    const [skills, setSkills] = useState<string[]>([]);
    const [skillInput, setSkillInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const addSkill = () => {
        const skill = skillInput.trim();
        if (skill && !skills.includes(skill) && skills.length < 10) {
            setSkills([...skills, skill]);
            setSkillInput('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        setSkills(skills.filter((s) => s !== skillToRemove));
    };

    const handleSkillKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSkill();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        if (selectedRole === 'expert' && skills.length === 0) {
            setError('Please add at least one skill');
            return;
        }

        setIsLoading(true);

        try {
            const data = {
                email,
                name,
                password,
                ...(selectedRole === 'expert' && { skills }),
            };

            const response =
                selectedRole === 'expert'
                    ? await authApi.expertSignup(data)
                    : await authApi.userSignup(data);

            setUser(response.user);

            // Navigate based on role
            if (selectedRole === 'expert') {
                navigate('/expert');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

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
                        Join the Future of Work
                    </h1>
                    <p className="text-lg opacity-90 mb-8">
                        {selectedRole === 'expert'
                            ? 'Share your expertise and earn from anywhere. Join thousands of verified experts.'
                            : 'Access a global pool of verified experts. Get tasks done efficiently.'}
                    </p>

                    <div className="bg-white/10 rounded-xl p-6">
                        <h3 className="font-semibold mb-4">
                            {selectedRole === 'expert' ? 'Expert Benefits' : 'Company Benefits'}
                        </h3>
                        <ul className="space-y-3">
                            {selectedRole === 'expert' ? (
                                <>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Flexible hours, work from anywhere
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Set your own rates
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        AI-powered job matching
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Fast, secure payments
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Access to verified experts
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        AI-powered expert matching
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Quality guaranteed
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Pay only for results
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Right: Register Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
                <Card className="w-full max-w-md p-8">
                    <div className="text-center mb-6">
                        <div className="lg:hidden flex items-center justify-center gap-2 mb-4">
                            <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">ProVeloce</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create an account</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Get started in minutes</p>
                    </div>

                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <button
                            type="button"
                            onClick={() => setSelectedRole('user')}
                            className={`
                p-4 rounded-lg border-2 transition-all duration-200 text-left
                ${selectedRole === 'user'
                                    ? 'border-[var(--coral-orange)] bg-[var(--coral-orange)]/5'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                }
              `}
                        >
                            <UserIcon
                                className={`w-6 h-6 mb-2 ${selectedRole === 'user' ? 'text-[var(--coral-orange)]' : 'text-gray-500'
                                    }`}
                            />
                            <p
                                className={`font-medium ${selectedRole === 'user'
                                        ? 'text-[var(--coral-orange)]'
                                        : 'text-gray-700 dark:text-gray-300'
                                    }`}
                            >
                                I'm a Company
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Hire experts for tasks</p>
                        </button>

                        <button
                            type="button"
                            onClick={() => setSelectedRole('expert')}
                            className={`
                p-4 rounded-lg border-2 transition-all duration-200 text-left
                ${selectedRole === 'expert'
                                    ? 'border-[var(--teal-blue)] bg-[var(--teal-blue)]/5'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                }
              `}
                        >
                            <Briefcase
                                className={`w-6 h-6 mb-2 ${selectedRole === 'expert' ? 'text-[var(--teal-blue)]' : 'text-gray-500'
                                    }`}
                            />
                            <p
                                className={`font-medium ${selectedRole === 'expert'
                                        ? 'text-[var(--teal-blue)]'
                                        : 'text-gray-700 dark:text-gray-300'
                                    }`}
                            >
                                I'm an Expert
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Offer my expertise</p>
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            type="text"
                            label="Full Name"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            leftIcon={<UserIcon className="w-5 h-5" />}
                            required
                            autoComplete="name"
                        />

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
                            placeholder="Min. 8 characters"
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
                            autoComplete="new-password"
                        />

                        <Input
                            type={showPassword ? 'text' : 'password'}
                            label="Confirm Password"
                            placeholder="Repeat your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            leftIcon={<Lock className="w-5 h-5" />}
                            required
                            autoComplete="new-password"
                        />

                        {/* Skills input for experts */}
                        {selectedRole === 'expert' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Skills *
                                </label>
                                <div className="flex gap-2 mb-2">
                                    <Input
                                        type="text"
                                        placeholder="e.g. Python, React, ML"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyDown={handleSkillKeyDown}
                                    />
                                    <Button type="button" variant="outline" onClick={addSkill}>
                                        <Plus className="w-5 h-5" />
                                    </Button>
                                </div>
                                {skills.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {skills.map((skill) => (
                                            <Badge key={skill} variant="info">
                                                {skill}
                                                <button
                                                    type="button"
                                                    onClick={() => removeSkill(skill)}
                                                    className="ml-1 hover:text-red-500"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                                <p className="text-xs text-gray-500 mt-1">Add up to 10 skills</p>
                            </div>
                        )}

                        <div className="flex items-start gap-2">
                            <input type="checkbox" required className="mt-1 rounded border-gray-300" />
                            <label className="text-sm text-gray-600 dark:text-gray-400">
                                I agree to the{' '}
                                <Link to="/terms" className="text-[var(--coral-orange)] hover:underline">
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy" className="text-[var(--coral-orange)] hover:underline">
                                    Privacy Policy
                                </Link>
                            </label>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            isLoading={isLoading}
                            variant={selectedRole === 'expert' ? 'secondary' : 'primary'}
                        >
                            Create Account
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-gray-600 dark:text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-[var(--coral-orange)] font-medium hover:underline">
                            Sign in
                        </Link>
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default RegisterPage;
