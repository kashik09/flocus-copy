'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { formatDuration, getDateKey } from '@/lib/time';
import {
  FocusData,
  FocusMode,
  FocusSession,
  createId,
  getModeDurations,
  updateStreakForSession,
} from '@/lib/focus-storage';
import { ResetTimerModal } from './ResetTimerModal';
import { SessionLogModal } from './SessionLogModal';

interface TimerCardProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

const MODE_LABELS: Record<FocusMode, string> = {
  pomodoro: 'Pomodoro',
  deepwork: 'Deep Work',
  custom: 'Custom',
  stopwatch: 'Stopwatch',
};

export function TimerCard({ data, onUpdate }: TimerCardProps) {
  const { timer, preferences, goals } = data;
  const [displayTime, setDisplayTime] = useState<string>('00:00');
  const [showResetModal, setShowResetModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [completedDuration, setCompletedDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Calculate remaining time based on timestamps
  const calculateRemainingMs = useCallback(() => {
    if (timer.status === 'idle') {
      const durations = getModeDurations(
        timer.mode,
        preferences.customFocusMinutes,
        preferences.customBreakMinutes
      );
      if (timer.mode === 'stopwatch') {
        return 0;
      }
      const mins = timer.phase === 'focus' ? durations.focus : durations.break;
      return mins * 60 * 1000;
    }

    if (timer.status === 'paused' && timer.remainingMs !== null) {
      return timer.remainingMs;
    }

    if (timer.status === 'running' && timer.endsAt !== null) {
      return Math.max(0, timer.endsAt - Date.now());
    }

    return 0;
  }, [timer, preferences.customFocusMinutes, preferences.customBreakMinutes]);

  // Calculate elapsed time for stopwatch
  const calculateElapsedMs = useCallback(() => {
    if (timer.mode !== 'stopwatch') return 0;

    if (timer.status === 'running' && timer.startedAt !== null) {
      return Date.now() - timer.startedAt + timer.totalFocusMs;
    }

    return timer.totalFocusMs;
  }, [timer]);

  // Update display every second
  useEffect(() => {
    const updateDisplay = () => {
      if (timer.mode === 'stopwatch') {
        const elapsedMs = calculateElapsedMs();
        const seconds = Math.floor(elapsedMs / 1000);
        setDisplayTime(formatDuration(seconds));
      } else {
        const remainingMs = calculateRemainingMs();
        const seconds = Math.ceil(remainingMs / 1000);
        setDisplayTime(formatDuration(seconds));
      }
    };

    updateDisplay();
    const interval = setInterval(updateDisplay, 200);
    return () => clearInterval(interval);
  }, [calculateRemainingMs, calculateElapsedMs, timer.mode]);

  // Update browser tab title
  useEffect(() => {
    if (timer.status !== 'running') {
      document.title = 'Focus | My Focus';
      return;
    }

    const emoji = timer.phase === 'focus' ? '⚡️' : '☕️';
    const label = timer.phase === 'focus' ? 'Focus' : 'Break';
    document.title = `${emoji} ${label} | ${displayTime} | My Focus`;
  }, [timer.status, timer.phase, displayTime]);

  // Check for timer completion
  useEffect(() => {
    if (timer.status !== 'running' || timer.mode === 'stopwatch') return;

    const remainingMs = calculateRemainingMs();
    if (remainingMs <= 0) {
      // Play notification sound
      try {
        audioRef.current = new Audio('/sounds/bell.mp3');
        audioRef.current.volume = 0.5;
        audioRef.current.play().catch(() => {});
      } catch {}

      if (timer.phase === 'focus') {
        // Focus session completed - show log modal
        const duration = getModeDurations(
          timer.mode,
          preferences.customFocusMinutes,
          preferences.customBreakMinutes
        ).focus;
        setCompletedDuration(duration);
        setShowLogModal(true);

        // Transition to break phase
        const breakMs =
          getModeDurations(
            timer.mode,
            preferences.customFocusMinutes,
            preferences.customBreakMinutes
          ).break *
          60 *
          1000;

        onUpdate((prev) => ({
          ...prev,
          timer: {
            ...prev.timer,
            phase: 'break',
            status: 'running',
            startedAt: Date.now(),
            endsAt: Date.now() + breakMs,
            remainingMs: null,
          },
        }));
      } else {
        // Break completed - reset to idle
        onUpdate((prev) => ({
          ...prev,
          timer: {
            ...prev.timer,
            status: 'idle',
            phase: 'focus',
            startedAt: null,
            endsAt: null,
            remainingMs: null,
            sessionStartedAt: null,
            totalFocusMs: 0,
          },
        }));
      }
    }
  }, [
    timer.status,
    timer.phase,
    timer.mode,
    calculateRemainingMs,
    preferences.customFocusMinutes,
    preferences.customBreakMinutes,
    onUpdate,
  ]);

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
          phase: 'focus',
          startedAt: now,
          endsAt: null,
          remainingMs: null,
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
          remainingMs: null,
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
      const remaining = calculateRemainingMs();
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

  const handleResetSegment = () => {
    const durations = getModeDurations(
      timer.mode,
      preferences.customFocusMinutes,
      preferences.customBreakMinutes
    );

    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'idle',
        startedAt: null,
        endsAt: null,
        remainingMs: null,
        // Keep sessionStartedAt and totalFocusMs for segment reset
      },
    }));
    setShowResetModal(false);
  };

  const handleResetFull = () => {
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'idle',
        phase: 'focus',
        startedAt: null,
        endsAt: null,
        remainingMs: null,
        sessionStartedAt: null,
        totalFocusMs: 0,
      },
    }));
    setShowResetModal(false);
  };

  const handleSkipBreak = () => {
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'idle',
        phase: 'focus',
        startedAt: null,
        endsAt: null,
        remainingMs: null,
        sessionStartedAt: null,
        totalFocusMs: 0,
      },
    }));
  };

  const handleModeChange = (mode: FocusMode) => {
    const durations = getModeDurations(
      mode,
      preferences.customFocusMinutes,
      preferences.customBreakMinutes
    );

    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        mode,
        focusMinutes: durations.focus,
        breakMinutes: durations.break,
        status: 'idle',
        phase: 'focus',
        startedAt: null,
        endsAt: null,
        remainingMs: null,
        sessionStartedAt: null,
        totalFocusMs: 0,
      },
    }));
  };

  const handleSessionLog = (logData: {
    mood: number;
    energy: 'low' | 'mid' | 'high';
    intention?: string;
    note?: string;
    goalId?: string | null;
  }) => {
    const today = getDateKey();
    const session: FocusSession = {
      id: createId(),
      startTime: timer.sessionStartedAt ?? Date.now() - completedDuration * 60 * 1000,
      endTime: Date.now(),
      durationMinutes: completedDuration,
      mode: timer.mode,
      mood: logData.mood,
      energy: logData.energy,
      intention: logData.intention,
      note: logData.note,
      date: today,
      goalId: logData.goalId,
    };

    onUpdate((prev) => ({
      ...prev,
      sessions: [...prev.sessions, session],
      streak: updateStreakForSession(prev.streak, today),
    }));

    setShowLogModal(false);
  };

  const handleSessionSkip = () => {
    // Still log a minimal session for completed focus
    const today = getDateKey();
    const session: FocusSession = {
      id: createId(),
      startTime: timer.sessionStartedAt ?? Date.now() - completedDuration * 60 * 1000,
      endTime: Date.now(),
      durationMinutes: completedDuration,
      mode: timer.mode,
      mood: 3,
      energy: 'mid',
      date: today,
      goalId: null,
    };

    onUpdate((prev) => ({
      ...prev,
      sessions: [...prev.sessions, session],
      streak: updateStreakForSession(prev.streak, today),
    }));

    setShowLogModal(false);
  };

  const handleStopwatchComplete = () => {
    const elapsed = calculateElapsedMs();
    const minutes = Math.round(elapsed / 60000);
    if (minutes > 0) {
      setCompletedDuration(minutes);
      setShowLogModal(true);
    }

    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'idle',
        startedAt: null,
        totalFocusMs: 0,
        sessionStartedAt: null,
      },
    }));
  };

  const isRunning = timer.status === 'running';
  const isPaused = timer.status === 'paused';
  const isBreak = timer.phase === 'break';

  return (
    <>
      <div className="card p-6 sm:p-8">
        {/* Mode selector */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {(['pomodoro', 'deepwork', 'custom', 'stopwatch'] as FocusMode[]).map(
            (mode) => (
              <button
                key={mode}
                onClick={() => handleModeChange(mode)}
                disabled={isRunning || isPaused}
                className={`pill ${
                  timer.mode === mode ? 'pill-active' : ''
                } disabled:opacity-50`}
              >
                {MODE_LABELS[mode]}
              </button>
            )
          )}
        </div>

        {/* Phase indicator */}
        {timer.mode !== 'stopwatch' && (
          <div className="text-center mb-4">
            <span
              className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                isBreak
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[color:var(--primary)]/10 text-[color:var(--primary-strong)]'
              }`}
            >
              {isBreak ? '☕️ Break Time' : '⚡️ Focus Time'}
            </span>
          </div>
        )}

        {/* Timer display */}
        <div className="text-center mb-8">
          <div className="font-mono text-6xl sm:text-7xl font-bold text-foreground tracking-tight">
            {displayTime}
          </div>
          {timer.mode !== 'stopwatch' && (
            <p className="text-muted text-sm mt-2">
              {timer.mode === 'custom'
                ? `${preferences.customFocusMinutes}m focus / ${preferences.customBreakMinutes}m break`
                : timer.mode === 'pomodoro'
                ? '25m focus / 5m break'
                : '45m focus / 10m break'}
            </p>
          )}
        </div>

        {/* Custom time inputs */}
        {timer.mode === 'custom' && timer.status === 'idle' && (
          <div className="flex gap-4 justify-center mb-6">
            <div>
              <label className="block text-xs text-muted mb-1 text-center">
                Focus
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={preferences.customFocusMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  onUpdate((prev) => ({
                    ...prev,
                    preferences: {
                      ...prev.preferences,
                      customFocusMinutes: Math.min(120, Math.max(1, val)),
                    },
                  }));
                }}
                className="input w-20 text-center"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1 text-center">
                Break
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={preferences.customBreakMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  onUpdate((prev) => ({
                    ...prev,
                    preferences: {
                      ...prev.preferences,
                      customBreakMinutes: Math.min(60, Math.max(1, val)),
                    },
                  }));
                }}
                className="input w-20 text-center"
              />
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap gap-3 justify-center">
          {timer.status === 'idle' && (
            <button onClick={handleStart} className="btn-primary">
              Start Focus
            </button>
          )}

          {isRunning && (
            <>
              <button onClick={handlePause} className="btn-ghost">
                Pause
              </button>
              <button
                onClick={() => setShowResetModal(true)}
                className="btn-ghost"
              >
                Reset
              </button>
              {timer.mode === 'stopwatch' && (
                <button onClick={handleStopwatchComplete} className="btn-primary">
                  Complete
                </button>
              )}
            </>
          )}

          {isPaused && (
            <>
              <button onClick={handleResume} className="btn-primary">
                Resume
              </button>
              <button
                onClick={() => setShowResetModal(true)}
                className="btn-ghost"
              >
                Reset
              </button>
            </>
          )}

          {isBreak && isRunning && (
            <button onClick={handleSkipBreak} className="btn-ghost">
              Skip Break
            </button>
          )}
        </div>
      </div>

      <ResetTimerModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onResetSegment={handleResetSegment}
        onResetFull={handleResetFull}
      />

      <SessionLogModal
        isOpen={showLogModal}
        durationMinutes={completedDuration}
        goals={goals}
        onSave={handleSessionLog}
        onSkip={handleSessionSkip}
      />
    </>
  );
}
