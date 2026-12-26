import React, { useEffect, useRef, useState } from 'react';
import VelocityLogo from '../components/VelocityLogo';
import {
  EXTRA_LANGUAGES,
  FEATURED_LANGUAGES,
  VOICE_CATALOGUE,
  getBestVoiceForLanguage,
  getLanguageMeta,
  getVoiceMeta,
} from '../data/languagesAndVoices';
import {
  getPresignedVideoUrl,
  getUserData,
  translateUploadedVideo,
  uploadVideoFile,
} from '../lib/api';

function formatDuration(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WorkspaceScreen({
  onNavigate,
  user,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onAddTurn,
  onUpdateTurn,
  targetLanguage,
  onChangeLanguage,
  selectedVoice,
  onChangeVoice,
  apiHealthy,
  onRefreshHealth,
  onSpeakText,
  speakingId,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [listenerTurn, setListenerTurn] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Selected video file state before clicking Translate
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');
  const [pendingDuration, setPendingDuration] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [bannerError, setBannerError] = useState('');

  // History presigned URL expiration time (seconds) configurable by user
  const [expirySeconds, setExpirySeconds] = useState(3600);
  const [loadingPresignedId, setLoadingPresignedId] = useState(null);
  const [syncingHistory, setSyncingHistory] = useState(false);
  const [langPickerTurnId, setLangPickerTurnId] = useState(null);

  const fileInputRef = useRef(null);
  const threadEndRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];
  const langMeta = getLanguageMeta(targetLanguage);
  const voiceMeta = getVoiceMeta(selectedVoice);
  const isLargeText = user?.textSize === 'large';

  const indianLangs = FEATURED_LANGUAGES.filter((l) => l.group === 'Indian Languages');
  const globalLangs = FEATURED_LANGUAGES.filter((l) => l.group === 'Global Languages');

  const indianVoices = VOICE_CATALOGUE.filter((v) => v.group === 'Indian Voices');
  const englishVoices = VOICE_CATALOGUE.filter((v) => v.group === 'English Voices by Country');
  const intlVoices = VOICE_CATALOGUE.filter((v) => v.group === 'International Locales');

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.turns?.length]);

  function handleLanguageSelect(newLang) {
    onChangeLanguage(newLang);
    const currentGender = voiceMeta?.gender || 'Female';
    const recommendedVoice = getBestVoiceForLanguage(newLang, currentGender);
    onChangeVoice(recommendedVoice);
  }

  function handleFilePicked(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerError('');

    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPendingPreviewUrl(previewUrl);
    setPendingDuration('');

    // Probe duration cleanly
    const probeVideo = document.createElement('video');
    probeVideo.preload = 'metadata';
    probeVideo.onloadedmetadata = () => {
      setPendingDuration(formatDuration(probeVideo.duration));
    };
    probeVideo.src = previewUrl;
  }

  function clearPendingFile() {
    setPendingFile(null);
    setPendingDuration('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleTranslateSubmit() {
    if (!pendingFile) {
      setBannerError('Please select a gesture/expression video from your gallery first.');
      fileInputRef.current?.click();
      return;
    }

    setBannerError('');
    setIsProcessing(true);

    const activeUserId = (user?.userId || 'velocity_user').trim();
    const turnId = `turn_${Date.now()}`;
    const videoLocalUrl = pendingPreviewUrl;
    const fileToUpload = pendingFile;
    const clipDuration = pendingDuration || 'Video';

    onAddTurn(activeChat.id, {
      id: turnId,
      fileName: fileToUpload.name,
      fileSize: formatFileSize(fileToUpload.size),
      duration: clipDuration,
      videoUrl: videoLocalUrl,
      uploadStatus: 'uploading', // 'uploading' | 'uploaded' | 'error'
      translationStatus: 'translating', // 'translating' | 'done' | 'error'
      statusDetail: 'Uploading video to MinIO storage...',
      bareObjectName: fileToUpload.name,
      storedPath: '',
      language: targetLanguage,
      languageLabel: langMeta.shortLabel,
      voiceId: selectedVoice,
      translatedText: '',
      errorMessage: '',
      createdAt: new Date().toISOString(),
    });

    // Reset composer dock while keeping blob URL alive for the chat bubble player
    setPendingFile(null);
    setPendingPreviewUrl('');
    setPendingDuration('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    try {
      // Step 1: Upload video to /api/v1/Home/vidieo_upload
      const uploadRes = await uploadVideoFile(fileToUpload, activeUserId);

      onUpdateTurn(activeChat.id, turnId, {
        uploadStatus: 'uploaded',
        bareObjectName: uploadRes.bareObjectName,
        storedPath: uploadRes.storedPath,
        statusDetail: `Analyzing gestures & expressions with AI → ${langMeta.shortLabel}...`,
      });

      // Step 2: Translate video via /api/v1/Home/vidieo_translater
      const transRes = await translateUploadedVideo(
        uploadRes.bareObjectName,
        targetLanguage,
        activeUserId
      );

      onUpdateTurn(activeChat.id, turnId, {
        translationStatus: 'done',
        statusDetail: '',
        translatedText: transRes.translatedText || 'No translation text returned.',
        lockedSourceText: transRes.englishText || transRes.translatedText || '',
        englishNote:
          !targetLanguage.toLowerCase().startsWith('english') &&
          transRes.englishText &&
          transRes.englishText !== transRes.translatedText
            ? transRes.englishText
            : '',
        language: targetLanguage,
        languageLabel: langMeta.shortLabel,
      });
    } catch (err) {
      onUpdateTurn(activeChat.id, turnId, {
        uploadStatus: 'error',
        translationStatus: 'error',
        statusDetail: '',
        errorMessage:
          err?.message ||
          'Could not connect to FastAPI backend (http://localhost:8000). Make sure MinIO & FastAPI are running.',
      });
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleRetranslateTurn(turn, nextLangOverride = null) {
    if (!turn?.bareObjectName || isProcessing) return;
    const chosenLang = nextLangOverride || targetLanguage;
    const chosenMeta = getLanguageMeta(chosenLang);
    const activeUserId = (user?.userId || 'velocity_user').trim();
    const lockedSource = turn.lockedSourceText || turn.englishNote || turn.translatedText || '';

    if (nextLangOverride) {
      handleLanguageSelect(nextLangOverride);
      setLangPickerTurnId(null);
    }
    setIsProcessing(true);

    onUpdateTurn(activeChat.id, turn.id, {
      translationStatus: 'translating',
      statusDetail: `Translating this exact message to ${chosenMeta.shortLabel}...`,
      errorMessage: '',
    });

    try {
      const transRes = await translateUploadedVideo(
        turn.bareObjectName,
        chosenLang,
        activeUserId,
        lockedSource
      );
      onUpdateTurn(activeChat.id, turn.id, {
        translationStatus: 'done',
        statusDetail: '',
        translatedText: transRes.translatedText || turn.translatedText,
        lockedSourceText: lockedSource || transRes.englishText || turn.translatedText,
        englishNote:
          !chosenLang.toLowerCase().startsWith('english') &&
          (lockedSource || transRes.englishText) &&
          (lockedSource || transRes.englishText) !== transRes.translatedText
            ? lockedSource || transRes.englishText
            : '',
        language: chosenLang,
        languageLabel: chosenMeta.shortLabel,
      });
    } catch (err) {
      onUpdateTurn(activeChat.id, turn.id, {
        translationStatus: 'error',
        statusDetail: '',
        errorMessage:
          err?.message ||
          'Re-translation failed. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  }

  function handleCopyText(turnId, text) {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedId(turnId);
    setTimeout(() => setCopiedId(null), 1600);
  }

  async function handleLoadPresignedVideo(turn) {
    const activeUserId = (user?.userId || 'velocity_user').trim();
    const objectKey =
      turn.storedPath ||
      (turn.bareObjectName ? `${activeUserId}/${turn.bareObjectName}` : '');
    if (!objectKey) return;

    setLoadingPresignedId(turn.id);
    setBannerError('');
    try {
      const res = await getPresignedVideoUrl(objectKey, Number(expirySeconds) || 3600);
      if (res.url) {
        onUpdateTurn(activeChat.id, turn.id, {
          videoUrl: res.url,
          presignedUrl: res.url,
          presignedExpiry: Number(expirySeconds) || 3600,
        });
      }
    } catch (err) {
      setBannerError(err?.message || 'Could not generate temporary video URL from MinIO.');
    } finally {
      setLoadingPresignedId(null);
    }
  }

  async function handleSyncBackendHistory() {
    const activeUserId = (user?.userId || 'velocity_user').trim();
    setSyncingHistory(true);
    setBannerError('');
    try {
      const res = await getUserData(activeUserId);
      const rawData = res?.user_data;
      if (Array.isArray(rawData) && rawData.length > 0) {
        rawData.forEach((item, idx) => {
          const fileName = item?.vidieo_id || (item?.object_name || '').split('/').pop() || `clip_${idx + 1}.mp4`;
          const translatedText = item?.translated_text || 'Saved video clip';
          const alreadyExists = chats.some((c) =>
            (c.turns || []).some((t) => t.bareObjectName === fileName)
          );
          if (!alreadyExists) {
            onAddTurn(activeChat.id, {
              id: `turn_hist_${Date.now()}_${idx}`,
              fileName,
              fileSize: item?.size ? formatFileSize(item.size) : 'Saved',
              duration: 'History',
              videoUrl: '',
              uploadStatus: 'uploaded',
              translationStatus: 'done',
              bareObjectName: fileName,
              storedPath: item?.object_name || `${activeUserId}/${fileName}`,
              language: targetLanguage,
              languageLabel: langMeta.shortLabel,
              voiceId: selectedVoice,
              translatedText,
              createdAt: item?.timestamp || new Date().toISOString(),
            });
          }
        });
      } else if (rawData && rawData !== 'None' && !Array.isArray(rawData)) {
        const vidMatch = String(rawData).match(/vidieo_id['"]:\s*['"]([^'"]+)['"]/i);
        const txtMatch = String(rawData).match(/translated_text['"]:\s*['"]([^'"]+)['"]/i);
        const fileName = vidMatch?.[1] || 'saved_history_clip.mp4';
        const translatedText = txtMatch?.[1] || String(rawData);

        const alreadyExists = chats.some((c) =>
          (c.turns || []).some((t) => t.bareObjectName === fileName)
        );
        if (!alreadyExists) {
          onAddTurn(activeChat.id, {
            id: `turn_hist_${Date.now()}`,
            fileName,
            fileSize: 'History',
            duration: 'Saved',
            videoUrl: '',
            uploadStatus: 'uploaded',
            translationStatus: 'done',
            bareObjectName: fileName,
            storedPath: `${activeUserId}/${fileName}`,
            language: targetLanguage,
            languageLabel: langMeta.shortLabel,
            voiceId: selectedVoice,
            translatedText,
            createdAt: new Date().toISOString(),
          });
        }
      }
    } catch (err) {
      setBannerError(err?.message || 'Could not fetch past user history from backend.');
    } finally {
      setSyncingHistory(false);
    }
  }

  const initials = (user?.fullName || user?.email || 'VU')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <div className="bg-background text-on-background font-body h-screen overflow-hidden flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Left Fixed Sidebar (Slide-out drawer on mobile, fixed full-height on desktop) */}
      <aside
        aria-label="Translation history and navigation"
        className={`fixed inset-y-0 left-0 z-50 w-72 shrink-0 lg:static lg:translate-x-0 lg:flex h-screen bg-surface border-r border-outline flex flex-col justify-between p-gutter-md transition-transform duration-surface-enter ease-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-md overflow-y-auto">
          {/* Sidebar Brand & Mobile Close */}
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex items-center gap-2 min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
            >
              <VelocityLogo size="sm" />
              <span className="font-title text-title-lg text-on-surface">Velocity</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* + New Chat Button (Electric Teal outline) */}
          <button
            type="button"
            onClick={() => {
              onNewChat();
              setSidebarOpen(false);
            }}
            className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-4 py-3 rounded-md bg-transparent border border-primary text-primary hover:bg-primary-container font-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">New Chat</span>
          </button>

          {/* Quick Steps Guide Helper Button */}
          <button
            type="button"
            onClick={() => {
              setGuideOpen(true);
              setSidebarOpen(false);
            }}
            className="inline-flex items-center gap-2.5 w-full min-h-[48px] px-3 py-2.5 rounded-md bg-surface-container text-on-surface border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
              help
            </span>
            <span className="font-label text-label-md">Quick Steps Guide</span>
          </button>

          {/* Recent Translations History List */}
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm">
            <div className="flex items-center justify-between px-2 pb-1">
              <span className="font-label text-label-sm text-on-surface-muted">
                Recent Translations
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleSyncBackendHistory}
                  disabled={syncingHistory}
                  title="Sync saved user history from backend (/get_user_data)"
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-label bg-surface-container text-primary border border-outline hover:border-primary"
                >
                  <span
                    className={`material-symbols-outlined text-xs ${
                      syncingHistory ? 'animate-spin' : ''
                    }`}
                  >
                    sync
                  </span>
                  Sync
                </button>
                <button
                  type="button"
                  onClick={onRefreshHealth}
                  title="Refresh Backend API Status"
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-label ${
                    apiHealthy
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-surface-container text-on-surface-muted'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      apiHealthy ? 'bg-success' : 'bg-error'
                    }`}
                  />
                  {apiHealthy ? 'Live' : 'Offline'}
                </button>
              </div>
            </div>

            {chats.map((chat) => {
              const isActive = chat.id === activeChat?.id;
              return (
                <div
                  key={chat.id}
                  className={`group flex items-center justify-between gap-1 min-h-[48px] px-3 py-2 rounded-md transition-colors duration-state-change ${
                    isActive
                      ? 'bg-surface-container border border-outline-strong text-on-surface'
                      : 'bg-transparent hover:bg-surface-container text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChat(chat.id);
                      setSidebarOpen(false);
                    }}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left focus-visible:outline-none"
                  >
                    <span
                      className={`material-symbols-outlined text-lg shrink-0 ${
                        isActive ? 'text-primary' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {isActive ? 'chat_bubble' : 'chat_bubble_outline'}
                    </span>
                    <span className="font-label text-label-md truncate">{chat.title}</span>
                  </button>

                  {chats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteChat(chat.id)}
                      aria-label={`Delete ${chat.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-7 h-7 inline-flex items-center justify-center rounded text-on-surface-muted hover:text-error transition-opacity"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom User Profile Mini-Card */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="mt-gutter-md flex items-center justify-between gap-3 min-h-[48px] w-full p-2.5 rounded-lg bg-surface-container border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-primary-container border border-primary/50 text-primary font-title text-label-lg flex items-center justify-center shrink-0">
              {initials || 'V'}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-surface truncate">
                {user?.fullName || 'Velocity User'}
              </span>
              <span className="font-body text-label-sm text-on-surface-muted truncate">
                {user?.email || 'Tap to set profile'}
              </span>
            </div>
          </div>
          <span
            className="material-symbols-outlined text-lg text-on-surface-muted shrink-0"
            aria-hidden="true"
          >
            settings
          </span>
        </button>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 h-screen flex flex-col overflow-hidden">
        {/* Top Workspace Bar */}
        <header className="shrink-0 z-20 bg-background/95 backdrop-blur border-b border-outline px-page-margin sm:px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-md bg-surface text-on-surface border border-outline hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                menu
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              aria-label="Back to Home"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-md bg-surface text-on-surface-muted hover:text-on-surface border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-md hidden sm:inline">Back</span>
            </button>
            <h1 className="font-title text-title-lg text-on-background truncate">
              {activeChat?.title || 'New Translation Chat'}
            </h1>
          </div>

          {/* Language & Voice Pill Dropdowns */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <label className="inline-flex items-center gap-1.5 min-h-[48px] px-3.5 rounded-full bg-surface border border-outline-strong text-on-surface focus-within:ring-2 focus-within:ring-primary">
              <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                translate
              </span>
              <span className="sr-only">Translate To</span>
              <select
                id="topLangSelect"
                value={targetLanguage}
                onChange={(e) => handleLanguageSelect(e.target.value)}
                className="bg-transparent border-0 text-on-surface font-label text-label-md focus:outline-none focus:ring-0 py-1 pr-2 cursor-pointer max-w-[210px] sm:max-w-[240px]"
              >
                <optgroup label="Indian Languages" className="bg-surface text-on-surface">
                  {indianLangs.map((lang) => (
                    <option
                      key={lang.value}
                      value={lang.value}
                      className="bg-surface text-on-surface"
                    >
                      Translate To: {lang.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Global Languages" className="bg-surface text-on-surface">
                  {globalLangs.map((lang) => (
                    <option
                      key={lang.value}
                      value={lang.value}
                      className="bg-surface text-on-surface"
                    >
                      Translate To: {lang.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All 300+ Supported Languages" className="bg-surface text-on-surface">
                  {EXTRA_LANGUAGES.map((lang) => (
                    <option
                      key={lang.value}
                      value={lang.value}
                      className="bg-surface text-on-surface"
                    >
                      Translate To: {lang.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            <label className="inline-flex items-center gap-1.5 min-h-[48px] px-3.5 rounded-full bg-surface border border-outline-strong text-on-surface focus-within:ring-2 focus-within:ring-primary">
              <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                record_voice_over
              </span>
              <span className="sr-only">Voice</span>
              <select
                value={selectedVoice}
                onChange={(e) => onChangeVoice(e.target.value)}
                className="bg-transparent border-0 text-on-surface font-label text-label-md focus:outline-none focus:ring-0 py-1 pr-2 cursor-pointer max-w-[210px] sm:max-w-[250px]"
              >
                <optgroup label="Indian Voices (Female & Male)" className="bg-surface text-on-surface">
                  {indianVoices.map((v) => (
                    <option key={v.id} value={v.id} className="bg-surface text-on-surface">
                      Voice: {v.name} ({v.gender} · {v.locale})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="English Voices by Country" className="bg-surface text-on-surface">
                  {englishVoices.map((v) => (
                    <option key={v.id} value={v.id} className="bg-surface text-on-surface">
                      Voice: {v.name} ({v.gender} · {v.locale})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="International Voices" className="bg-surface text-on-surface">
                  {intlVoices.map((v) => (
                    <option key={v.id} value={v.id} className="bg-surface text-on-surface">
                      Voice: {v.name} ({v.gender})
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          </div>
        </header>

        {/* Center Conversation Thread (Scrolls independently while sidebar & composer stay fixed) */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl w-full mx-auto px-page-margin sm:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
          {/* Compact 3-Step Visual Hint Chip Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 py-2 px-3 rounded-lg bg-surface/70 border border-outline">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface">
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">
                video_library
              </span>
              <span className="font-label text-label-sm">1. Upload Video</span>
            </span>
            <span
              className="material-symbols-outlined text-sm text-on-surface-muted"
              aria-hidden="true"
            >
              arrow_forward
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface">
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">
                fact_check
              </span>
              <span className="font-label text-label-sm">2. Verify Text</span>
            </span>
            <span
              className="material-symbols-outlined text-sm text-on-surface-muted"
              aria-hidden="true"
            >
              arrow_forward
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface">
              <span className="material-symbols-outlined text-sm text-success" aria-hidden="true">
                volume_up
              </span>
              <span className="font-label text-label-sm">3. Tap Speak Aloud</span>
            </span>
          </div>

          {/* Empty State for a Fresh Chat */}
          {(!activeChat?.turns || activeChat.turns.length === 0) && (
            <div className="my-auto py-8 flex flex-col items-center text-center gap-gutter-md">
              <div className="w-16 h-16 rounded-xl bg-primary-container border border-primary/40 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                  sign_language
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Ready to Translate Your Expression
              </h2>
              <p className="font-body text-body-lg text-on-surface-muted max-w-lg">
                Tap <strong className="text-on-surface">Upload Video from Gallery</strong> below to
                select a gesture, body-expression, or lip-movement video from your phone or device,
                then tap <strong className="text-primary">Translate Video</strong>.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-surface border border-primary text-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  video_library
                </span>
                <span>Select Video from Gallery</span>
              </button>
            </div>
          )}

          {/* Conversation Turns */}
          {activeChat?.turns?.map((turn) => {
            const isTurnSpeaking = speakingId === turn.id;
            const turnVoiceMeta = getVoiceMeta(turn.voiceId || selectedVoice);

            return (
              <React.Fragment key={turn.id}>
                {/* User Message Bubble (Right-Aligned Uploaded Video Card) */}
                <div className="flex justify-end">
                  <article className="max-w-xs sm:max-w-sm w-full bg-surface-container border border-outline-strong rounded-xl p-3 flex flex-col gap-2">
                    <div className="relative rounded-lg overflow-hidden bg-background border border-outline">
                      {turn.videoUrl ? (
                        <video
                          src={turn.videoUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full max-h-56 object-contain bg-black"
                        />
                      ) : (
                        <div className="w-full h-36 flex flex-col items-center justify-center gap-1 text-on-surface-muted">
                          <span
                            className="material-symbols-outlined text-3xl text-primary"
                            aria-hidden="true"
                          >
                            movie
                          </span>
                          <span className="font-label text-label-sm">{turn.fileName}</span>
                        </div>
                      )}
                      {turn.duration && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-background/90 text-on-background border border-outline font-mono text-label-sm tabular-nums pointer-events-none">
                          {turn.duration}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="font-label text-label-sm text-on-surface-muted truncate">
                        {turn.fileName}
                        {turn.fileSize ? ` · ${turn.fileSize}` : ''}
                      </span>

                      {turn.uploadStatus === 'uploading' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container shrink-0">
                          <span className="material-symbols-outlined text-sm animate-spin">
                            progress_activity
                          </span>
                          <span className="font-label text-label-sm">Uploading</span>
                        </span>
                      )}
                      {turn.uploadStatus === 'uploaded' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container shrink-0">
                          <span className="material-symbols-outlined text-sm" aria-hidden="true">
                            check_circle
                          </span>
                          <span className="font-label text-label-sm">Uploaded</span>
                        </span>
                      )}
                      {turn.uploadStatus === 'error' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container shrink-0">
                          <span className="material-symbols-outlined text-sm" aria-hidden="true">
                            warning
                          </span>
                          <span className="font-label text-label-sm">Failed</span>
                        </span>
                      )}
                    </div>

                    {/* History Video Link Generator (Presigned URL + User-Chosen Expiration Time) */}
                    {(turn.storedPath || turn.bareObjectName) && (
                      <div className="pt-1.5 border-t border-outline flex flex-wrap items-center justify-between gap-1.5 px-1">
                        <select
                          aria-label="Video link active duration"
                          value={expirySeconds}
                          onChange={(e) => setExpirySeconds(Number(e.target.value))}
                          className="bg-background border border-outline rounded px-2 py-1 text-[11px] font-label text-on-surface-muted focus:outline-none focus:border-primary"
                        >
                          <option value={300}>Link active: 5 min</option>
                          <option value={1800}>Link active: 30 min</option>
                          <option value={3600}>Link active: 1 hour</option>
                          <option value={86400}>Link active: 24 hours</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleLoadPresignedVideo(turn)}
                          disabled={loadingPresignedId === turn.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-background border border-outline-strong hover:border-primary text-[11px] font-label text-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs" aria-hidden="true">
                            link
                          </span>
                          {loadingPresignedId === turn.id
                            ? 'Loading...'
                            : turn.presignedUrl
                            ? 'Refresh Video Link'
                            : 'Load History Video'}
                        </button>
                      </div>
                    )}
                  </article>
                </div>

                {/* Velocity AI Translation Card (Left-Aligned, High-Contrast) */}
                <div className="flex justify-start">
                  <article className="w-full bg-surface border border-outline-strong rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
                    <header className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30">
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          auto_awesome
                        </span>
                        <span className="font-label text-label-sm">
                          AI Translated Output • {turn.languageLabel || langMeta.shortLabel}
                        </span>
                      </span>

                      {isTurnSpeaking && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container">
                          <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                          <span className="font-label text-label-sm">Speaking aloud</span>
                        </span>
                      )}
                    </header>

                    {turn.translationStatus === 'translating' && (
                      <div className="py-4 flex items-center gap-3 text-on-surface-muted">
                        <span className="material-symbols-outlined text-2xl text-primary animate-spin">
                          progress_activity
                        </span>
                        <span className="font-body text-body-lg">
                          {turn.statusDetail || 'Translating your video with Velocity AI...'}
                        </span>
                      </div>
                    )}

                    {turn.translationStatus === 'error' && (
                      <div className="p-4 rounded-lg bg-error-container text-on-error-container border border-error/40 flex flex-col gap-2">
                        <div className="flex items-center gap-2 font-label text-label-lg">
                          <span className="material-symbols-outlined text-xl" aria-hidden="true">
                            error
                          </span>
                          <span>Translation Error</span>
                        </div>
                        <p className="font-body text-body-md">{turn.errorMessage}</p>
                      </div>
                    )}

                    {turn.translationStatus === 'done' && (
                      <>
                        {/* Extra-Large Legible Translated Text + Dedicated Speak Aloud Button */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
                          <div className="flex flex-col gap-2 min-w-0">
                            <p
                              className={`font-output text-on-surface break-words ${
                                isLargeText
                                  ? 'text-display-lg-mobile md:text-display-lg'
                                  : 'text-output-lg-mobile md:text-output-lg'
                              }`}
                            >
                              {turn.translatedText}
                            </p>
                            {turn.englishNote && (
                              <p className="font-body text-body-lg text-on-surface-muted">
                                &ldquo;{turn.englishNote}&rdquo;
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onSpeakText(
                                turn.id,
                                turn.translatedText,
                                selectedVoice,
                                turnVoiceMeta.locale
                              )
                            }
                            className="shrink-0 inline-flex items-center justify-center gap-3 min-h-[56px] px-6 py-3.5 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                          >
                            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                              {isTurnSpeaking ? 'stop_circle' : 'volume_up'}
                            </span>
                            <span className="font-label text-label-lg">
                              {isTurnSpeaking ? 'Speaking...' : 'Speak Aloud'}
                            </span>
                            <span className="flex items-center gap-1 h-4" aria-hidden="true">
                              {[0, 1, 2].map((idx) => (
                                <span
                                  key={idx}
                                  style={{ animationDelay: `${idx * 0.12}s` }}
                                  className={`w-1 rounded-full bg-on-primary ${
                                    idx === 1 ? 'h-4' : 'h-2.5'
                                  } ${isTurnSpeaking ? 'wave-bar-active' : ''}`}
                                />
                              ))}
                            </span>
                          </button>
                        </div>

                        {/* Secondary Actions: Full-Screen Display, Copy Text, Re-Translate Language */}
                        <footer className="pt-gutter-sm border-t border-outline flex flex-wrap items-center gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => setListenerTurn(turn)}
                            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-md bg-surface-container text-on-surface border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                          >
                            <span className="material-symbols-outlined text-xl" aria-hidden="true">
                              open_in_full
                            </span>
                            <span className="font-label text-label-md">
                              Full-Screen Display for Listener
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyText(turn.id, turn.translatedText)}
                            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-md bg-surface-container text-on-surface border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                          >
                            <span className="material-symbols-outlined text-xl" aria-hidden="true">
                              {copiedId === turn.id ? 'check' : 'content_copy'}
                            </span>
                            <span className="font-label text-label-md">
                              {copiedId === turn.id ? 'Copied!' : 'Copy Text'}
                            </span>
                          </button>

                          {turn.bareObjectName && turn.language !== targetLanguage && (
                            <button
                              type="button"
                              onClick={() => handleRetranslateTurn(turn)}
                              disabled={isProcessing}
                              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-md bg-primary-container text-on-primary-container border border-primary/50 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                                translate
                              </span>
                              <span className="font-label text-label-md">
                                Translate to {langMeta.shortLabel}
                              </span>
                            </button>
                          )}

                          <div className="relative inline-flex items-center">
                            <button
                              type="button"
                              onClick={() =>
                                setLangPickerTurnId((prev) => (prev === turn.id ? null : turn.id))
                              }
                              className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-md bg-surface-container text-on-surface border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                                language
                              </span>
                              <span className="font-label text-label-md">Change Language</span>
                            </button>

                            {langPickerTurnId === turn.id && (
                              <select
                                aria-label="Choose language for this message"
                                defaultValue=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleRetranslateTurn(turn, e.target.value);
                                  }
                                }}
                                className="ml-2 min-h-[48px] px-3 py-2 rounded-md bg-surface-container text-on-surface border border-primary font-label text-label-md focus:outline-none cursor-pointer"
                              >
                                <option value="" disabled>
                                  Pick language...
                                </option>
                                {FEATURED_LANGUAGES.map((l) => (
                                  <option key={l.value} value={l.value}>
                                    {l.label}
                                  </option>
                                ))}
                                {EXTRA_LANGUAGES.map((l) => (
                                  <option key={l.value} value={l.value}>
                                    {l.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </footer>
                      </>
                    )}
                  </article>
                </div>
              </React.Fragment>
            );
          })}

          <div ref={threadEndRef} />
          </div>
        </main>

        {/* Bottom Composer / Upload Bar (Thumb-friendly mobile dock) */}
        <div className="shrink-0 z-20 bg-background/95 backdrop-blur border-t border-outline px-page-margin sm:px-gutter-lg py-gutter-md">
          <div className="max-w-4xl mx-auto bg-surface border border-outline-strong rounded-xl p-3 flex flex-col gap-3">
            {bannerError && (
              <div className="px-3 py-2 rounded-md bg-error-container text-on-error-container border border-error/40 font-body text-body-md flex items-center justify-between gap-2">
                <span>{bannerError}</span>
                <button
                  type="button"
                  onClick={() => setBannerError('')}
                  aria-label="Dismiss message"
                  className="text-on-error-container"
                >
                  <span className="material-symbols-outlined text-base">close</span>
                </button>
              </div>
            )}

            {/* Live Video Preview before Uploading when selected from Gallery */}
            {pendingFile && (
              <div className="flex items-center gap-3 p-2 rounded-lg bg-surface-container border border-outline">
                {pendingPreviewUrl && (
                  <video
                    src={pendingPreviewUrl}
                    muted
                    playsInline
                    className="w-20 h-14 rounded object-cover bg-black border border-outline shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-label text-label-md text-on-surface truncate">
                    {pendingFile.name}
                  </p>
                  <p className="font-mono text-label-sm text-on-surface-muted">
                    {pendingDuration ? `${pendingDuration} · ` : ''}
                    {formatFileSize(pendingFile.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearPendingFile}
                  aria-label="Remove selected video"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-surface-muted text-on-surface-muted hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            )}

            {/* Status & Active Language / Voice Summary Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline text-on-surface-muted">
                <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">
                  translate
                </span>
                <span className="font-label text-label-sm">{langMeta.label}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline text-on-surface-muted">
                <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">
                  graphic_eq
                </span>
                <span className="font-label text-label-sm">
                  {voiceMeta.name} ({voiceMeta.gender} · {voiceMeta.locale})
                </span>
              </span>
            </div>

            {/* Upload Video from Gallery + Translate Video Action */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-sm">
              <label className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-md bg-surface-container text-on-surface border border-outline-strong hover:border-primary cursor-pointer focus-within:ring-2 focus-within:ring-primary transition-colors duration-state-change">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  video_library
                </span>
                <span className="font-label text-label-lg">
                  {pendingFile ? 'Change Video from Gallery' : 'Upload Video from Gallery'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm,video/*"
                  className="sr-only"
                  onChange={handleFilePicked}
                />
              </label>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleTranslateSubmit}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label hover:bg-primary-hover disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span
                  className={`material-symbols-outlined text-xl ${
                    isProcessing ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                >
                  {isProcessing ? 'progress_activity' : 'auto_awesome'}
                </span>
                <span className="font-label text-label-lg">
                  {isProcessing ? 'Translating...' : 'Translate Video'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Listener Display Modal */}
      {listenerTurn && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-background flex flex-col justify-between p-gutter-lg sm:p-gutter-xl"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container">
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                visibility
              </span>
              <span className="font-label text-label-md">
                Listener View • {listenerTurn.languageLabel || langMeta.shortLabel}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setListenerTurn(null)}
              aria-label="Close full-screen display"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-md bg-surface text-on-surface border border-outline-strong hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                close_fullscreen
              </span>
              <span className="font-label text-label-lg">Exit Full-Screen</span>
            </button>
          </div>

          <div className="max-w-4xl mx-auto text-center flex flex-col gap-gutter-md px-2">
            <p className="font-display text-display-lg-mobile sm:text-display-lg text-on-background break-words">
              {listenerTurn.translatedText}
            </p>
            {listenerTurn.englishNote && (
              <p className="font-headline text-headline-md text-on-surface-muted">
                &ldquo;{listenerTurn.englishNote}&rdquo;
              </p>
            )}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                onSpeakText(
                  listenerTurn.id,
                  listenerTurn.translatedText,
                  selectedVoice,
                  voiceMeta.locale
                )
              }
              className="inline-flex items-center justify-center gap-3 min-h-[56px] px-8 py-4 rounded-lg bg-primary text-on-primary font-label hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                {speakingId === listenerTurn.id ? 'stop_circle' : 'volume_up'}
              </span>
              <span className="font-label text-label-lg">
                {speakingId === listenerTurn.id ? 'Speaking...' : 'Speak Aloud'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Steps Guide Modal */}
      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-background/85 backdrop-blur-sm flex items-center justify-center p-page-margin"
        >
          <article className="max-w-lg w-full bg-surface border border-outline-strong rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-on-surface">
                Quick Steps Guide
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close guide"
                className="w-12 h-12 inline-flex items-center justify-center rounded-md bg-surface-container text-on-surface hover:bg-surface-muted"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <ol className="flex flex-col gap-3">
              <li className="p-3 rounded-lg bg-surface-container border border-outline">
                <span className="font-body text-body-md text-on-surface">
                  1. Record a short video on your phone showing your hand gestures, body
                  expressions, or lip movements, then tap{' '}
                  <strong>Upload Video from Gallery</strong>.
                </span>
              </li>
              <li className="p-3 rounded-lg bg-surface-container border border-outline">
                <span className="font-body text-body-md text-on-surface">
                  2. Pick your target output language and Male/Female voice persona at the top bar.
                </span>
              </li>
              <li className="p-3 rounded-lg bg-surface-container border border-outline">
                <span className="font-body text-body-md text-on-surface">
                  3. Tap <strong>Translate Video</strong> and verify the AI-translated text in your
                  chosen language.
                </span>
              </li>
              <li className="p-3 rounded-lg bg-surface-container border border-outline">
                <span className="font-body text-body-md text-on-surface">
                  4. Press <strong>Speak Aloud</strong> or open{' '}
                  <strong>Full-Screen Display for Listener</strong> so the person in front of you
                  can clearly hear and read your message.
                </span>
              </li>
            </ol>
          </article>
        </div>
      )}
    </div>
  );
}
