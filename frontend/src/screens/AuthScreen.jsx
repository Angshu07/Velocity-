import React, { useState } from 'react';
import VelocityLogo from '../components/VelocityLogo';
import { signInUser, signUpUser } from '../lib/api';

export default function AuthScreen({ onNavigate, onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const res = await signInUser(email, password);
        const derivedId =
          res?.user_id ||
          email.trim().split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '') ||
          'velocity-user';
        onAuthSuccess({
          userId: String(derivedId),
          email: email.trim(),
          fullName: fullName.trim() || email.trim().split('@')[0],
          accessToken: res?.access_token || '',
        });
        onNavigate('workspace');
      } else {
        const res = await signUpUser(email, password);
        const rawUserId =
          typeof res?.user_id === 'string'
            ? res.user_id
            : res?.user_id?.user?.id ||
              email.trim().split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '');
        setStatusMsg(res?.message || 'Account created! Redirecting to Velocity workspace...');
        onAuthSuccess({
          userId: String(rawUserId || 'velocity-user'),
          email: email.trim(),
          fullName: fullName.trim() || email.trim().split('@')[0],
          accessToken: res?.access_token || '',
        });
        setTimeout(() => onNavigate('workspace'), 600);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed. Check backend connection.');
    } finally {
      setLoading(false);
    }
  }

  function handleQuickGuestAccess() {
    const cleanEmail = email.trim() || 'guest@velocity.ai';
    const guestId =
      cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '') || 'guest_user';
    onAuthSuccess({
      userId: guestId,
      email: cleanEmail,
      fullName: fullName.trim() || 'Velocity User',
      accessToken: '',
    });
    onNavigate('workspace');
  }

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col justify-between p-page-margin sm:p-gutter-lg">
      {/* Top Back Link */}
      <header className="max-w-md w-full mx-auto pt-gutter-sm">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2 min-h-[48px] px-2 text-on-surface-muted hover:text-on-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Back to Home</span>
        </button>
      </header>

      {/* Centered Midnight Slate Auth Card */}
      <main className="max-w-md w-full mx-auto my-gutter-lg">
        <article className="bg-surface border border-outline-strong rounded-lg p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center gap-gutter-sm">
            <VelocityLogo size="lg" />
            <h1 className="font-headline text-headline-md text-on-surface">
              Welcome to Velocity
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Access your saved gesture translations and voice preferences.
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-background border border-outline"
          >
            <button
              role="tab"
              aria-selected={mode === 'signin'}
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
                setStatusMsg('');
              }}
              className={`min-h-[48px] rounded-md font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ${
                mode === 'signin'
                  ? 'bg-surface-container text-on-surface'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              role="tab"
              aria-selected={mode === 'signup'}
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setStatusMsg('');
              }}
              className={`min-h-[48px] rounded-md font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ${
                mode === 'signup'
                  ? 'bg-surface-container text-on-surface'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-md bg-error-container text-on-error-container border border-error/50 font-body text-body-md flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-lg shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <span>{errorMsg}</span>
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="p-3 rounded-md bg-success-container text-on-success-container border border-success/50 font-body text-body-md flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-lg shrink-0 mt-0.5" aria-hidden="true">
                check_circle
              </span>
              <span>{statusMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {mode === 'signup' && (
              <label className="flex flex-col gap-2 w-full">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined absolute left-4 text-on-surface-muted text-xl pointer-events-none"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-md bg-surface-container text-on-surface placeholder-on-surface-muted border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
                  />
                </div>
              </label>
            )}

            <label className="flex flex-col gap-2 w-full">
              <span className="font-label text-label-md text-on-surface">Email Address</span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-4 text-on-surface-muted text-xl pointer-events-none"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  inputMode="email"
                  required
                  className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-md bg-surface-container text-on-surface placeholder-on-surface-muted border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
                />
              </div>
            </label>

            <label className="flex flex-col gap-2 w-full">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-4 text-on-surface-muted text-xl pointer-events-none"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  required
                  className="w-full min-h-[48px] pl-11 pr-12 py-3 rounded-md bg-surface-container text-on-surface placeholder-on-surface-muted border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-1 w-10 h-10 inline-flex items-center justify-center rounded-md text-on-surface-muted hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-gutter-xs inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">
                {loading
                  ? mode === 'signin'
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : 'Continue to Velocity'}
              </span>
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-outline flex flex-col gap-2">
            <button
              type="button"
              onClick={handleQuickGuestAccess}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-4 py-2.5 rounded-md bg-surface-container text-on-surface border border-outline-strong hover:border-primary font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                bolt
              </span>
              <span>Quick Start Translator (Guest / Demo Session)</span>
            </button>
          </div>
        </article>
      </main>

      <footer className="max-w-md w-full mx-auto text-center pb-gutter-sm">
        <p className="font-label text-label-sm text-on-surface-muted">
          High-contrast accessible authentication • Velocity AI
        </p>
      </footer>
    </div>
  );
}
