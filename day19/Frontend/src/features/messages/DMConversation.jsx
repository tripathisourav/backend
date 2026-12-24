import { useState, useEffect, useRef, useCallback } from 'react';
import { useContext, useNavigate } from 'react-router';
import { useToast } from '../common/toastContext';
import { useNotifications } from '../notifications/NotificationContext';
import io from 'socket.io-client';
import { v4 as uuidv4 } from 'uuid';

interface Message {
    _id: string;
    sender: {
        _id: string;
        username: string;
        profileImage: string;
    };
    recipient: {
        _id: string;
        username: string;
        profileImage: string;
    };
    content: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video' | 'none';
    isRead: boolean;
    isDeleted: boolean;
    createdAt: string;
}

interface DMConversationProps {
    recipientId: string;
    recipientUsername: string;
}

const DMConversation: React.FC<DMConversationProps> = ({ recipientId, recipientUsername }) => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { markNotificationRead, unreadCount } = useNotifications();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [scrollHeight, setScrollHeight] = useState(0);
    const messageInputRef = useRef<HTMLTextAreaElement>(null);
    const socketRef = useRef<any>(null);
    const recipientUserId = recipientId;

    // Establish socket connection
    useEffect(() => {
        const userId = localStorage.getItem('userId');
        const token = localStorage.getItem('token');

        if (!userId || !token) return;

        socketRef.current = io('http://localhost:3000', {
            auth: { token },
            withCredentials: true,
        });

        // Listen for new messages from the recipient
        socketRef.current.on('newMessage', (message: Message) => {
            // Only add if this message is for this conversation
            if (message.recipient._id === recipientUserId || message.sender._id === recipientUserId) {
                setMessages(prev => {
                    // Avoid duplicates
                    if (prev.length > 0 && prev[prev.length - 1]._id === message._id) return prev;
                    return [...prev, message].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
                });
                setScrollHeight(prev => prev + 1);
            }
        });

        // Listen for typing indicator
        socketRef.current.on('typing', (data: { userId: string; isTyping: boolean }) => {
            // In a full UI, we'd show a typing indicator
            console.log(`${data.userId} is ${data.isTyping ? '' : 'no longer'} typing`);
        });

        // Listen for seen status
        socketRef.current.on('messageSeen', (messageId: string) => {
            setMessages(prev =>
                prev.map(m => (m._id === messageId ? { ...m, isRead: true } : m))
            );
        });

        // Listen for unsend event
        socketRef.current.on('messageUnsended', (messageId: string) => {
            setMessages(prev => prev.filter(m => m._id !== messageId));
            setScrollHeight(prev => Math.max(0, prev - 1));
        });

        return () => {
            socketRef.current.disconnect();
        };
    }, [recipientId, recipientUsername]);

    // Send message
    const sendMessage = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();

        if (!inputValue.trim()) return;

        const userId = localStorage.getItem('userId');
        const token = localStorage.getItem('token');

        if (!userId || !token) return;

        const mediaUrl = inputValue.startsWith('data:') ? inputValue : undefined;
        const mediaType = mediaUrl && mediaUrl.includes('image') ? 'image' :
                          mediaUrl && mediaUrl.includes('video') ? 'video' : 'none';

        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    recipientId,
                    content: inputValue,
                    mediaUrl,
                    mediaType,
                }),
            });

            if (!response.ok) throw new Error('Failed to send message');

            const data = await response.json();

            // Emit via socket for real-time update
            if (socketRef.current) {
                socketRef.current.emit('sendMessage', {
                    recipientId,
                    content: inputValue,
                    mediaUrl,
                    mediaType,
                    senderId: userId,
                });
            }

            setMessages(prev => [...prev, data.message].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
            setInputValue('');
            setScrollHeight(prev => prev + 1);
        } catch (error) {
            toast.error('Failed to send message');
            console.error('Error sending message:', error);
        }
    }, [recipientId, toast]);

    // Typing indicator
    const handleTyping = useCallback((e: React.KeyboardEvent) => {
        if (!socketRef.current) return;

        const isTyping = !e.key || e.key === ' ';
        setIsTyping(isTyping);

        // Debounce typing indicator
        const timeoutId = setTimeout(() => {
            socketRef.current.emit('stopTyping', { recipientId });
        }, 2000);

        socketRef.current.emit('typing', { recipientId, isTyping });

        return () => clearTimeout(timeoutId);
    }, [recipientId]);

    useEffect(() => {
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);

    // Load messages on mount
    useEffect(() => {
        const loadMessages = async () => {
            const response = await fetch(`/api/messages/${recipientId}`, {
                credentials: 'include',
            });

            if (!response.ok) return;

            const data = await response.json();
            setMessages(data.messages || []);
            setScrollHeight(data.messages ? data.messages.length : 0);
        };

        loadMessages();
    }, [recipientId]);

    // Auto-scroll to bottom
    useEffect(() => {
        const container = document.querySelector('.dm-messages-container');
        if (container) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [scrollHeight]);

    const handleUnsend = async (messageId: string) => {
        if (!confirm('Are you sure you want to unsend this message?')) return;

        try {
            await fetch(`/api/messages/${messageId}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            // Emit unsend via socket for real-time update
            if (socketRef.current) {
                socketRef.current.emit('messageUnsended', messageId);
            }

            setMessages(prev => prev.filter(m => m._id !== messageId));
            setScrollHeight(prev => Math.max(0, prev - 1));
            toast.success('Message unsent');
        } catch (error) {
            toast.error('Failed to unsend message');
            console.error('Error unsending message:', error);
        }
    };

    return (
        <div className="dm-conversation" style={{ minHeight: '100vh', background: 'var(--surface)' }}>
            <div className="dm-header" style={{
                padding: 'var(--space-md) var(--space-lg)',
                borderBottom: '1px solid var(--border-style)',
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
            }}>
                <button
                    onClick={() => navigate('/messages')}
                    className="btn btn-link text-secondary small"
                    style={{ fontSize: '0.75rem', padding: 0, background: 'transparent', border: 'none' }}
                >
                    ← Back to conversations
                </button>
                <div style={{ flexGrow: 1 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                    <img
                        src={`https://ik.imagekit.io/yotm0kiwn/${recipientUsername}_profile.webp`}
                        width="40"
                        height="40"
                        style={{ borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                        alt={recipientUsername}
                    />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text)' }}>
                        {recipientUsername}
                    </span>
                </div>
            </div>

            <div className="dm-messages" style={{ flexGrow: 1, padding: 'var(--space-lg)', overflowY: 'auto', gap: 'var(--space-md)' }}>
                {messages.map((message) => (
                    <div
                        key={message._id}
                        className="dm-message"
                        style={{
                            display: 'flex',
                            gap: 'var(--space-sm)',
                            maxWidth: '80%',
                            marginBottom: 'var(--space-md)',
                            animation: 'messageIn 0.3s ease-out',
                        }}
                    >
                        <div
                            className={`dm-message-bubble ${message.sender._id === localStorage.getItem('userId') ? 'dm-message-bubble-sent' : 'dm-message-bubble-received'}`}
                            style={{
                                background: message.sender._id === localStorage.getItem('userId')
                                    ? 'var(--pulse)'
                                    : 'var(--surface)',
                                color: message.sender._id === localStorage.getItem('userId')
                                    ? 'var(--void)'
                                    : 'var(--text)',
                                borderRadius: 'var(--radius-md)',
                                padding: 'var(--space-sm) var(--space-md)',
                                fontSize: '0.875rem',
                                lineHeight: '1.4',
                            }}
                        >
                            {message.content}
                            {message.mediaUrl && (
                                <img
                                    src={message.mediaUrl}
                                    alt="Media attachment"
                                    style={{
                                        width: '100%',
                                        maxWidth: '200px',
                                        marginTop: 'var(--space-sm)',
                                        borderRadius: 'var(--radius-sm)',
                                        objectFit: 'cover',
                                    }}
                                />
                            )}
                            {message.sender._id !== localStorage.getItem('userId') && (
                                <button
                                    className="btn btn-link unsend-btn tiny"
                                    style={{ fontSize: '0.625rem', padding: 0, background: 'transparent', border: 'none', marginLeft: 'auto', opacity: '0.6', cursor: 'pointer' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleUnsend(message._id);
                    }}
                                >
                                    unsend
                                </button>
                            )}
                        </div>
                        <span className="dm-message-time" style={{ fontSize: '0.625rem', color: 'var(--muted-text)', marginTop: 'var(--space-xxs)' }}>
                            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                ))}

                {messages.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-lg)', color: 'var(--muted-text)' }}>
                        No messages yet
                    </div>
                )}
            </div>

            <div className="dm-input-area" style={{
                padding: 'var(--space-md) var(--space-lg)',
                background: 'var(--surface)',
                borderTop: '1px solid var(--border-style)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
            }}>
                <form onSubmit={sendMessage} style={{ flexGrow: 1, display: 'flex', gap: 'var(--space-sm)' }}>
                    <textarea
                        ref={messageInputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleTyping}
                        placeholder="Type a message..."
                        maxLength={2000}
                        style={{
                            flexGrow: 1,
                            minHeight: '48px',
                            padding: 'var(--space-sm) var(--space-md)',
                            border: '1px solid var(--border-style)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.875rem',
                            background: 'var(--void)',
                            color: 'var(--text)',
                            resize: 'none',
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="btn btn-primary small"
                        style={{
                            padding: 'var(--space-sm) var(--space-md)',
                            fontSize: '0.875rem',
                            minWidth: '80px',
                        }}
                    >
                        Send
                    </button>
                </form>
                <button
                    onClick={() => setInputValue('')}
                    className="btn btn-link text-secondary tiny"
                    style={{ fontSize: '0.625rem', padding: 0, background: 'transparent', border: 'none' }}
                    title="Cancel"
                >
                    ✕
                </button>
            </div>
        </div>
    );
};

export default DMConversation;