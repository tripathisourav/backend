/**
 * Hidden Words Management Page - Phase 10
 *
 * Manages the user's custom hidden word filter list.
 * Words added here are checked against comments and captions
 * to filter out sensitive or unwanted content.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../hooks/useToast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { Button, Input, } from '../../../components/ui';
import { lucideSettings, lucideX, lucideCheck, lucideTrash } from 'lucide-react';
import { useRouter } from 'react-router-dom';

/**
 * Hidden Words Page Component
 */

const HiddenWordsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { theme } = useTheme();
  const { prefersReducedMotion } = useReducedMotion();
  const router = useRouter();

  // Fetch user's hidden words
  const { data: hiddenWordsData, isLoading, refetch } = useQuery({
    queryKey: ['hidden-words', user?.id],
    queryFn: async () => {
      const res = await fetch('/api/hidden-words', {
        headers: { Authorization: `Bearer ${user?.accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch hidden words');
      return res.json();
    },
    enabled: !!user?.id,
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
        body: JSON.stringify({ word: newWord.trim() }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to add hidden word');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Hidden word added successfully' });
      setNewWord('');
      refetch();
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
      refetch();
    },
    onError: (error) => {
      toast({ title: error.message, variant: 'destructive' });
    },
  });

  // Check content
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
          toast({ title: `Contains hidden words: ${data.foundWords.join(', ')}`, variant: 'destructive' });
        } else {
          toast({ title: 'No hidden words found' });
        }
      })
      .catch(() => toast({ title: 'Failed to check content', variant: 'destructive' }));
  };

  // State
  const [newWord, setNewWord] = useState('');

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: theme === 'dark' ? 'var(--void)' : 'var(--fog)' }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-[--text] mb-2">
            Hidden Words Filter
          </h1>
          <p className="text-lg text-muted-foreground">
            Words that will be checked against comments and captions
          </p>
          <Button
            variant="outline"
            onClick={() => navigate('/settings')}
            className="mt-4 inline-block"
          >
            ← Back to Settings
          </Button>
        </header>

        {/* Add Word Form */}
        <section className="mb-8 rounded-lg p-6 bg-[--surface]">
          <h2 className="text-xl font-medium mb-4">Add Hidden Word</h2>

          <Input
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Enter a word to filter (e.g., spam, hate, etc.)"
            disabled={addingWord}
            className="w-full mb-3"
          />

          <Button
            onClick={() => addHiddenWordMutation()}
            disabled={!newWord.trim() || addingWord}
            className="w-full py-3"
          >
            {addingWord ? 'Adding...' : 'Add Word'}
          </Button>
        </section>

        {/* Existing Hidden Words */}
        {isLoading ? (
          <p>Loading hidden words...</p>
        ) : hiddenWordsData?.hiddenWords?.length > 0 ? (
          <section>
            <h2 className="text-xl font-medium mb-4">Current Hidden Words</h2>
            <p className="text-muted-foreground mb-4">
              {hiddenWordsData.hiddenWords.length} word{'s' + (hiddenWordsData.hiddenWords.length !== 1 ? 's' : '')} currently filtered
            </p>

            <div className="space-y-2">
              {hiddenWordsData.hiddenWords.map((word) => (
                <div key={word._id} className="flex items-center justify-between p-3 rounded bg-[--surface]">
                  <span>{word.word}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      removeHiddenWordMutation(word._id);
                    }}
                    title="Remove word"
                  >
                    <lucideX size={14} />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <p className="text-center text-muted-foreground py-12">
            No hidden words added yet.{" "}
            <Button
              variant="outline"
              onClick={() => setNewWord(prev => prev || 'spam')}
            >
              Add your first word
            </Button>
          </p>
        )}

        {/* Content Check Section */}
        <section className="mt-8 rounded-lg p-6 bg-[--surface]">
          <h2 className="text-xl font-medium mb-4">Check Content</h2>

          <p className="text-muted-foreground mb-4">
            Enter text to check if it contains any of your hidden words:
          </p>

          <Input
            placeholder="Type text to check..."
            onChange={(e) => setCheckContent(e.target.value)}
            disabled={addingWord}
          />

          <Button
            onClick={() => checkContent(setCheckContent)}
            disabled={!setCheckContent?.trim() || addingWord}
            className="w-full py-3 mt-3"
          >
            {addingWord ? 'Checking...' : 'Check Content'}
          </Button>

          {checkContentResult && (
            <div className="mt-4 p-3 rounded bg-[--pulse-100] text-[--pulse]">
              {checkContentResult.containsHidden
                ? `Contains hidden words: ${checkContentResult.foundWords.join(', ')}`
                : 'No hidden words found in content'}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HiddenWordsPage;