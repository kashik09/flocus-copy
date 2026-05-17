'use client';

import { useRef, useEffect, useState } from 'react';
import type { FocusData, AmbientSound } from '@/lib/focus-storage';

interface AmbientSoundsPanelProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

// Sound URLs - using placeholder concept for MVP
// In production, these would be actual audio files in /public/sounds/
const SOUND_URLS: Record<string, string> = {
  rain: '/sounds/rain.mp3',
  forest: '/sounds/forest.mp3',
  fire: '/sounds/fire.mp3',
  waves: '/sounds/waves.mp3',
  cafe: '/sounds/cafe.mp3',
};

export function AmbientSoundsPanel({ data, onUpdate }: AmbientSoundsPanelProps) {
  const { ambientSounds } = data;
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});
  const [loadErrors, setLoadErrors] = useState<Set<string>>(new Set());

  // Initialize audio elements
  useEffect(() => {
    ambientSounds.forEach((sound) => {
      if (!audioRefs.current[sound.id]) {
        const audio = new Audio();
        audio.loop = true;
        audio.preload = 'none';
        audio.src = SOUND_URLS[sound.id] ?? '';
        audio.onerror = () => {
          setLoadErrors((prev) => new Set(prev).add(sound.id));
        };
        audioRefs.current[sound.id] = audio;
      }
    });

    return () => {
      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
    };
  }, [ambientSounds]);

  // Sync audio playback with state
  useEffect(() => {
    ambientSounds.forEach((sound) => {
      const audio = audioRefs.current[sound.id];
      if (!audio) return;

      audio.volume = sound.volume / 100;

      if (sound.enabled && !loadErrors.has(sound.id)) {
        if (audio.paused) {
          audio.play().catch(() => {
            setLoadErrors((prev) => new Set(prev).add(sound.id));
          });
        }
      } else {
        if (!audio.paused) {
          audio.pause();
        }
      }
    });
  }, [ambientSounds, loadErrors]);

  const handleToggle = (id: string) => {
    const enabledCount = ambientSounds.filter((s) => s.enabled).length;
    const sound = ambientSounds.find((s) => s.id === id);

    // Allow max 5 sounds
    if (!sound?.enabled && enabledCount >= 5) return;

    onUpdate((prev) => ({
      ...prev,
      ambientSounds: prev.ambientSounds.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  };

  const handleVolumeChange = (id: string, volume: number) => {
    onUpdate((prev) => ({
      ...prev,
      ambientSounds: prev.ambientSounds.map((s) =>
        s.id === id ? { ...s, volume } : s
      ),
    }));
  };

  const enabledCount = ambientSounds.filter((s) => s.enabled).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Ambient Sounds</h3>
        <span className="text-xs text-muted">{enabledCount}/5 active</span>
      </div>

      <div className="space-y-3">
        {ambientSounds.map((sound) => {
          const hasError = loadErrors.has(sound.id);
          return (
            <div
              key={sound.id}
              className={`flex items-center gap-3 p-3 rounded-xl transition ${
                sound.enabled
                  ? 'bg-[color:var(--primary)]/10 border border-[color:var(--primary)]/30'
                  : 'bg-surface border border-transparent'
              }`}
            >
              {/* Toggle button */}
              <button
                onClick={() => handleToggle(sound.id)}
                disabled={hasError}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition ${
                  hasError
                    ? 'opacity-50 cursor-not-allowed'
                    : sound.enabled
                    ? 'bg-[color:var(--primary)] scale-105'
                    : 'bg-border hover:bg-[color:var(--border)]'
                }`}
                title={hasError ? 'Sound unavailable' : sound.name}
              >
                {sound.icon}
              </button>

              {/* Name and volume */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground">
                  {sound.name}
                  {hasError && (
                    <span className="text-xs text-muted ml-2">(unavailable)</span>
                  )}
                </div>
                {sound.enabled && !hasError && (
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sound.volume}
                    onChange={(e) =>
                      handleVolumeChange(sound.id, parseInt(e.target.value))
                    }
                    className="w-full h-1 mt-2 accent-[color:var(--primary)] cursor-pointer"
                  />
                )}
              </div>

              {/* Volume indicator */}
              {sound.enabled && !hasError && (
                <span className="text-xs text-muted w-8 text-right">
                  {sound.volume}%
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted mt-4">
        Layer sounds to create your perfect focus environment.
      </p>
    </div>
  );
}
