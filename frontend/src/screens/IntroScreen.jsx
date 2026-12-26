import React, { useEffect, useState } from 'react';
import VelocityLogo from '../components/VelocityLogo';

const STORY_BEATS = [
  {
    step: '01',
    tag: 'Natural Expression',
    headline: 'Your hands and expressions already speak.',
    copy: 'Record a short video from your phone showing your gestures, posture, or lip movements — no special training required.',
  },
  {
    step: '02',
    tag: 'Clear Translation',
    headline: 'Every meaning turns into readable words.',
    copy: 'Verify your message in Bengali, Hindi, English, Tamil, or 300+ languages right on your screen.',
  },
  {
    step: '03',
    tag: 'Heard Everywhere',
    headline: 'One tap gives your message a clear voice.',
    copy: 'Play natural speech aloud or expand full-screen so anyone in front of you understands immediately.',
  },
];

export default function IntroScreen({ onContinue }) {
  const [activeBeatIndex, setActiveBeatIndex] = useState(0);

  // Gently cycle through the 3 story beats in a loop without ever forcing navigation
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBeatIndex((prev) => (prev + 1) % STORY_BEATS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const beat = STORY_BEATS[activeBeatIndex];

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col justify-between p-page-margin sm:p-gutter-lg border-t-4 border-primary">
      {/* Top Minimal Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between pt-2 editorial-reveal">
        <div className="inline-flex items-center gap-2.5">
          <VelocityLogo size="md" />
          <span className="font-title text-title-lg text-on-background tracking-tight">
            Velocity
          </span>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-surface text-on-surface-muted hover:text-on-surface border border-outline-strong hover:border-primary font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>Sign In</span>
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </header>

      {/* Center Editorial Stage */}
      <main className="max-w-2xl w-full mx-auto my-auto py-8 flex flex-col items-start gap-gutter-lg">
        {/* Organic Breathing Brand Emblem + Kinetic Bars */}
        <div className="flex items-center gap-4 editorial-reveal">
          <div className="w-16 h-16 rounded-2xl bg-surface-container border border-outline-strong flex items-center justify-center text-primary organic-breathe shadow-sm">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 12V10M8 15V7M12 18V4M16 14V8M20 12V10"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex flex-col">
            <span className="font-mono text-label-sm uppercase tracking-widest text-primary">
              Assistive Communication
            </span>
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-background">
              Velocity
            </h1>
          </div>
        </div>

        {/* Dynamic Story Beat Card */}
        <article
          key={activeBeatIndex}
          className="w-full bg-surface border border-outline-strong rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md beat-slide"
        >
          <div className="flex items-center justify-between gap-2 border-b border-outline pb-3">
            <span className="inline-flex items-center gap-2 font-mono text-label-md text-primary">
              <span>{beat.step}</span>
              <span className="text-outline-strong">/</span>
              <span className="font-label text-on-surface">{beat.tag}</span>
            </span>

            <div className="flex items-center gap-1 h-4" aria-hidden="true">
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  style={{ animationDelay: `${idx * 0.14}s` }}
                  className="w-1 h-3.5 rounded-full bg-primary wave-bar-active"
                />
              ))}
            </div>
          </div>

          <h2 className="font-headline text-headline-md sm:text-headline-lg text-on-surface leading-snug">
            {beat.headline}
          </h2>
          <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
            {beat.copy}
          </p>
        </article>

        {/* Interactive Step Switcher Dots */}
        <div className="w-full flex items-center justify-between editorial-reveal-delay-1">
          <div className="flex items-center gap-2">
            {STORY_BEATS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View step ${idx + 1}: ${item.tag}`}
                onClick={() => setActiveBeatIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-state-change ${
                  idx === activeBeatIndex
                    ? 'w-8 bg-primary'
                    : 'w-2.5 bg-outline-strong hover:bg-on-surface-muted'
                }`}
              />
            ))}
          </div>

          <span className="font-mono text-label-sm text-on-surface-muted">
            {activeBeatIndex + 1} / {STORY_BEATS.length}
          </span>
        </div>

        {/* User-Controlled Entry Action */}
        <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm editorial-reveal-delay-2">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span>Continue to Sign In / Create Account</span>
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto flex items-center justify-between text-label-sm font-label text-on-surface-muted pb-2">
        <span>Velocity</span>
        <span>Every gesture deserves a clear voice</span>
      </footer>
    </div>
  );
}
