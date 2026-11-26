'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Film, Tv, Flame, Clapperboard, Bookmark, Search, Play, Sparkles, Menu, X,
  User as UserIcon, LogOut, History, ChevronDown, MessageSquarePlus, Crown
} from 'lucide-react';
import { getWatchlist, getWatchHistory } from '@/lib/storage';
import { getCurrentUser, logoutUser, getInitials } from '@/lib/auth';
import { User } from '@/types';
import AuthModal from './AuthModal';
import SuggestionModal from './SuggestionModal';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth & Suggestion State
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateUserData = () => {
      setUser(getCurrentUser());
      setWatchlistCount(getWatchlist().length);
      setHistoryCount(getWatchHistory().length);
    };

    updateUserData();
    window.addEventListener('watchlist_updated', updateUserData);
    window.addEventListener('history_updated', updateUserData);
    window.addEventListener('auth_state_changed', updateUserData);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('watchlist_updated', updateUserData);
      window.removeEventListener('history_updated', updateUserData);
      window.removeEventListener('auth_state_changed', updateUserData);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMobileMenuOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleSignOut = () => {
    logoutUser();
    setProfileDropdownOpen(false);
  };

  const navLinks = [
    { label: 'Home', href: '/', icon: Flame },
    { label: 'Movies', href: '/movies', icon: Clapperboard },
    { label: 'Indian', href: '/indian', icon: Crown },
    { label: 'Series', href: '/series', icon: Tv },
    { label: 'Anime', href: '/anime', icon: Sparkles },
    { label: 'Cartoons', href: '/cartoons', icon: Film },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'glass-nav shadow-2xl py-3 border-b border-white/5'
            : 'bg-gradient-to-b from-black/95 via-black/60 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
              <Play className="w-5 h-5 text-white fill-current ml-0.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                STREAM<span className="text-red-500">VERSE</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold -mt-1">
                Free Movies & Anime
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-white bg-white/10 shadow-inner'
                      : 'text-neutral-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-red-500' : 'text-neutral-400'}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Section: Search, Watchlist, Auth, Mobile Hamburger */}
          <div className="flex items-center gap-2.5">
            {/* Desktop Search Form */}
            <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search anime, movies..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-40 md:w-56 bg-white/5 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-xs text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:w-64 transition-all"
              />
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Watchlist Button */}
            <Link
              href="/watchlist"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-200 transition-colors relative"
              title="My Saved Watchlist"
            >
              <Bookmark className="w-4 h-4 text-red-400" />
              <span className="hidden lg:inline">Watchlist</span>
              {watchlistCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded-full">
                  {watchlistCount}
                </span>
              )}
            </Link>

            {/* Request Movie / Suggestion Button */}
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-xs font-semibold text-red-400 hover:text-red-300 transition-all cursor-pointer"
              title="Can't find a movie? Request it here!"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden sm:inline">Request</span>
            </button>

            {/* User Profile / Sign In Button */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-inner ${
                      user.avatarColor || 'bg-red-600'
                    }`}
                  >
                    {getInitials(user.name)}
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-white max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                {/* Profile Dropdown */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-neutral-900 border border-white/10 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3 border-b border-white/10 flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md ${
                          user.avatarColor || 'bg-red-600'
                        }`}
                      >
                        {getInitials(user.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-neutral-400 truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/#continue-watching"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <History className="w-4 h-4 text-red-400" />
                          <span>Continue Watching</span>
                        </div>
                        {historyCount > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white/10 rounded-md text-neutral-300">
                            {historyCount}
                          </span>
                        )}
                      </Link>

                      <Link
                        href="/watchlist"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Bookmark className="w-4 h-4 text-red-400" />
                          <span>My Watchlist</span>
                        </div>
                        {watchlistCount > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white/10 rounded-md text-neutral-300">
                            {watchlistCount}
                          </span>
                        )}
                      </Link>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          setSuggestionModalOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <MessageSquarePlus className="w-4 h-4 text-amber-400" />
                          <span>Suggest a Movie</span>
                        </div>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-white/10">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenAuth('signin')}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold text-xs shadow-md shadow-red-600/30 transition-all hover:scale-105 cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-colors"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden glass border-t border-white/10 mt-3 px-4 pt-3 pb-5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search anime, movies, series..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* User Info on Mobile Drawer */}
            {user ? (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      user.avatarColor || 'bg-red-600'
                    }`}
                  >
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white truncate max-w-[140px]">{user.name}</p>
                    <p className="text-[10px] text-neutral-400 truncate max-w-[140px]">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 text-xs flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleOpenAuth('signin')}
                  className="py-2 px-3 rounded-xl bg-red-600 text-white text-xs font-bold text-center"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleOpenAuth('signup')}
                  className="py-2 px-3 rounded-xl bg-white/10 text-white text-xs font-bold text-center border border-white/10"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Suggestion Box Link on Mobile */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSuggestionModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-600/15 border border-red-500/30 text-red-300 font-semibold text-xs cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4 text-red-400" />
              <span>Suggest / Request a Movie</span>
            </button>

            {/* Mobile Navigation Links */}
            <nav className="flex flex-col space-y-1">
              {navLinks.map(link => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-red-600 text-white font-semibold'
                        : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* Suggestion / Request Modal */}
      <SuggestionModal
        isOpen={suggestionModalOpen}
        onClose={() => setSuggestionModalOpen(false)}
      />
    </>
  );
}
