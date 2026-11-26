import { User } from '@/types';

const SESSION_STORAGE_KEY = 'streamverse_active_user';

export const AVATAR_GRADIENTS = [
  'bg-gradient-to-tr from-red-600 to-rose-500',
  'bg-gradient-to-tr from-blue-600 to-cyan-500',
  'bg-gradient-to-tr from-emerald-600 to-teal-500',
  'bg-gradient-to-tr from-purple-600 to-indigo-500',
  'bg-gradient-to-tr from-amber-600 to-orange-500',
  'bg-gradient-to-tr from-pink-600 to-rose-400',
];

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string; user?: User }> {
  if (typeof window === 'undefined') {
    return { success: false, error: 'Cannot register on server' };
  }

  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const password = data.password.trim();

  if (!name || name.length < 2) {
    return { success: false, error: 'Please enter a valid display name (at least 2 characters).' };
  }
  if (!email || !email.includes('@') || !email.includes('.')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      return { success: false, error: json.error || 'Registration failed' };
    }

    const user: User = json.user;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    // Remove obsolete legacy keys
    try {
      localStorage.removeItem('streamverse_history_guest');
      localStorage.removeItem('streamverse_history');
    } catch {}
    window.dispatchEvent(new Event('auth_state_changed'));

    return { success: true, user };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Could not connect to the database. Please check your connection.',
    };
  }
}

export async function loginUser(data: {
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string; user?: User }> {
  if (typeof window === 'undefined') {
    return { success: false, error: 'Cannot sign in on server' };
  }

  const email = data.email.trim().toLowerCase();
  const password = data.password.trim();

  if (!email || !password) {
    return { success: false, error: 'Please provide both email and password.' };
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      return { success: false, error: json.error || 'Invalid credentials' };
    }

    const user: User = json.user;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    // Remove obsolete legacy keys
    try {
      localStorage.removeItem('streamverse_history_guest');
      localStorage.removeItem('streamverse_history');
    } catch {}
    window.dispatchEvent(new Event('auth_state_changed'));

    return { success: true, user };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Could not connect to the database. Please check your connection.',
    };
  }
}

export function logoutUser(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_STORAGE_KEY);
  window.dispatchEvent(new Event('auth_state_changed'));
}

export function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}
