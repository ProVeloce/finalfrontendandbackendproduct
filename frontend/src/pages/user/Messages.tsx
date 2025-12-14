import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    Send,
    MoreVertical,
    Phone,
    Video,
    Paperclip,
    Smile,
    Check,
    CheckCheck,
} from 'lucide-react';
import { Card, Avatar, Spinner } from '../../components/common';
import { useAuthStore } from '../../store';
import { chatsApi } from '../../api';
import type { Chat, Message } from '../../types';

export const UserMessages: React.FC = () => {
    const { user } = useAuthStore();
    const [chats, setChats] = useState<Chat[]>([]);
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchChats();
    }, []);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat._id);
        }
    }, [selectedChat]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchChats = async () => {
        setIsLoading(true);
        try {
            const response = await chatsApi.getAll();
            setChats(response.chats);
            if (response.chats.length > 0) {
                setSelectedChat(response.chats[0]);
            }
        } catch (error) {
            console.error('Failed to fetch chats:', error);
            // Set mock data for demonstration
            setChats([]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMessages = async (chatId: string) => {
        try {
            const response = await chatsApi.getMessages(chatId);
            setMessages(response.messages);
        } catch (error) {
            console.error('Failed to fetch messages:', error);
            setMessages([]);
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedChat) return;

        setIsSending(true);
        try {
            await chatsApi.sendMessage(selectedChat._id, newMessage);
            setNewMessage('');
            fetchMessages(selectedChat._id);
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-12rem)] flex gap-4 animate-fadeIn">
            {/* Chat List */}
            <Card className="w-80 flex flex-col">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Messages
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {chats.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                            <p>No conversations yet</p>
                            <p className="text-sm mt-1">
                                Start a chat with an expert
                            </p>
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <button
                                key={chat._id}
                                onClick={() => setSelectedChat(chat)}
                                className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700 ${selectedChat?._id === chat._id
                                        ? 'bg-gray-50 dark:bg-gray-700/50'
                                        : ''
                                    }`}
                            >
                                <Avatar name={chat.title || 'Chat'} size="md" />
                                <div className="flex-1 min-w-0 text-left">
                                    <h3 className="font-medium text-gray-900 dark:text-white truncate">
                                        {chat.title || 'Conversation'}
                                    </h3>
                                    <p className="text-sm text-gray-500 truncate">
                                        Click to view messages
                                    </p>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </Card>

            {/* Chat Window */}
            <Card className="flex-1 flex flex-col">
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar name={selectedChat.title || 'Chat'} size="md" />
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">
                                        {selectedChat.title || 'Conversation'}
                                    </h3>
                                    <p className="text-sm text-green-500">Online</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    <Phone className="w-5 h-5 text-gray-500" />
                                </button>
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    <Video className="w-5 h-5 text-gray-500" />
                                </button>
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    <MoreVertical className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    <p>No messages yet. Start the conversation!</p>
                                </div>
                            ) : (
                                messages.map((message) => {
                                    const isOwn = message.sender_id === user?._id;
                                    return (
                                        <div
                                            key={message._id}
                                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[70%] px-4 py-2 rounded-2xl ${isOwn
                                                        ? 'bg-[var(--coral-orange)] text-white'
                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                                                    }`}
                                            >
                                                <p>{message.content}</p>
                                                <div
                                                    className={`flex items-center justify-end gap-1 mt-1 text-xs ${isOwn ? 'text-white/70' : 'text-gray-500'
                                                        }`}
                                                >
                                                    <span>{formatTime(message.created_at)}</span>
                                                    {isOwn && (
                                                        message.is_read ? (
                                                            <CheckCheck className="w-3 h-3" />
                                                        ) : (
                                                            <Check className="w-3 h-3" />
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    <Paperclip className="w-5 h-5 text-gray-500" />
                                </button>
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--coral-orange)] focus:border-transparent"
                                />
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                    <Smile className="w-5 h-5 text-gray-500" />
                                </button>
                                <button
                                    onClick={handleSendMessage}
                                    disabled={!newMessage.trim() || isSending}
                                    className="p-3 bg-[var(--coral-orange)] text-white rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                            <p className="text-lg font-medium">Select a conversation</p>
                            <p className="text-sm mt-1">
                                Choose a chat from the list to start messaging
                            </p>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default UserMessages;
