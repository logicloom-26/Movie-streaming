'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Film, Tv, Flame, Clapperboard, Bookmark, Search, Play, Sparkles, Menu, X,
  User as UserIcon, LogOut, History, ChevronDown, MessageSquarePlus, Crown, Smartphone, Download, Heart, Shield
} from 'lucide-react';
import { getWatchlist, getWatchHistory } from '@/lib/storage';
import { getCurrentUser, logoutUser, getInitials } from '@/lib/auth';
import { isRunningInApp } from '@/lib/appEnv';
import { User } from '@/types';
import AuthModal from './AuthModal';
import SuggestionModal from './SuggestionModal';
import GuestAuthPrompt from './GuestAuthPrompt';
import InstallAppModal from './InstallAppModal';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [historyCount, setHistoryCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isInsideApp, setIsInsideApp] = useState(false);

  // Auth & Suggestion State
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateUserData = () => {
      setUser(getCurrentUser());
      setWatchlistCount(getWatchlist().length);
      setHistoryCount(getWatchHistory().length);
    };

    updateUserData();
    setIsInsideApp(isRunningInApp());
    window.addEventListener('watchlist_updated', updateUserData);
    window.addEventListener('history_updated', updateUserData);
    window.addEventListener('auth_state_changed', updateUserData);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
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

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setProfileDropdownOpen(false);
  }, [pathname]);

  // Focus search input when mobile search opens
  useEffect(() => {
    if (mobileSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [mobileSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMobileMenuOpen(false);
      setMobileSearchOpen(false);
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
    { label: 'Marvel', href: '/marvel', icon: Shield },
    { label: 'Series', href: '/series', icon: Tv },
    { label: 'K-Drama', href: '/kdrama', icon: Heart },
    { label: 'Anime', href: '/anime', icon: Sparkles },
    { label: 'Cartoons', href: '/cartoons', icon: Film },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'glass-nav shadow-2xl py-2.5 sm:py-3 border-b border-white/5'
            : 'bg-gradient-to-b from-black/95 via-black/70 to-transparent py-3 sm:py-4'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-current ml-0.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg xl:text-xl font-black tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent whitespace-nowrap">
                STREAM<span className="text-red-500">VERSE</span>
              </span>
              <span className="hidden xl:block text-[10px] uppercase tracking-widest text-neutral-400 font-semibold -mt-1 whitespace-nowrap">
                Free Movies & Anime
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 rounded-lg text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'text-white bg-white/10 shadow-inner'
                      : 'text-neutral-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0 ${isActive ? 'text-red-500' : 'text-neutral-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Section: Mobile Clean Controls & Desktop Search/Watchlist/Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Search Form */}
            <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
              <input
                type="text"
                placeholder="Search anime, movies..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-36 xl:w-48 bg-white/5 border border-white/10 rounded-full py-1.5 pl-8 pr-3 text-xs text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:w-44 xl:focus:w-56 transition-all"
              />
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Mobile Search Icon Toggle */}
            <button
              onClick={() => {
                setMobileSearchOpen(!mobileSearchOpen);
                if (mobileMenuOpen) setMobileMenuOpen(false);
              }}
              className={`md:hidden p-2 rounded-xl transition-colors ${
                mobileSearchOpen ? 'bg-red-600 text-white' : 'bg-white/5 text-neutral-300 hover:text-white border border-white/10'
              }`}
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Desktop Watchlist Button (On mobile, it's in the Bottom Navigation Bar) */}
            <Link
              href="/watchlist"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-200 whitespace-nowrap shrink-0 transition-colors relative"
              title="My Saved Watchlist"
            >
              <Bookmark className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span className="hidden xl:inline">Watchlist</span>
              {watchlistCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded-full">
                  {watchlistCount}
                </span>
              )}
            </Link>

            {/* Request Movie / Suggestion Button */}
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-xs font-semibold text-red-400 hover:text-red-300 whitespace-nowrap shrink-0 transition-all cursor-pointer"
              title="Request a Movie or Series"
            >
              <MessageSquarePlus className="w-4 h-4 text-red-500 shrink-0" />
              <span className="hidden sm:inline">Request</span>
            </button>

            {/* Download App Button (hidden when already inside installed app) */}
            {!isInsideApp && (
              <button
                onClick={() => setInstallModalOpen(true)}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-emerald-500/30 text-xs font-semibold text-neutral-200 hover:text-white whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-sm"
                title="Download StreamVerse App"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="hidden xl:inline">Get App</span>
              </button>
            )}

            {/* User Profile / Sign In Button */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-1.5 p-1 pl-1.5 pr-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 shrink-0 transition-colors"
                >
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold text-white shadow-inner ${
                      user.avatarColor || 'bg-red-600'
                    }`}
                  >
                    {getInitials(user.name)}
                  </div>
                  <span className="hidden xl:inline text-xs font-medium text-white max-w-[80px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3 h-3 text-neutral-400 shrink-0" />
                </button>

                {/* Profile Dropdown */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-neutral-900 border border-white/10 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3 border-b border-white/10 flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md ${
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
              <button
                onClick={() => handleOpenAuth('signin')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/30 transition-all active:scale-95 cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span className="text-xs">Sign In</span>
              </button>
            )}

            {/* Mobile Categories Menu Toggle */}
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                if (mobileSearchOpen) setMobileSearchOpen(false);
              }}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-colors"
              aria-label="More Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Quick Category Bar */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto hide-scrollbar px-3 py-1.5 bg-black/40 border-t border-white/5 backdrop-blur-md">
          {navLinks.map(link => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white border border-white/5'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Mobile Search Overlay Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden bg-neutral-950/95 border-t border-white/10 px-3 py-2.5 shadow-2xl animate-in fade-in slide-in-from-top-1 duration-150">
            <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search movies, anime, series, actors..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/10 border border-white/15 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Full-Screen Navigation Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/95 backdrop-blur-2xl flex flex-col justify-between animate-in fade-in duration-200">
          <div className="p-4 sm:p-6 overflow-y-auto max-h-screen space-y-4">
            {/* Drawer Top Bar: Brand + Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 to-rose-400 flex items-center justify-center">
                  <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                </div>
                <span className="text-base font-black text-white">STREAM<span className="text-red-500">VERSE</span></span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile or Sign In / Up Action Card */}
            {user ? (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md ${
                      user.avatarColor || 'bg-red-600'
                    }`}
                  >
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white truncate max-w-[150px]">{user.name}</p>
                    <p className="text-[11px] text-neutral-400 truncate max-w-[150px]">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 to-neutral-900 border border-red-500/30 space-y-2.5">
                <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>Save Your Watching History</span>
                </div>
                <p className="text-[11px] text-neutral-300">
                  Sign in to sync your continue watching progress and cloud watchlist across all devices.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleOpenAuth('signin')}
                    className="py-2.5 px-3 rounded-xl bg-red-600 text-white text-xs font-bold text-center shadow-lg shadow-red-600/30 cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleOpenAuth('signup')}
                    className="py-2.5 px-3 rounded-xl bg-white/10 text-white text-xs font-bold text-center border border-white/10 cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            )}

            {/* All Categories Links with Big Touch Targets */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 px-1">
                Browse All Categories
              </span>
              <nav className="grid grid-cols-2 gap-2">
                {navLinks.map(link => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={true}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 font-bold'
                          : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white border border-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-red-400'}`} />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Install App Button in Mobile Drawer (hidden when already inside installed app) */}
            {!isInsideApp && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setInstallModalOpen(true);
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-900 border border-emerald-500/35 text-white cursor-pointer shadow-lg"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>Download StreamVerse App</span>
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[9px] uppercase font-extrabold">
                        Clean
                      </span>
                    </p>
                    <p className="text-[10px] text-neutral-400">
                      Fullscreen, faster &amp; popup-protected
                    </p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-emerald-400 shrink-0" />
              </button>
            )}

            {/* Quick Request Movie Button */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSuggestionModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-600/10 border border-red-500/25 text-red-300 font-semibold text-xs cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4 text-red-400" />
              <span>Suggest / Request a Movie</span>
            </button>
          </div>
        </div>
      )}

      {/* Install App Modal */}
      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />

      {/* Guest Auth Prompt Modal (Prompts unauthenticated visitors to save their watching data) */}
      <GuestAuthPrompt onOpenAuth={handleOpenAuth} />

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
