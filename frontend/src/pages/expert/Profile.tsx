import React, { useState, useEffect } from 'react';
import {
    User,
    Mail,
    Calendar,
    Camera,
    Save,
    Shield,
    CheckCircle,
    Star,
    Briefcase,
    Clock,
    Plus,
    X,
} from 'lucide-react';
import { Card, Button, Badge, Avatar } from '../../components/common';
import { useAuthStore } from '../../store';
import { expertsApi } from '../../api';

export const ExpertProfile: React.FC = () => {
    const { user, setUser } = useAuthStore();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [profile, setProfile] = useState<any>(null);
    const [newSkill, setNewSkill] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        bio: '',
        hourly_rate: 0,
        skills: [] as string[],
        experience: '',
        available_hours: '',
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await expertsApi.getMe();
            setProfile(response.expert);
            setFormData({
                name: response.expert.name || '',
                bio: response.expert.bio || '',
                hourly_rate: response.expert.hourly_rate || 0,
                skills: response.expert.skills || [],
                experience: response.expert.experience || '',
                available_hours: response.expert.available_hours || '',
            });
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await expertsApi.updateProfile(formData);
            setSuccessMessage('Profile updated successfully!');
            setIsEditing(false);
            fetchProfile();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Failed to update profile:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const addSkill = () => {
        if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
            setFormData({
                ...formData,
                skills: [...formData.skills, newSkill.trim()],
            });
            setNewSkill('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        setFormData({
            ...formData,
            skills: formData.skills.filter((skill) => skill !== skillToRemove),
        });
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Expert Profile
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                    Manage your expert profile and showcase your skills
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
                                name={profile?.name || 'Expert'}
                                src={profile?.profile_image}
                                size="xl"
                                className="w-32 h-32 text-3xl"
                            />
                            <button className="absolute bottom-0 right-0 p-2 bg-[var(--coral-orange)] rounded-full text-white hover:opacity-90 transition-opacity">
                                <Camera className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="mt-4 text-center">
                            <Badge
                                variant={
                                    profile?.verification_status === 'approved'
                                        ? 'success'
                                        : profile?.verification_status === 'pending'
                                            ? 'warning'
                                            : 'default'
                                }
                            >
                                <Shield className="w-3 h-3 inline mr-1" />
                                {profile?.verification_status || 'Pending'}
                            </Badge>
                        </div>
                    </div>

                    {/* Profile Info */}
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Professional Information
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
                                            fetchProfile();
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
                                        {profile?.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Mail className="w-4 h-4 inline mr-2" />
                                    Email Address
                                </label>
                                <p className="text-gray-900 dark:text-white font-medium">
                                    {profile?.email}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Star className="w-4 h-4 inline mr-2" />
                                    Hourly Rate
                                </label>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        value={formData.hourly_rate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                hourly_rate: parseFloat(e.target.value),
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                                    />
                                ) : (
                                    <p className="text-gray-900 dark:text-white font-medium">
                                        ${profile?.hourly_rate || 0}/hr
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Member Since
                                </label>
                                <p className="text-gray-900 dark:text-white font-medium">
                                    {profile?.created_at
                                        ? new Date(profile.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                        })
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                                <Briefcase className="w-4 h-4 inline mr-2" />
                                Bio
                            </label>
                            {isEditing ? (
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) =>
                                        setFormData({ ...formData, bio: e.target.value })
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                                    placeholder="Tell clients about yourself..."
                                />
                            ) : (
                                <p className="text-gray-900 dark:text-white">
                                    {profile?.bio || 'No bio added yet'}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </Card>

            {/* Skills */}
            <Card className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Skills & Expertise
                </h2>
                <div className="flex flex-wrap gap-2 mb-4">
                    {formData.skills.map((skill) => (
                        <Badge key={skill} className="px-3 py-1">
                            {skill}
                            {isEditing && (
                                <button
                                    onClick={() => removeSkill(skill)}
                                    className="ml-2 hover:text-red-500"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                        </Badge>
                    ))}
                    {formData.skills.length === 0 && (
                        <p className="text-gray-500">No skills added yet</p>
                    )}
                </div>
                {isEditing && (
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                            placeholder="Add a skill..."
                            className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                        />
                        <Button onClick={addSkill} leftIcon={<Plus className="w-4 h-4" />}>
                            Add
                        </Button>
                    </div>
                )}
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-3">
                        <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">0</p>
                    <p className="text-sm text-gray-500">Completed Tasks</p>
                </Card>

                <Card className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center mb-3">
                        <Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">0.0</p>
                    <p className="text-sm text-gray-500">Average Rating</p>
                </Card>

                <Card className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-3">
                        <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">0</p>
                    <p className="text-sm text-gray-500">Hours Worked</p>
                </Card>
            </div>
        </div>
    );
};

export default ExpertProfile;
