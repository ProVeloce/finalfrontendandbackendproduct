import React, { useState } from 'react';
import {
    User,
    Mail,
    Calendar,
    Camera,
    Save,
    Shield,
    CheckCircle,
} from 'lucide-react';
import { Card, Button, Avatar } from '../../components/common';
import { useAuthStore } from '../../store';
import { usersApi } from '../../api';

export const UserProfile: React.FC = () => {
    const { user, setUser } = useAuthStore();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });
    const [successMessage, setSuccessMessage] = useState('');

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await usersApi.updateProfile({ name: formData.name });
            setUser({ ...user!, name: response.user.name });
            setSuccessMessage('Profile updated successfully!');
            setIsEditing(false);
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Failed to update profile:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    My Profile
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                    Manage your account settings and preferences
                </p>
            </div>

            {successMessage && (
                <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-600 dark:text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    {successMessage}
                </div>
            )}

            {/* Profile Card */}
            <Card className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                    {/* Avatar Section */}
                    <div className="flex flex-col items-center">
                        <div className="relative">
                            <Avatar
                                name={user?.name || 'User'}
                                src={user?.profile_image}
                                size="xl"
                                className="w-32 h-32 text-3xl"
                            />
                            <button className="absolute bottom-0 right-0 p-2 bg-[var(--coral-orange)] rounded-full text-white hover:opacity-90 transition-opacity">
                                <Camera className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="mt-4 text-sm text-gray-500">
                            Click to upload photo
                        </p>
                    </div>

                    {/* Profile Info */}
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Personal Information
                            </h2>
                            {!isEditing ? (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit Profile
                                </Button>
                            ) : (
                                <div className="flex gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setIsEditing(false);
                                            setFormData({
                                                name: user?.name || '',
                                                email: user?.email || '',
                                            });
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={handleSave}
                                        isLoading={isSaving}
                                        leftIcon={<Save className="w-4 h-4" />}
                                    >
                                        Save
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Full Name
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                                    />
                                ) : (
                                    <p className="text-gray-900 dark:text-white font-medium">
                                        {user?.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Mail className="w-4 h-4 inline mr-2" />
                                    Email Address
                                </label>
                                <p className="text-gray-900 dark:text-white font-medium">
                                    {user?.email}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Shield className="w-4 h-4 inline mr-2" />
                                    Account Status
                                </label>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Active
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Member Since
                                </label>
                                <p className="text-gray-900 dark:text-white font-medium">
                                    {user?.created_at
                                        ? new Date(user.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Account Actions */}
            <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Account Security
                </h2>
                <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                                Password
                            </p>
                            <p className="text-sm text-gray-500">
                                Last changed 30 days ago
                            </p>
                        </div>
                        <Button variant="outline" size="sm">
                            Change Password
                        </Button>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                                Two-Factor Authentication
                            </p>
                            <p className="text-sm text-gray-500">
                                Add an extra layer of security
                            </p>
                        </div>
                        <Button variant="outline" size="sm">
                            Enable
                        </Button>
                    </div>

                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="font-medium text-red-600 dark:text-red-400">
                                Delete Account
                            </p>
                            <p className="text-sm text-gray-500">
                                Permanently delete your account and all data
                            </p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                            Delete
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default UserProfile;
