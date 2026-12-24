import { useState, useEffect, useRef } from 'react';
import { useContext, useNavigate } from 'react-router';
import { useToast } from '../common/toastContext';
import { useNotifications } from '../notifications/NotificationContext';
import { getDialogs } from '../../common/services/message.service';
import { sendSuccess } from '../../common/response';

interface DialogPartner {
    _id: string;
    username: string;
    profileImage: string;
    lastMessage?: {
        content: string;
        createdAt: string;
        sender: {
            username: string;
        };
    };
    unreadCount: number;
}

const MessagesPage: React.FC = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [dialogs, setDialogs] = useState<DialogPartner[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);
    const userId = localStorage.getItem('userId');

    // Load conversation dialogs
    useEffect(() => {
        const loadDialogs = async () => {
            if (!userId) return;

            setLoading(true);
            try {
                const response = await fetch('/api/messages', {
                    credentials: 'include',
                });

                if (!response.ok) throw new Error('Failed to load conversations');

                const data = await response.json();
                setDialogs(data.dialogs || []);
            } catch (error) {
                console.error('Error loading conversations:', error);
                toast.error('Failed to load conversations');
            } finally {
                setLoading(false);
            }
        };

        loadDialogs();
    }, [userId]);

    // Start new conversation or select existing
    const startConversation = (recipientId: string, recipientUsername: string) => {
        setSelectedRecipient(recipientId);
        navigate(`/messages/${recipientId}`);
    };

    // Send message from sidebar
    const sendNewMessage = async (recipientId: string, recipientUsername: string, content: string) => {
        if (!content.trim()) return;

        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    recipientId,
                    content,
                }),
            });

            if (!response.ok) throw new Error('Failed to send message');

            const data = await response.json();

            // Update local dialogs list
            setDialogs(prev => {
                const existingIndex = prev.findIndex(d => d._id === recipientId);
                if (existingIndex >= 0) {
                    const updated = [...prev];
                    updated[existingIndex] = {
                        ...updated[existingIndex],
                        lastMessage: {
                            content,
                            createdAt: new Date().toISOString(),
                            sender: { username: localStorage.getItem('username') || 'Me' },
                        },
                        unreadCount: 0,
                    };
                    return updated;
                }
                return [
                    ...prev,
                    {
                        _id: recipientId,
                        username: recipientUsername,
                        profileImage: '',
                        lastMessage: {
                            content,
                            createdAt: new Date().toISOString(),
                            sender: { username: localStorage.getItem('username') || 'Me' },
                        },
                        unreadCount: 0,
                    },
                ];
            });

            navigate(`/messages/${recipientId}`);
        } catch (error) {
            toast.error('Failed to send message');
            console.error('Error sending message:', error);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: 'var(--space-lg)', textAlign: 'center' }}>
                Loading conversations...
            </div>
        );
    }

    return (
        <div className="messages-page" style={{ minHeight: '100vh', background: 'var(--surface)' }}>
            <div className="messages-sidebar" style={{ width: '280px', flexShrink: 0, background: 'var(--surface)', borderRight: '1px solid var(--border-style)' }}>
                <div className="sidebar-header" style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    borderBottom: '1px solid var(--border-style)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text)' }}>Messages</h2>
                    <button
                        onClick={() => setSelectedRecipient(null)}
                        className="btn btn-link text-secondary tiny"
                        style={{ fontSize: '0.625rem', padding: 0, background: 'transparent', border: 'none' }}
                    >
                        ✕
                    </button>
                </div>

                {loading ? (
                    <div style={{ padding: 'var(--space-lg)' }}>Loading...</div>
                ) : (
                    <div className="dialogs-list" style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
                        {dialogs.length === 0 ? (
                            <div style={{ padding: 'var(--space-lg)', color: 'var(--muted-text)', textAlign: 'center' }}>
                                No conversations yet
                            </div>
                        ) : (
                            <div className="dialogs-list-header">
                                <div style={{ width: '40px', fontSize: '1rem' }}>User</div>
                                <div style={{ width: '200px' }}>Recent Message</div>
                                <div style={{ width: '100px' }}>Time</div>
                                <div style={{ width: '50px' }}>Unread</div>
                            </div>

                            {dialogs.map((dialog) => (
                                <div
                                    key={dialog._id}
                                    className="dialog-item"
                                    style={{
                                        padding: 'var(--space-sm) var(--space-md)',
                                        borderBottom: '1px solid var(--border-style)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-sm)',
                                    }}
                                    onClick={() => startConversation(dialog._id, dialog.username)}
                                >
                                    <div
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: 'var(--radius-md)',
                                            objectFit: 'cover',
                                            background: 'var(--void)',
                                        }}
                                    >
                                        <img
                                            src={`https://ik.imagekit.io/yotm0kiwn/${dialog.username}_profile.webp`}
                                            width="40"
                                            height="40"
                                            alt={dialog.username}
                                        />
                                    </div>
                                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                                        <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text)', marginBottom: 'var(--space-xxs)' }}
                                            title={dialog.username}>
                                            {dialog.username}
                                        </p>
                                        <p style={{ fontSize: '0.625rem', color: 'var(--muted-text)', marginBottom: 'var(--space-xxs)' }}
                                            title={dialog.lastMessage?.content || ''}>
                                            {dialog.lastMessage?.content || 'No messages yet'}
                                        </p>
                                    </div>
                                    <span style={{ fontSize: '0.625rem', color: 'var(--muted-text)' }}
                                        title={new Date(dialog.lastMessage?.createdAt || Date.now()).toLocaleTimeString()}>
                                        {new Date(dialog.lastMessage?.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {dialog.unreadCount > 0 && (
                                        <span style={{ background: 'var(--violet)', color: 'var(--void)', fontSize: '0.625rem', fontWeight: 600, padding: '0 var(--space-xs)', borderRadius: 'var(--radius-sm)', minWidth: '1.2em', textAlign: 'center' }}>
                                            {dialog.unreadCount}+
                                        </span>
                                    )}
                                </div>
                            ))}
                        )}
                    </div>
                )}

                {selectedRecipient && (
                    <div style={{
                        padding: 'var(--space-md) var(--space-lg)',
                        borderBottom: '1px solid var(--border-style)',
                        background: 'var(--surface)',
                    }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--muted-text)', marginBottom: 'var(--space-sm)' }}>
                            New message to {selectedRecipientUsername || 'user'}
                        </p>
                        <button
                            onClick={() => sendNewMessage(selectedRecipient, selectedRecipientUsername || '', '')}
                            className="btn btn-primary small w-full"
                            style={{
                                padding: 'var(--space-sm) var(--space-lg)',
                                fontSize: '0.875rem',
                                marginTop: 'var(--space-sm)',
                            }}
                        >
                            Start conversation
                        </button>
                    </div>
                )}
            </div>

            <div className="messages-main" style={{ flexGrow: 1, background: 'var(--surface)' }}>
                {selectedRecipient && (
                    <DMConversation
                        recipientId={selectedRecipient}
                        recipientUsername={selectedRecipientUsername || 'user'}
                    />
                )}

                {!selectedRecipient && (
                    <div style={{ padding: 'var(--space-lg)', textAlign: 'center', color: 'var(--muted-text)' }}>
                        Select a conversation to start messaging
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessagesPage;