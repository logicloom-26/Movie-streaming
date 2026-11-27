'use client';

import React, { useState, useEffect } from 'react';
import { Play, Sparkles, History, Bookmark, ShieldCheck, ArrowRight, X, UserPlus, LogIn } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

interface GuestAuthPromptProps {
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export default function GuestAuthPrompt({ onOpenAuth }: GuestAuthPromptProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if user is already signed in
    const user = getCurrentUser();
    if (user) return;

    // Check if user dismissed the prompt in this session
    const dismissed = sessionStorage.getItem('streamverse_auth_prompt_dismissed');
    if (dismissed) return;

    // Show after a gentle 1.2s delay once page is visually loaded
    const timer = setTimeout(() => {
      const freshUserCheck = getCurrentUser();
      if (!freshUserCheck) {
        setIsOpen(true);
      }
    }, 1200);

    const handleAuthChange = () => {
      if (getCurrentUser()) {
        setIsOpen(false);
      }
    };
    window.addEventListener('auth_state_changed', handleAuthChange);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('auth_state_changed', handleAuthChange);
    };
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem('streamverse_auth_prompt_dismissed', 'true');
    setIsOpen(false);
  };

  const handleAction = (mode: 'signin' | 'signup') => {
    sessionStorage.setItem('streamverse_auth_prompt_dismissed', 'true');
    setIsOpen(false);
    onOpenAuth(mode);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div
        className="relative w-full max-w-md rounded-3xl bg-neutral-900 border border-red-500/30 shadow-[0_0_50px_rgba(229,9,20,0.3)] overflow-hidden p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Icon Header */}
        <div className="text-center mb-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-500 flex items-center justify-center shadow-xl shadow-red-600/40 mb-3 animate-pulse">
            <Play className="w-7 h-7 text-white fill-current ml-0.5" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Never Lose Your Place</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Save Your Watching Data
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
            Sign in or create a free account to sync your continue watching history, saved watchlist, and resume playback across all your devices!
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="space-y-2.5 mb-6 bg-white/5 rounded-2xl p-4 border border-white/5 text-left text-xs">
          <div className="flex items-center gap-3 text-neutral-200">
            <div className="w-7 h-7 rounded-lg bg-red-600/20 text-red-400 flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-[11px]">Auto-Resume Playback</p>
              <p className="text-[10px] text-neutral-400">Pick up movies &amp; series right where you left off</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-neutral-200">
            <div className="w-7 h-7 rounded-lg bg-red-600/20 text-red-400 flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-[11px]">Cloud Watchlist</p>
              <p className="text-[10px] text-neutral-400">Save your favorite titles in one click</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-neutral-200">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-[11px]">100% Free Forever</p>
              <p className="text-[10px] text-neutral-400">No credit card or subscription required</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => handleAction('signin')}
            className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Your Account</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>

          <button
            onClick={() => handleAction('signup')}
            className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-neutral-300" />
            <span>Create a Free Account</span>
          </button>

          <button
            onClick={handleDismiss}
            className="w-full py-1.5 text-[11px] text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          >
            Continue as Guest for now
          </button>
        </div>
      </div>
    </div>
  );
}
