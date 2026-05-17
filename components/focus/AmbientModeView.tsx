'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatDuration, getDateKey } from '@/lib/time';
import { FocusData, getModeDurations } from '@/lib/focus-storage';

interface AmbientModeViewProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

export function AmbientModeView({ data, onUpdate }: AmbientModeViewProps) {
  const { timer, preferences, tasksByDate } = data;
  const today = getDateKey();
  const tasks = tasksByDate[today] ?? [];
  const currentTask = tasks.find((t) => !t.done && t.text.trim());
  const [displayTime, setDisplayTime] = useState('00:00');

  // Calculate time display
  const calculateDisplay = useCallback(() => {
    if (timer.mode === 'stopwatch') {
      if (timer.status === 'running' && timer.startedAt) {
        const elapsed = Date.now() - timer.startedAt + timer.totalFocusMs;
        return formatDuration(Math.floor(elapsed / 1000));
      }
      return formatDuration(Math.floor(timer.totalFocusMs / 1000));
    }

    if (timer.status === 'idle') {
      const durations = getModeDurations(
        timer.mode,
        preferences.customFocusMinutes,
        preferences.customBreakMinutes
      );
      const mins = timer.phase === 'focus' ? durations.focus : durations.break;
      return formatDuration(mins * 60);
    }

    if (timer.status === 'paused' && timer.remainingMs !== null) {
      return formatDuration(Math.ceil(timer.remainingMs / 1000));
    }

    if (timer.status === 'running' && timer.endsAt !== null) {
      const remaining = Math.max(0, timer.endsAt - Date.now());
      return formatDuration(Math.ceil(remaining / 1000));
    }

    return '00:00';
  }, [timer, preferences.customFocusMinutes, preferences.customBreakMinutes]);

  useEffect(() => {
    const update = () => setDisplayTime(calculateDisplay());
    update();
    const interval = setInterval(update, 200);
    return () => clearInterval(interval);
  }, [calculateDisplay]);

  const handleExitAmbient = () => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ambientMode: false,
      },
    }));
  };

  const handleStart = () => {
    const durations = getModeDurations(
      timer.mode,
      preferences.customFocusMinutes,
      preferences.customBreakMinutes
    );
    const now = Date.now();

    if (timer.mode === 'stopwatch') {
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'running',
          startedAt: now,
          sessionStartedAt: prev.timer.sessionStartedAt ?? now,
        },
      }));
    } else {
      const durationMs = durations.focus * 60 * 1000;
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'running',
          startedAt: now,
          endsAt: now + durationMs,
          sessionStartedAt: prev.timer.sessionStartedAt ?? now,
        },
      }));
    }
  };

  const handlePause = () => {
    if (timer.mode === 'stopwatch') {
      const elapsed = timer.startedAt ? Date.now() - timer.startedAt : 0;
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'paused',
          totalFocusMs: prev.timer.totalFocusMs + elapsed,
          startedAt: null,
        },
      }));
    } else {
      const remaining = timer.endsAt ? Math.max(0, timer.endsAt - Date.now()) : 0;
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'paused',
          remainingMs: remaining,
          startedAt: null,
          endsAt: null,
        },
      }));
    }
  };

  const handleResume = () => {
    const now = Date.now();
    if (timer.mode === 'stopwatch') {
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'running',
          startedAt: now,
        },
      }));
    } else {
      const remaining = timer.remainingMs ?? 0;
      onUpdate((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          status: 'running',
          startedAt: now,
          endsAt: now + remaining,
          remainingMs: null,
        },
      }));
    }
  };

  const isRunning = timer.status === 'running';
  const isPaused = timer.status === 'paused';
  const isBreak = timer.phase === 'break';

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center p-6">
      {/* Exit button */}
      <button
        onClick={handleExitAmbient}
        className="absolute top-6 right-6 p-2 text-white/60 hover:text-white transition"
        aria-label="Exit ambient mode"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Timer */}
      <div className="text-center">
        {timer.mode !== 'stopwatch' && (
          <div className="mb-4">
            <span
              className={`inline-block px-4 py-1 rounded-full text-sm font-medium backdrop-blur-sm ${
                isBreak
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-white/10 text-white/80'
              }`}
            >
              {isBreak ? '☕️ Break' : '⚡️ Focus'}
            </span>
          </div>
        )}

        <div className="font-mono text-7xl sm:text-8xl font-bold text-white drop-shadow-lg tracking-tight">
          {displayTime}
        </div>

        {/* Current task */}
        {currentTask && (
          <p className="mt-6 text-white/70 text-lg max-w-md">
            {currentTask.text}
          </p>
        )}

        {/* Controls */}
        <div className="mt-8 flex gap-4 justify-center">
          {timer.status === 'idle' && (
            <button
              onClick={handleStart}
              className="px-8 py-3 rounded-full bg-white/20 backdrop-blur-sm text-white font-medium hover:bg-white/30 transition"
            >
              Start
            </button>
          )}

          {isRunning && (
            <button
              onClick={handlePause}
              className="px-8 py-3 rounded-full bg-white/20 backdrop-blur-sm text-white font-medium hover:bg-white/30 transition"
            >
              Pause
            </button>
          )}

          {isPaused && (
            <button
              onClick={handleResume}
              className="px-8 py-3 rounded-full bg-white/20 backdrop-blur-sm text-white font-medium hover:bg-white/30 transition"
            >
              Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
