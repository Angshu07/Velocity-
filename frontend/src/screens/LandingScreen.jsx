import React from 'react';
import VelocityLogo from '../components/VelocityLogo';

export default function LandingScreen({
  onNavigate,
  user,
  apiHealthy,
  onSpeakText,
  speakingId,
}) {
  const heroSampleText = 'আমি ডাক্তারের সাথে কথা বলতে চাই।';
  const isHeroSpeaking = speakingId === 'hero-sample';

  return (
    <div className="bg-background text-on-background font-body min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-outline">
        <div className="max-w-6xl mx-auto px-page-margin sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md py-1"
          >
            <VelocityLogo size="md" />
            <span className="font-title text-title-lg text-on-background">Velocity</span>
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#how-it-works"
              className="min-h-[48px] inline-flex items-center px-gutter-sm text-on-surface-muted hover:text-on-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">How It Works</span>
            </a>
            <a
              href="#accessibility"
              className="min-h-[48px] inline-flex items-center px-gutter-sm text-on-surface-muted hover:text-on-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Accessibility</span>
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
            <span
              title={apiHealthy ? 'FastAPI Backend Connected' : 'FastAPI Backend Offline'}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-label-sm font-label ${
                apiHealthy
                  ? 'bg-success-container text-on-success-container border-success/40'
                  : 'bg-surface-container text-on-surface-muted border-outline'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  apiHealthy ? 'bg-success' : 'bg-on-surface-muted'
                }`}
              />
              {apiHealthy ? 'API Online' : 'API Offline'}
            </span>

            {user?.email ? (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center justify-center min-h-[48px] px-2.5 sm:px-4 py-3 rounded-md bg-transparent text-on-surface font-label hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span className="font-label text-label-md">{user.fullName || 'My Profile'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="inline-flex items-center justify-center min-h-[48px] px-2.5 sm:px-4 py-3 rounded-md bg-transparent text-on-surface font-label hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span className="font-label text-label-md">Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 sm:px-5 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="font-label text-label-md">Start Translating</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-page-margin sm:px-gutter-lg py-section lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30">
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                accessibility_new
              </span>
              <span className="font-label text-label-sm">AI Assistive Communication</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background">
              Every Gesture Deserves a Clear Voice
            </h1>

            <p className="font-body text-body-lg text-on-surface-muted max-w-prose">
              Upload a short video of your hand gestures, body expressions, or lip movements from
              your phone gallery. Velocity translates your expression into clear text in your
              chosen language and speaks it aloud.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  play_arrow
                </span>
                <span className="font-label text-label-lg">Launch Translator</span>
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md bg-surface text-on-surface border border-outline-strong font-label hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  menu_book
                </span>
                <span className="font-label text-label-lg">How to Use Guide</span>
              </a>
            </div>
          </div>

          {/* Interactive UI Preview Card */}
          <div className="lg:col-span-6">
            <article className="bg-surface border border-outline-strong rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
              <div className="relative rounded-lg overflow-hidden border border-outline bg-surface-container h-56 flex flex-col items-center justify-center p-6 text-center">
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container border border-success/30">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-label-sm">Uploaded from Gallery</span>
                </span>

                <div className="w-16 h-16 rounded-full bg-primary-container border border-primary/40 text-primary flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                    sign_language
                  </span>
                </div>
                <p className="font-label text-label-lg text-on-surface">
                  Gesture &amp; Lip Expression Video Clip
                </p>
                <p className="font-body text-body-md text-on-surface-muted mt-1">
                  Hand shape • Body posture • Lip movement analyzed
                </p>

                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-sm bg-background/90 text-on-background border border-outline font-mono text-mono-md tabular-nums">
                  0:07
                </span>
              </div>

              {/* AI Translation Output */}
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30">
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      auto_awesome
                    </span>
                    <span className="font-label text-label-sm">
                      AI Translated Output • Bengali
                    </span>
                  </span>

                  {isHeroSpeaking && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container">
                      <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                      <span className="font-label text-label-sm">Speaking</span>
                    </span>
                  )}
                </div>

                <p className="font-output text-output-lg-mobile sm:text-headline-lg text-on-surface">
                  {heroSampleText}
                </p>
                <p className="font-body text-body-md text-on-surface-muted">
                  &ldquo;I would like to speak with the doctor.&rdquo;
                </p>
              </div>

              {/* Interactive Speak Aloud Button */}
              <footer className="pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText('hero-sample', heroSampleText, 'bn-IN-TanishaaNeural', 'bn-IN')
                  }
                  className="inline-flex items-center justify-center gap-3 min-h-[48px] px-5 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    {isHeroSpeaking ? 'stop_circle' : 'volume_up'}
                  </span>
                  <span className="font-label text-label-lg">
                    {isHeroSpeaking ? 'Speaking...' : 'Speak Aloud'}
                  </span>
                  <span className="flex items-center gap-1 h-4" aria-hidden="true">
                    {[0, 1, 2, 3].map((idx) => (
                      <span
                        key={idx}
                        style={{ animationDelay: `${idx * 0.12}s` }}
                        className={`w-1 rounded-full bg-on-primary ${
                          idx % 2 === 0 ? 'h-2.5' : 'h-4'
                        } ${isHeroSpeaking ? 'wave-bar-active' : ''}`}
                      />
                    ))}
                  </span>
                </button>
                <span className="font-label text-label-md text-on-surface-muted">
                  Voice: Tanishaa (bn-IN)
                </span>
              </footer>
            </article>
          </div>
        </section>

        {/* 4 Simple Steps User Guide Section */}
        <section id="how-it-works" className="border-t border-outline bg-surface/40">
          <div className="max-w-6xl mx-auto px-page-margin sm:px-gutter-lg py-section">
            <div className="flex flex-col gap-gutter-sm mb-gutter-xl max-w-2xl">
              <h2 className="font-headline text-headline-lg text-on-background">
                How to Use Velocity — 4 Simple Steps
              </h2>
              <p className="font-body text-body-lg text-on-surface-muted">
                Designed so you can record on your phone, upload from gallery, translate, and speak
                in seconds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
              <article className="h-full bg-surface text-on-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      video_library
                    </span>
                  </span>
                  <span className="font-mono text-mono-md text-on-surface-muted tabular-nums">
                    STEP 1
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Select Video from Gallery
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Record a quick video on your phone showing your hand gestures, body expressions,
                  or lip movements, then upload it from your gallery.
                </p>
              </article>

              <article className="h-full bg-surface text-on-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      translate
                    </span>
                  </span>
                  <span className="font-mono text-mono-md text-on-surface-muted tabular-nums">
                    STEP 2
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Choose Language &amp; Voice
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Pick the language (Bengali, Hindi, English, Tamil, Telugu, etc.) and Male/Female
                  voice you want.
                </p>
              </article>

              <article className="h-full bg-surface text-on-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      auto_awesome
                    </span>
                  </span>
                  <span className="font-mono text-mono-md text-on-surface-muted tabular-nums">
                    STEP 3
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Verify AI Text Translation
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Velocity AI converts your video into clear, accurate text in your chosen language
                  so you can verify your exact meaning.
                </p>
              </article>

              <article className="h-full bg-surface text-on-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      record_voice_over
                    </span>
                  </span>
                  <span className="font-mono text-mono-md text-on-surface-muted tabular-nums">
                    STEP 4
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Tap Voice to Speak &amp; Show
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Press the Voice button beside the text so Velocity speaks your message clearly
                  aloud and displays it large to the person in front of you.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Minimal 3-Column Capability Strip */}
        <section id="accessibility" className="border-t border-outline">
          <div className="max-w-6xl mx-auto px-page-margin sm:px-gutter-lg py-section grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <span className="w-10 h-10 shrink-0 rounded-md bg-surface-container border border-outline flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  sign_language
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-on-background">
                  Multimodal Gesture &amp; Lip AI
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Understands hand signs, facial expressions, posture, and lip movements together.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md">
              <span className="w-10 h-10 shrink-0 rounded-md bg-surface-container border border-outline flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  language
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-on-background">300+ Languages</h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Translate instantly into Bengali, Hindi, Tamil, Telugu, Marathi, English, and
                  global languages.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-gutter-md">
              <span className="w-10 h-10 shrink-0 rounded-md bg-surface-container border border-outline flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  graphic_eq
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-on-background">
                  Natural Indian &amp; Global Voices
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Clear, warm Male and Female AI speech audio tuned for real-world conversations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="border-t border-outline bg-background">
        <div className="max-w-6xl mx-auto px-page-margin sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-lg text-on-background">Velocity</span>
            <span className="font-body text-body-md text-on-surface-muted">
              Assistive AI Voice Platform
            </span>
          </div>
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="min-h-[48px] inline-flex items-center text-on-surface-muted hover:text-on-background"
            >
              <span className="font-label text-label-md">Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="min-h-[48px] inline-flex items-center text-on-surface-muted hover:text-on-background"
            >
              <span className="font-label text-label-md">Translator</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[48px] inline-flex items-center text-on-surface-muted hover:text-on-background"
            >
              <span className="font-label text-label-md">Profile</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
