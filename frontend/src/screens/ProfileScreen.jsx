import React, { useEffect, useRef, useState } from 'react';
import {
  EXTRA_LANGUAGES,
  FEATURED_LANGUAGES,
  VOICE_CATALOGUE,
  getBestVoiceForLanguage,
} from '../data/languagesAndVoices';
import {
  getApiBaseUrl,
  getUserData,
  setApiBaseUrl,
  signOutUser,
} from '../lib/api';

export default function ProfileScreen({
  onNavigate,
  user,
  onSaveProfile,
  onSignOut,
  totalSavedClips,
}) {
  const [fullName, setFullName] = useState(user?.fullName || 'Velocity User');
  const [email, setEmail] = useState(user?.email || 'user@velocity.ai');
  const [userId, setUserId] = useState(user?.userId || 'velocity_user');
  const [defaultLanguage, setDefaultLanguage] = useState(
    user?.defaultLanguage || 'bengali'
  );
  const [preferredVoice, setPreferredVoice] = useState(
    user?.preferredVoice || 'bn-IN-TanishaaNeural'
  );
  const [textSize, setTextSize] = useState(user?.textSize || 'large');
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [savedBanner, setSavedBanner] = useState(false);
  const [remoteStorageSummary, setRemoteStorageSummary] = useState('');

  const fullNameRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (user?.userId) {
      getUserData(user.userId)
        .then((res) => {
          if (active && res?.user_data && res.user_data !== 'None') {
            setRemoteStorageSummary('Synced with MinIO user storage');
          }
        })
        .catch(() => {
          // Non-fatal if user has 0 objects or backend is offline
        });
    }
    return () => {
      active = false;
    };
  }, [user?.userId]);

  function handleSubmit(e) {
    e.preventDefault();
    setApiBaseUrl(apiUrl);
    onSaveProfile({
      fullName: fullName.trim() || 'Velocity User',
      email: email.trim() || 'user@velocity.ai',
      userId: userId.trim() || 'velocity_user',
      defaultLanguage,
      preferredVoice,
      textSize,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);
  }

  async function handleSignOutClick() {
    await signOutUser(user?.accessToken);
    onSignOut();
    onNavigate('auth');
  }

  const initials = (fullName || email || 'V')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col">
      {/* Clean Header */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-outline">
        <div className="max-w-3xl mx-auto px-page-margin sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-2 min-h-[48px] px-3 py-2 rounded-md bg-surface text-on-surface border border-outline-strong hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-md">Back to Chat Workspace</span>
          </button>

          <h1 className="font-title text-title-lg text-on-background shrink-0">
            My Profile
          </h1>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-page-margin sm:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Profile Identity Card */}
        <article className="bg-surface border border-outline-strong rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-16 h-16 rounded-full bg-primary-container border-2 border-primary text-primary font-display text-headline-md flex items-center justify-center shrink-0">
              {initials || 'V'}
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-on-surface">
                {fullName || 'Velocity User'}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-body-md text-on-surface-muted">{email}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    verified
                  </span>
                  <span className="font-label text-label-sm">Active Profile</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fullNameRef.current?.focus()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-md bg-surface text-on-surface border border-outline-strong hover:bg-surface-container hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              edit
            </span>
            <span className="font-label text-label-lg">Edit Profile</span>
          </button>
        </article>

        {/* Editable Personal Information & Accessibility Preferences Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-outline-strong rounded-xl p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-outline pb-gutter-sm">
            <h3 className="font-title text-title-lg text-on-surface">
              Personal Information &amp; Accessibility Preferences
            </h3>
            {savedBanner && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-sm">Saved</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {/* Full Name Input */}
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">Full Name</span>
              <input
                ref={fullNameRef}
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
              />
            </label>

            {/* Email Address Field */}
            <label className="flex flex-col gap-2">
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
                  className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
                />
              </div>
            </label>

            {/* Default Output Language Dropdown */}
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                Default Output Language
              </span>
              <select
                value={defaultLanguage}
                onChange={(e) => {
                  const nextLang = e.target.value;
                  setDefaultLanguage(nextLang);
                  setPreferredVoice(getBestVoiceForLanguage(nextLang));
                }}
                className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
              >
                <optgroup label="Featured Indian & Global">
                  {FEATURED_LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All Supported Languages">
                  {EXTRA_LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            {/* Preferred Voice Persona Selector */}
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                Preferred Voice Persona
              </span>
              <select
                value={preferredVoice}
                onChange={(e) => setPreferredVoice(e.target.value)}
                className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-body text-body-lg"
              >
                {VOICE_CATALOGUE.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.gender} · {v.locale})
                  </option>
                ))}
              </select>
            </label>

            {/* User ID (MinIO prefix) */}
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                User Storage ID (MinIO Folder Key)
              </span>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-mono text-mono-md"
              />
            </label>

            {/* Backend API URL (Helpful for Phone over Wi-Fi testing) */}
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                FastAPI Backend URL
              </span>
              <input
                type="url"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none font-mono text-mono-md"
              />
            </label>
          </div>

          {/* Default Text Display Size Toggle */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">
              Default Text Display Size
            </span>
            <div
              role="radiogroup"
              aria-label="Default Text Display Size"
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
            >
              <button
                type="button"
                onClick={() => setTextSize('normal')}
                className={`min-h-[48px] px-4 py-3 rounded-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  textSize === 'normal'
                    ? 'bg-primary-container text-on-primary-container border border-primary'
                    : 'bg-surface-container text-on-surface-muted border border-outline hover:border-outline-strong'
                }`}
              >
                <span className="font-label text-label-lg">Normal</span>
                <span className="font-label text-label-sm">Standard reading</span>
              </button>

              <button
                type="button"
                onClick={() => setTextSize('large')}
                className={`min-h-[48px] px-4 py-3 rounded-md flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  textSize === 'large'
                    ? 'bg-primary-container text-on-primary-container border border-primary'
                    : 'bg-surface-container text-on-surface-muted border border-outline hover:border-outline-strong'
                }`}
              >
                <span className="font-label text-label-lg">Large for Listener View</span>
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  check_circle
                </span>
              </button>
            </div>
          </div>

          {/* Form Actions: Save Changes & Cancel */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-gutter-sm border-t border-outline">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                save
              </span>
              <span className="font-label text-label-lg">Save Changes</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-md bg-surface text-on-surface border border-outline-strong hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Cancel</span>
            </button>
          </div>
        </form>

        {/* Compact Saved Translation Videos Summary Card */}
        <article className="bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <span className="w-12 h-12 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                video_library
              </span>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-title-lg text-on-surface">
                Saved Translation Videos
              </h3>
              <p className="font-body text-body-md text-on-surface-muted tabular-nums">
                {totalSavedClips} gesture video translation{totalSavedClips === 1 ? '' : 's'} in
                workspace{remoteStorageSummary ? ` • ${remoteStorageSummary}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-md bg-surface-container text-on-surface border border-outline-strong hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="font-label text-label-md">View in Workspace</span>
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </article>

        {/* Isolated Destructive Sign Out Action */}
        <div className="flex justify-start pt-gutter-xs pb-gutter-lg">
          <button
            type="button"
            onClick={handleSignOutClick}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md bg-error-container text-on-error-container border border-error hover:bg-error hover:text-on-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              logout
            </span>
            <span className="font-label text-label-lg">Sign Out</span>
          </button>
        </div>
      </main>
    </div>
  );
}
