/**
 * Settings Page - Phase 10: Settings, Safety, Admin
 *
 * Features:
 * - Profile editing (name, bio)
 * - Password change (with old password verification)
 * - Session management (view active sessions, logout all)
 * - Hidden words filter management
 * - Theme toggle with system preference detection
 * - Reduced motion preference respect
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../hooks/useToast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTheme } from '../../../contexts/ThemeContext';
import { use ReducedMotion } from '../../../hooks/useReducedMotion';
import { Button, Input, Select, Switch } from '../../../components/ui';
import { lucideEye, lucideLock, lucideSettings, lucideLogOut, lucideRefreshCw, lucideMoon, lucideSun } from 'lucide-react';

/**
 * Settings Page Component
 */

const SettingsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { prefersReducedMotion, setReducedMotion } = useReducedMotion();

  // State
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [oldPassword, setOldPassword] = useState('');

  // Session management state
  const [sessions, setSessions] = useState([]);
  const [terminatingSession, setTerminatingSession] = useState(null);

  // Hidden words state
  const [hiddenWords, setHiddenWords] = useState([]);
  const [newHiddenWord, setNewHiddenWord] = useState('');
  const [deletingWord, setDeletingWord] = useState(null);

  // Theme state
  const [themeToggle, setThemeToggle] = useState(theme);
  const [reducedMotion, setReducedMotionState] = useState(prefersReducedMotion);

  // Fetch user's active sessions
  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ['sessions', user?.id],
    queryFn: async () => {
      const res = await fetch('/api/sessions', {
        headers: { Authorization: `Bearer ${user?.accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch sessions');
      return res.json();
    },
    enabled: !!user?.id,
  });

  // Update profile (name, bio)
  const { mutate: updateProfile, isPending: updatingProfile } = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.accessToken}`,
        },
        body: JSON.stringify({ name, bio }),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Profile updated successfully' });
      // Update local user context
      setUser(prev => ({ ...prev, name, bio }));
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Change password
  const { mutate: changePassword, isPending: changingPassword } = useMutation({
    mutationFn: async () => {
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.accessToken}`,
        },
        body: JSON.stringify({ oldPassword, password }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to change password');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Password changed successfully' });
      setPassword('');
      setConfirmPassword('');
      setOldPassword('');
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Terminate session
  const { mutate: terminateSessionMutation, isPending: terminating } = useMutation({
    mutationFn: async (sessionId) => {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to terminate session');
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Session terminated successfully' });
      setSessions(prev => prev.filter(s => s.sessionId !== terminatingSession));
      setTerminatingSession(null);
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
      setTerminatingSession(null);
    },
  });

  // Terminate all sessions
  const { mutate: terminateAllSessionsMutation, isPending: terminatingAll } = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/sessions/all', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to terminate all sessions');
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'All other sessions terminated successfully' });
      setSessions([]);
      setTerminatingSession(null);
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Add hidden word
  const { mutate: addHiddenWordMutation, isPending: addingWord } = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/hidden-words', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.accessToken}`,
        },
        body: JSON.stringify({ word: newHiddenWord.trim() }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to add hidden word');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Hidden word added successfully' });
      setNewHiddenWord('');
      setHiddenWords(prev => [...prev, { word: newHiddenWord.trim(), isGlobal: false }]);
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Remove hidden word
  const { mutate: removeHiddenWordMutation, isPending: removingWord } = useMutation({
    mutationFn: async (wordId) => {
      const res = await fetch(`/api/hidden-words/${wordId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user?.accessToken}` },
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to remove hidden word');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Hidden word removed successfully' });
      setHiddenWords(prev => prev.filter(w => w._id !== removingWord));
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Check content for hidden words (preview)
  const checkContent = (content) => {
    if (!content?.trim()) return;
    fetch('/api/hidden-words/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.accessToken}`,
      },
      body: JSON.stringify({ content }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.containsHidden) {
          toast({ title: `Content contains hidden words: ${data.foundWords.join(', ')}`, variant: 'destructive' });
        } else {
          toast({ title: 'No hidden words found in content' });
        }
      })
      .catch(() => toast({ title: 'Failed to check content', variant: 'destructive' }));
  };

  return (
    <div className="settings-page min-h-screen py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-[--text]">
            {theme === 'dark' ? 'Settings' : 'Settings'}
          </h1>
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="sm:hidden">
            ← Back
          </Button>
          <lucide-settings className="hidden sm:block" />
        </header>

        {/* Tabs */}
        <div className="flex border-b border-border rounded-b bg-background mb-6">
          <Button
            variant={activeTab === 'profile' ? 'default' : 'outline'}
            onClick={() => setActiveTab('profile')}
            className="pr-2"
          >
            Profile
          </Button>
          <Button
            variant={activeTab === 'security' ? 'default' : 'outline'}
            onClick={() => setActiveTab('security')}
            className="mx-2"
          >
            Security
          </Button>
          <Button
            variant={activeTab === 'social' ? 'default' : 'outline'}
            onClick={() => setActiveTab('social')}
            className="mx-2"
          >
            Social
          </Button>
          <Button
            variant={activeTab === 'appearance' ? 'default' : 'outline'}
            onClick={() => setActiveTab('appearance')}
            className="ml-2"
          >
            Appearance
          </Button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <section className="prose max-w-none">
            <h2 className="text-xl font-medium mb-6">Profile Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bio</label>
                <Input
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell people about yourself..."
                  rows={3}
                />
              </div>

              <Button
                onClick={() => updateProfile()}
                disabled=updatingProfile
                className="w-full py-3"
              >
                {updatingProfile ? 'Updating...' : 'Update Profile'}
              </Button>
            </div>
          </section>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <section className="prose max-w-none">
            <h2 className="text-xl font-medium mb-6">Security</h2>

            {/* Change Password */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium mb-3">Change Password</h3>

              <div>
                <label className="block text-sm font-medium mb-2">Old Password</label>
                <Input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter your current password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">New Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  minLength={6}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Minimum 6 characters</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  minLength={6}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Please match the new password</p>
              </div>

              <Button
                onClick={() => changePassword()}
                disabled=changingPassword
                className="w-full py-3"
              >
                {changingPassword ? 'Changing...' : 'Change Password'}
              </Button>
            </div>

            {/* Session Management */}
            <div className="mt-8 space-y-4">
              <h3 className="text-sm font-medium mb-3">Active Sessions</h3>

              {sessionsLoading ? (
                <p>Loading sessions...</p>
              ) : sessionsData?.sessions?.length > 0 ? (
                <div className="space-y-2">
                  {sessionsData.sessions.map((session) => (
                    <div key={session.sessionId} className="flex items-center justify-between p-3 rounded bg-[--surface]">
                      <span>
                        {session.userAgent || 'Unknown device'}
                        {session.ipAddress && ` • ${session.ipAddress}`}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setTerminatingSession(session.sessionId);
                          terminateSessionMutation(session.sessionId);
                        }}
                        title="Terminate session"
                      >
                        <lucideLogOut size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No active sessions found</p>
              )}

              <Button
                onClick={() => {
                  terminateAllSessionsMutation();
                }}
                disabled=terminatingAll
                className="w-full py-2 mt-2"
              >
                {terminatingAll ? 'Terminating...' : 'Terminate All Other Sessions'}
              </Button>
            </div>
          </section>
        )}

        {/* Social Tab */}
        {activeTab === 'social' && (
          <section className="prose max-w-none">
            <h2 className="text-xl font-medium mb-6">Hidden Words Filter</h2>

            <p className="text-muted-foreground mb-4">
              Words added here will be checked against comments and captions to filter out sensitive content.
            </p>

            {/* Add hidden word form */}
            <div className="space-y-3 mb-4">
              <Input
                value={newHiddenWord}
                onChange={(e) => setNewHiddenWord(e.target.value)}
                placeholder="Add a hidden word (e.g., spam, hate, etc.)"
                disabled={addingWord}
              />
              <Button
                onClick={() => addHiddenWordMutation()}
                disabled=!newHiddenWord.trim() || addingWord
                className="w-auto"
              >
                {addingWord ? 'Adding...' : 'Add Word'}
              </Button>
            </div>

            {/* Existing hidden words list */}
            {hiddenWords.length > 0 ? (
              <div className="space-y-2">
                {hiddenWords.map((word) => (
                  <div key={word._id} className="flex items-center justify-between p-3 rounded bg-[--surface]">
                    <span>{word.word}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeletingWord(word._id);
                        removeHiddenWordMutation(word._id);
                      }}
                      title="Remove word"
                    >
                      <lucideX size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hidden words added yet</p>
            )}

            <p className="mt-4 text-sm text-muted-foreground">
              Check content:{" "}
              <Button
                variant="ghost"
                size="small"
                onClick={() => checkContent('test content here')}
              >
                Check
              </Button>
            </p>
          </section>
        )}

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <section className="prose max-w-none">
            <h2 className="text-xl font-medium mb-6">Appearance</h2>

            {/* Theme toggle */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium mb-3">Theme</h3>
              <p className="text-xs text-muted-foreground">
                System follows operating system preference
              </p>

              <div className="flex items-center gap-3">
                <label
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setThemeToggle(theme === 'dark' ? 'light' : 'dark')}
                >
                  <input
                    type="radio"
                    name="theme"
                    value="light"
                    checked={themeToggle === 'light'}
                    onChange={() => setThemeToggle('light')}
                  />
                  <span>Light</span>
                </label>
                <label
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setThemeToggle(theme === 'light' ? 'dark' : 'light')}
                >
                  <input
                    type="radio"
                    name="theme"
                    value="dark"
                    checked={themeToggle === 'dark'}
                    onChange={() => setThemeToggle('dark')}
                  />
                  <span>Dark</span>
                </label>
                <label
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setThemeToggle('system')}
                  checked={themeToggle === 'system'}
                  onChange={() => setThemeToggle('system')}
                >
                  <input
                    type="radio"
                    name="theme"
                    value="system"
                    checked={themeToggle === 'system'}
                    onChange={() => setThemeToggle('system')}
                  />
                  <span>System</span>
                </label>
              </div>
            </div>

            {/* Reduced motion preference */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium mb-3">Motion Preference</h3>

              <p className="text-xs text-muted-foreground mb-3">
                Respects `prefers-reduced-motion` system setting
              </p>

              <Switch
                checked={reducedMotionState}
                onCheckedChange={setReducedMotionState}
                disabled={prefersReducedMotion}
                className="margin-0"
              >
                <span>Reduce motion</span>
              </Switch>

              {prefersReducedMotion && (
                <p className="text-xs text-success-600">
                  Reduced motion is enabled via system preference
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;