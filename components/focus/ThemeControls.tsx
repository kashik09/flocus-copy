'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { isValidYoutubeUrl } from '@/lib/youtube';
import type { FocusData } from '@/lib/focus-storage';

interface ThemeControlsProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

const THEMES = [
  { id: 'light', name: 'Light', icon: '☀️' },
  { id: 'dark', name: 'Dark', icon: '🌙' },
  { id: 'mist', name: 'Mist', icon: '🌫️' },
  { id: 'ember', name: 'Ember', icon: '🔥' },
];

const SKINS = [
  { id: 'default', name: 'Default', description: 'Clean gradient' },
  { id: 'cafe', name: 'Café', description: 'Warm & cozy' },
  { id: 'midnight', name: 'Midnight', description: 'Deep focus' },
];

export function ThemeControls({ data, onUpdate }: ThemeControlsProps) {
  const { theme, setTheme } = useTheme();
  const { preferences } = data;
  const [youtubeInput, setYoutubeInput] = useState(preferences.youtubeUrl);
  const [urlError, setUrlError] = useState('');

  const handleSkinChange = (skin: 'default' | 'cafe' | 'midnight') => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        skin,
      },
    }));
  };

  const handleYoutubeSubmit = () => {
    if (!youtubeInput.trim()) {
      // Clear the URL
      onUpdate((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          youtubeUrl: '',
        },
      }));
      setUrlError('');
      return;
    }

    if (!isValidYoutubeUrl(youtubeInput)) {
      setUrlError('Please enter a valid YouTube URL');
      return;
    }

    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        youtubeUrl: youtubeInput.trim(),
      },
    }));
    setUrlError('');
  };

  const handleOverlayChange = (value: number) => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        overlayOpacity: value,
      },
    }));
  };

  const handleAmbientModeToggle = () => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ambientMode: !prev.preferences.ambientMode,
      },
    }));
  };

  const handleQuotesToggle = () => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        showQuotes: !prev.preferences.showQuotes,
      },
    }));
  };

  return (
    <div className="card p-5 sm:p-6 space-y-6">
      <h3 className="font-semibold text-foreground">Appearance</h3>

      {/* Theme selector */}
      <div>
        <label className="block text-sm text-muted mb-2">Theme</label>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`pill flex items-center gap-1.5 ${
                theme === t.id ? 'pill-active' : ''
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Skin selector */}
      <div>
        <label className="block text-sm text-muted mb-2">Background Skin</label>
        <div className="flex flex-wrap gap-2">
          {SKINS.map((s) => (
            <button
              key={s.id}
              onClick={() => handleSkinChange(s.id as 'default' | 'cafe' | 'midnight')}
              className={`pill ${
                preferences.skin === s.id ? 'pill-active' : ''
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* YouTube background */}
      <div>
        <label className="block text-sm text-muted mb-2">
          YouTube Background
          <span className="text-xs ml-1">(optional)</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={youtubeInput}
            onChange={(e) => {
              setYoutubeInput(e.target.value);
              setUrlError('');
            }}
            placeholder="Paste YouTube URL"
            className="input flex-1"
          />
          <button onClick={handleYoutubeSubmit} className="btn-ghost">
            Set
          </button>
        </div>
        {urlError && <p className="text-xs text-red-500 mt-1">{urlError}</p>}
        {preferences.youtubeUrl && (
          <button
            onClick={() => {
              setYoutubeInput('');
              onUpdate((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, youtubeUrl: '' },
              }));
            }}
            className="text-xs text-muted hover:text-foreground mt-2"
          >
            Clear video
          </button>
        )}
      </div>

      {/* Overlay opacity */}
      {preferences.youtubeUrl && (
        <div>
          <label className="block text-sm text-muted mb-2">
            Overlay Darkness: {preferences.overlayOpacity}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={preferences.overlayOpacity}
            onChange={(e) => handleOverlayChange(parseInt(e.target.value))}
            className="w-full accent-[color:var(--primary)]"
          />
        </div>
      )}

      {/* Toggles */}
      <div className="space-y-3 pt-2 border-t border-border">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-foreground">Ambient Mode</span>
          <button
            onClick={handleAmbientModeToggle}
            className={`w-11 h-6 rounded-full transition-colors ${
              preferences.ambientMode
                ? 'bg-[color:var(--primary)]'
                : 'bg-border'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                preferences.ambientMode ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-foreground">Show Quotes</span>
          <button
            onClick={handleQuotesToggle}
            className={`w-11 h-6 rounded-full transition-colors ${
              preferences.showQuotes
                ? 'bg-[color:var(--primary)]'
                : 'bg-border'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                preferences.showQuotes ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>
      </div>
    </div>
  );
}
