'use client';

import { useState } from 'react';
import { api, getOAuthUrl, setToken } from '@/lib/api';

const LOCAL_USERS = {
  '40sanketrathod@gmail.com': {
    id: 'local-user-1',
    name: 'Sanket Rathod',
    email: '40sanketrathod@gmail.com',
    phone: '+91 98201 11001',
    company: 'TechnoSpark India',
    role: 'user'
  },
  'kavya@workatlas.in': {
    id: 'local-owner-1',
    name: 'Kavya Nair',
    email: 'kavya@workatlas.in',
    phone: '+91 98201 22002',
    company: 'Foundry Collective India',
    role: 'owner'
  },
  'admin@workatlas.in': {
    id: 'local-admin-1',
    name: 'Vikram Deshmukh',
    email: 'admin@workatlas.in',
    phone: '+91 98201 99999',
    company: 'WorkAtlas India',
    role: 'admin'
  }
};

export default function AuthModal({ notice = '', apiConnected = false, onSuccess, onClose }) {
  const [tab, setTab] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('user');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const completeLocalAuth = (userObj) => {
    setToken('local-preview-jwt');
    onSuccess(userObj);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (apiConnected) {
        const res =
          tab === 'login'
            ? await api.login({ email, password })
            : await api.register({ name, email, phone, password, company, role });
        setToken(res.token);
        onSuccess(res.user);
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (tab === 'login') {
        const preset = LOCAL_USERS[normalizedEmail];
        if (preset) {
          completeLocalAuth(preset);
          return;
        }
        const storedRaw = localStorage.getItem('workatlas_local_users');
        const stored = storedRaw ? JSON.parse(storedRaw) : [];
        const matched = stored.find((u) => u.email.toLowerCase() === normalizedEmail);
        if (matched) {
          completeLocalAuth(matched);
          return;
        }
        completeLocalAuth({
          id: `local-${Date.now()}`,
          name: normalizedEmail.split('@')[0],
          email: normalizedEmail,
          phone: '+91 98765 43210',
          company: 'Independent',
          role: 'user'
        });
      } else {
        const created = {
          id: `local-${Date.now()}`,
          name: name.trim(),
          email: normalizedEmail,
          phone: phone.trim() || '+91 98765 43210',
          company: company.trim() || 'Independent',
          role
        };
        try {
          const storedRaw = localStorage.getItem('workatlas_local_users');
          const stored = storedRaw ? JSON.parse(storedRaw) : [];
          localStorage.setItem('workatlas_local_users', JSON.stringify([created, ...stored]));
        } catch {
          // ignore
        }
        completeLocalAuth(created);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#E2DFD7] bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] bg-[#FAF9F5] px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#FBECE6] px-2.5 py-0.5 text-xs font-bold text-accent">
              Welcome to WorkAtlas
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
              {tab === 'login' ? 'Sign in to your account' : 'Create your free account'}
            </h2>
            <p className="mt-0.5 text-xs text-[#5A606B]">
              {tab === 'login'
                ? 'Save spaces, track bookings, and message space owners.'
                : 'Join as a workspace member or list your co-working spaces.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 shrink-0 rounded-full border border-[#E2DFD7] bg-surface text-sm text-ink transition hover:bg-muted"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          {notice && (
            <div className="mb-3 rounded-lg border border-accent/30 bg-[#FBECE6] px-3 py-2 text-xs font-semibold text-accent">
              {notice}
            </div>
          )}

          <div className="mb-4 grid grid-cols-2 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`rounded-md py-1.5 text-xs font-bold ${
                tab === 'login' ? 'bg-surface text-ink shadow-sm' : 'text-[#5A606B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`rounded-md py-1.5 text-xs font-bold ${
                tab === 'register' ? 'bg-surface text-ink shadow-sm' : 'text-[#5A606B]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-lg border border-[#CCC7BC] bg-surface px-3 py-2 text-sm"
                  >
                    <option value="user">User (Freelancer / Startup / Enterprise)</option>
                    <option value="owner">Space Owner / Manager</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sanket Rathod"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-ink">Mobile (SMS alerts)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">
                    {role === 'owner' ? 'Provider Brand / Space Name' : 'Company (optional)'}
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={role === 'owner' ? 'Foundry Collective India' : 'TechnoSpark India'}
                    className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="40sanketrathod@gmail.com"
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-bold text-ink">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#CCC7BC] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white transition hover:bg-[#2C3038] active:scale-[0.99] disabled:opacity-60"
            >
              {loading
                ? tab === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : tab === 'login'
                  ? 'Sign In'
                  : 'Create Account & Continue'}
            </button>
          </form>

          {apiConnected && (
            <>
              <div className="my-3.5 flex items-center gap-3 text-xs text-[#828894]">
                <div className="h-px flex-1 bg-[#E2DFD7]" />
                <span>or continue with</span>
                <div className="h-px flex-1 bg-[#E2DFD7]" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={getOAuthUrl('google')}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#CCC7BC] bg-surface py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-[#FAF9F5]"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
                    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.4 24 12 24z" />
                    <path fill="#FBBC05" d="M5.3 14.2c-.2-.7-.4-1.5-.4-2.2s.2-1.5.4-2.2V6.7H1.3C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l4-3.1z" />
                    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.3 2.7 1.3 6.7l4 3.1c.9-2.9 3.6-5 6.7-5z" />
                  </svg>
                  Google
                </a>
                <a
                  href={getOAuthUrl('github')}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#CCC7BC] bg-surface py-2 text-xs font-semibold text-ink transition hover:border-ink hover:bg-[#FAF9F5]"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 .5C5.6.5.5 5.7.5 12.1c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2 1-.3 2-.4 3-.4s2 .1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.4.5 12 .5z" />
                  </svg>
                  GitHub
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
