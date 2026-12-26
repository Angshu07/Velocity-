import React, { useCallback, useEffect, useRef, useState } from 'react';
import IntroScreen from './screens/IntroScreen';
import LandingScreen from './screens/LandingScreen';
import AuthScreen from './screens/AuthScreen';
import WorkspaceScreen from './screens/WorkspaceScreen';
import ProfileScreen from './screens/ProfileScreen';
import { checkApiHealth, fetchSpeechAudioBlob } from './lib/api';
import { getLanguageMeta } from './data/languagesAndVoices';

const USER_STORAGE_KEY = 'velocity_user_profile_v1';
const CHATS_STORAGE_KEY = 'velocity_chats_v1';

const DEFAULT_USER = {
  userId: 'velocity_user',
  fullName: 'Velocity User',
  email: '',
  accessToken: '',
  defaultLanguage: 'bengali',
  preferredVoice: 'bn-IN-TanishaaNeural',
  textSize: 'large',
};

function createInitialChats() {
  return [
    {
      id: `chat_${Date.now()}`,
      title: 'New Translation Chat',
      turns: [],
    },
  ];
}

export default function App() {
  const [screen, setScreen] = useState('intro'); // 'intro' | 'auth' | 'landing' | 'workspace' | 'profile'

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? { ...DEFAULT_USER, ...JSON.parse(saved) } : DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem(CHATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Strip revoked blob URLs and clear any stale interrupted spinning state on reload
          return parsed.map((c) => ({
            ...c,
            turns: (c.turns || []).map((t) => ({
              ...t,
              videoUrl: '',
              ...(t.translationStatus === 'translating'
                ? {
                    translationStatus: 'error',
                    uploadStatus: t.uploadStatus === 'uploading' ? 'error' : t.uploadStatus,
                    errorMessage: 'Previous request was interrupted. Please upload and translate again.',
                  }
                : {}),
            })),
          }));
        }
      }
    } catch {
      // ignore
    }
    return createInitialChats();
  });

  const [activeChatId, setActiveChatId] = useState(() => chats[0]?.id);
  const [targetLanguage, setTargetLanguage] = useState(
    user?.defaultLanguage || 'bengali'
  );
  const [selectedVoice, setSelectedVoice] = useState(
    user?.preferredVoice || 'bn-IN-TanishaaNeural'
  );
  const [apiHealthy, setApiHealthy] = useState(false);

  // Audio playback state
  const [speakingId, setSpeakingId] = useState(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef('');

  useEffect(() => {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      // Persist chat metadata without transient blob object URLs
      const serializable = chats.map((c) => ({
        ...c,
        turns: (c.turns || []).map(({ videoUrl, ...rest }) => rest),
      }));
      localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // ignore
    }
  }, [chats]);

  const refreshHealth = useCallback(async () => {
    try {
      await checkApiHealth();
      setApiHealthy(true);
    } catch {
      setApiHealthy(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = '';
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const handleSpeakText = useCallback(
    async (id, text, voiceId, locale = 'en-US') => {
      if (!text) return;

      if (speakingId === id) {
        stopAudio();
        return;
      }

      stopAudio();
      setSpeakingId(id);

      try {
        // Primary: FastAPI POST /api/v1/Home/voice_translater (audio/mpeg stream)
        const blob = await fetchSpeechAudioBlob(text, voiceId);
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
          stopAudio();
        };
        audio.onerror = () => {
          stopAudio();
        };

        await audio.play();
      } catch {
        // Graceful fallback to browser speech synthesis if backend server is offline during UI preview
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = locale || 'en-US';
          utterance.onend = () => setSpeakingId(null);
          utterance.onerror = () => setSpeakingId(null);
          window.speechSynthesis.speak(utterance);
        } else {
          setSpeakingId(null);
        }
      }
    },
    [speakingId, stopAudio]
  );

  function handleNavigate(nextScreen) {
    stopAudio();
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAuthSuccess(authData) {
    setUser((prev) => ({
      ...prev,
      ...authData,
    }));
  }

  function handleSaveProfile(updatedFields) {
    setUser((prev) => ({
      ...prev,
      ...updatedFields,
    }));
    setTargetLanguage(updatedFields.defaultLanguage);
    setSelectedVoice(updatedFields.preferredVoice);
    refreshHealth();
  }

  function handleSignOut() {
    stopAudio();
    setUser(DEFAULT_USER);
  }

  function handleNewChat() {
    const fresh = {
      id: `chat_${Date.now()}`,
      title: 'New Translation Chat',
      turns: [],
    };
    setChats((prev) => [fresh, ...prev]);
    setActiveChatId(fresh.id);
  }

  function handleDeleteChat(chatId) {
    setChats((prev) => {
      const remaining = prev.filter((c) => c.id !== chatId);
      const nextList = remaining.length > 0 ? remaining : createInitialChats();
      if (activeChatId === chatId) {
        setActiveChatId(nextList[0].id);
      }
      return nextList;
    });
  }

  function handleAddTurn(chatId, turn) {
    const langShort = getLanguageMeta(turn.language).shortLabel;
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        const isFirstTurn = chat.turns.length === 0;
        const cleanName = (turn.fileName || 'Clip').replace(/\.[^/.]+$/, '');
        return {
          ...chat,
          title: isFirstTurn ? `${cleanName} - ${langShort}` : chat.title,
          turns: [...chat.turns, turn],
        };
      })
    );
  }

  function handleUpdateTurn(chatId, turnId, patch) {
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        const updatedTurns = chat.turns.map((t) =>
          t.id === turnId ? { ...t, ...patch } : t
        );
        let updatedTitle = chat.title;
        if (patch.translatedText && chat.turns[0]?.id === turnId) {
          const snippet = patch.translatedText.slice(0, 24).trim();
          const langShort = patch.languageLabel || getLanguageMeta(targetLanguage).shortLabel;
          if (snippet) {
            updatedTitle = `${snippet}${patch.translatedText.length > 24 ? '…' : ''} (${langShort})`;
          }
        }
        return {
          ...chat,
          title: updatedTitle,
          turns: updatedTurns,
        };
      })
    );
  }

  const totalSavedClips = chats.reduce((sum, c) => sum + (c.turns?.length || 0), 0);

  if (screen === 'intro') {
    return (
      <IntroScreen
        onContinue={() => handleNavigate('auth')}
      />
    );
  }

  if (screen === 'auth') {
    return (
      <AuthScreen
        onNavigate={handleNavigate}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  if (screen === 'workspace') {
    return (
      <WorkspaceScreen
        onNavigate={handleNavigate}
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onAddTurn={handleAddTurn}
        onUpdateTurn={handleUpdateTurn}
        targetLanguage={targetLanguage}
        onChangeLanguage={setTargetLanguage}
        selectedVoice={selectedVoice}
        onChangeVoice={setSelectedVoice}
        apiHealthy={apiHealthy}
        onRefreshHealth={refreshHealth}
        onSpeakText={handleSpeakText}
        speakingId={speakingId}
      />
    );
  }

  if (screen === 'profile') {
    return (
      <ProfileScreen
        onNavigate={handleNavigate}
        user={user}
        onSaveProfile={handleSaveProfile}
        onSignOut={handleSignOut}
        totalSavedClips={totalSavedClips}
      />
    );
  }

  return (
    <LandingScreen
      onNavigate={handleNavigate}
      user={user}
      apiHealthy={apiHealthy}
      onSpeakText={handleSpeakText}
      speakingId={speakingId}
    />
  );
}
