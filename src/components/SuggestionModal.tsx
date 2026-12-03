'use client';

import React, { useState, useEffect } from 'react';
import {
  X, Send, Sparkles, Film, CheckCircle2, AlertCircle, MessageSquarePlus,
  HelpCircle, Check, Heart
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

export type RequestContentType = 'movie' | 'series' | 'kdrama' | 'anime' | 'cartoon';

interface SuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTitle?: string;
  initialType?: RequestContentType;
  initialLanguage?: string;
}

export default function SuggestionModal({
  isOpen,
  onClose,
  initialTitle = '',
  initialType = 'movie',
  initialLanguage = 'Hindi Dubbed',
}: SuggestionModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState<RequestContentType>(initialType);
  const [language, setLanguage] = useState<string>(initialLanguage);
  const [description, setDescription] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialTitle) setTitle(initialTitle);
      setType(initialType);
      setLanguage(initialLanguage);
      const user = getCurrentUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
      setError(null);
      setIsSuccess(false);
    }
  }, [isOpen, initialTitle, initialType, initialLanguage]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter the movie or series title.');
      return;
    }

    setLoading(true);
    setError(null);

    const user = getCurrentUser();

    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          type,
          language,
          description: description.trim(),
          userEmail: userEmail.trim(),
          userName: user?.name || '',
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to submit suggestion. Please try again.');
        setLoading(false);
        return;
      }

      setIsSuccess(true);
      setLoading(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTitle('');
    setDescription('');
    setIsSuccess(false);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg rounded-3xl bg-neutral-900 border border-white/10 shadow-2xl overflow-hidden p-6 sm:p-8"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white tracking-tight">
                Thank you for visiting my website!
              </h3>
              <p className="text-xs text-neutral-300 mt-2 max-w-sm mx-auto leading-relaxed">
                Your request for <strong className="text-white">&ldquo;{title}&rdquo;</strong> has been recorded and delivered directly to my inbox.
              </p>
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                <Heart className="w-3.5 h-3.5 fill-red-500/50" />
                <span>I will try my very best to add your favourite movie!</span>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
              >
                Request Another Title
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition-all hover:scale-105"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-red-600/30 flex-shrink-0">
                <MessageSquarePlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <span>Suggest a Movie or Series</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30">
                    Direct Request
                  </span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Can&rsquo;t find your favorite title? Tell us and we will add it to StreamVerse.
                </p>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-red-200 text-xs mb-4">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  Title of Movie / Series <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Lovely Runner, Goblin, Jawan, Shogun..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                />
              </div>

              {/* Type Selection */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  Content Type
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {(
                    [
                      { id: 'movie', label: 'Movie' },
                      { id: 'series', label: 'Series' },
                      { id: 'kdrama', label: 'K-Drama' },
                      { id: 'anime', label: 'Anime' },
                      { id: 'cartoon', label: 'Cartoon' },
                    ] as const
                  ).map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setType(item.id);
                        if (item.id === 'kdrama' && language === 'Hindi Dubbed') {
                          setLanguage('English Dub');
                        }
                      }}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                        type === item.id
                          ? 'bg-red-600 border-red-500 text-white shadow-md shadow-red-600/30'
                          : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio / Language Preference */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  Preferred Audio / Language
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Hindi Dubbed',
                    'Original Audio',
                    'English Dub',
                    'Multi-Audio',
                    'English Subtitles',
                  ].map(lang => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-all border ${
                        language === lang
                          ? 'bg-red-600/30 border-red-500 text-red-200 font-bold'
                          : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description / Extra Details */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  Details / Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Mention release year, cast, or why you want it added..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all resize-none"
                />
              </div>

              {/* Contact Email (optional for updates) */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  Your Email (for notification when added)
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={e => setUserEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                />
              </div>

              {/* Creator Personal Note */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-950 border border-red-500/20 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 flex-shrink-0">
                  <Heart className="w-4 h-4 fill-red-500/40" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-neutral-200">
                    &ldquo;I will try my very best to add your favourite movie!&rdquo;
                  </p>
                  <p className="text-[11px] text-red-400 font-medium mt-0.5">
                    Thank you for visiting my website ❤️
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-bold text-sm shadow-lg shadow-red-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <span>Submitting Request...</span>
                  ) : (
                    <>
                      <span>Submit Request</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
