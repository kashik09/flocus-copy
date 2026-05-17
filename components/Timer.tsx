'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  type AppData,
  type FocusMode,
  type TimerPhase,
  updateStreakForDate,
  createSessionId,
} from '@/lib/storage';
import { formatDuration, getDateKey } from '@/lib/time';

const MODE_LABELS: Record<FocusMode, string> = {
  pomodoro: 'Pomodoro 25/5',
  deepwork: 'Deep Work 45/10',
  custom: 'Custom',
};

const MODE_DEFAULTS: Record<Exclude<FocusMode, 'custom'>, { focus: number; break: number }> = {
  pomodoro: { focus: 25, break: 5 },
  deepwork: { focus: 45, break: 10 },
};

const ENERGY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'mid', label: 'Mid' },
  { value: 'high', label: 'High' },
] as const;

function getRemainingSeconds({
  status,
  endsAt,
  remainingSeconds,
  phase,
  focusMinutes,
  breakMinutes,
}: {
  status: string;
  endsAt: number | null;
  remainingSeconds: number | null;
  phase: TimerPhase;
  focusMinutes: number;
  breakMinutes: number;
}) {
  if (status === 'running' && endsAt) {
    return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  }
  if (status === 'paused' && remainingSeconds != null) {
    return Math.max(0, Math.ceil(remainingSeconds));
  }
  return phase === 'focus' ? focusMinutes * 60 : breakMinutes * 60;
}

export function Timer({
  data,
  onUpdate,
}: {
  data: AppData;
  onUpdate: React.Dispatch<React.SetStateAction<AppData>>;
}) {
  const [, setTick] = useState(0);
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<'low' | 'mid' | 'high' | null>(null);
  const [note, setNote] = useState('');
  const [showBreakPrompt, setShowBreakPrompt] = useState(false);

  const { timer, preferences } = data;
  const activeGoals = useMemo(
    () => data.goals.filter((goal) => !goal.isArchived),
    [data.goals]
  );
  const selectedGoal = data.goals.find((goal) => goal.id === timer.goalId);

  const remainingSeconds = getRemainingSeconds(timer);
  const totalSeconds =
    timer.phase === 'focus'
      ? timer.focusMinutes * 60
      : Math.max(1, timer.breakMinutes) * 60;
  const progress = Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds));

  useEffect(() => {
    if (timer.status !== 'running') return;
    const id = window.setInterval(() => {
      setTick((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.status]);

  useEffect(() => {
    if (timer.status === 'running' && remainingSeconds <= 0) {
      handlePhaseComplete();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, timer.status, timer.phase]);

  useEffect(() => {
    if (timer.status === 'running' && timer.endsAt && timer.endsAt < Date.now()) {
      handlePhaseComplete();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isBusy = timer.status !== 'idle';
  const isFocusPhase = timer.phase === 'focus';

  const displayLabel = useMemo(() => {
    if (timer.phase === 'break') return 'Break';
    return MODE_LABELS[timer.mode];
  }, [timer.mode, timer.phase]);

  const handleModeChange = (mode: FocusMode) => {
    if (isBusy) return;
    onUpdate((prev) => {
      const next = { ...prev };
      if (mode === 'custom') {
        next.timer = {
          ...prev.timer,
          mode,
          focusMinutes: prev.preferences.customFocusMinutes,
          breakMinutes: prev.preferences.customBreakMinutes,
        };
      } else {
        next.timer = {
          ...prev.timer,
          mode,
          focusMinutes: MODE_DEFAULTS[mode].focus,
          breakMinutes: MODE_DEFAULTS[mode].break,
        };
      }
      return next;
    });
  };

  const handleCustomChange = (field: 'focus' | 'break', value: string) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return;
    const clamped = Math.min(Math.max(numeric, 5), 90);

    onUpdate((prev) => {
      const next = { ...prev };
      next.preferences = {
        ...prev.preferences,
        customFocusMinutes:
          field === 'focus' ? clamped : prev.preferences.customFocusMinutes,
        customBreakMinutes:
          field === 'break' ? clamped : prev.preferences.customBreakMinutes,
      };

      if (prev.timer.mode === 'custom' && prev.timer.status === 'idle') {
        next.timer = {
          ...prev.timer,
          focusMinutes: next.preferences.customFocusMinutes,
          breakMinutes: next.preferences.customBreakMinutes,
        };
      }
      return next;
    });
  };

  const handleStart = () => {
    const now = Date.now();
    const focusMinutes = timer.focusMinutes;
    const sessionDate = getDateKey(new Date(now));
    onUpdate((prev) => ({
      ...prev,
      streak: updateStreakForDate(prev.streak, sessionDate),
      timer: {
        ...prev.timer,
        status: 'running',
        phase: 'focus',
        startedAt: now,
        sessionStart: now,
        endsAt: now + focusMinutes * 60 * 1000,
        remainingSeconds: null,
        completedAt: null,
      },
    }));
  };

  const handlePause = () => {
    if (timer.status !== 'running' || !timer.endsAt) return;
    const remaining = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'paused',
        remainingSeconds: remaining,
        endsAt: null,
      },
    }));
  };

  const handleResume = () => {
    if (timer.status !== 'paused' || timer.remainingSeconds == null) return;
    const now = Date.now();
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'running',
        startedAt: now,
        endsAt: now + timer.remainingSeconds! * 1000,
      },
    }));
  };

  const handleEndSession = () => {
    const now = Date.now();
    if (!timer.sessionStart) return;
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'log',
        completedAt: now,
        endsAt: null,
        remainingSeconds: null,
      },
    }));
  };

  const handlePhaseComplete = () => {
    const completionTime = timer.endsAt ?? Date.now();
    if (timer.phase === 'break') {
      onUpdate((prev) => ({
        ...prev,
        timer: { ...prev.timer, status: 'idle', phase: 'focus', endsAt: null },
      }));
      return;
    }

    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'log',
        completedAt: completionTime,
        endsAt: null,
        remainingSeconds: null,
      },
    }));
  };

  const handleLogSubmit = () => {
    if (!timer.sessionStart || !timer.completedAt) return;
    if (!mood || !energy) return;

    const durationMinutes = Math.max(
      1,
      Math.round((timer.completedAt - timer.sessionStart) / 60000)
    );

    const sessionDate = getDateKey(new Date(timer.completedAt));

    onUpdate((prev) => ({
      ...prev,
      sessions: [
        {
          id: createSessionId(),
          startTime: timer.sessionStart!,
          endTime: timer.completedAt!,
          durationMinutes,
          mode: prev.timer.mode,
          intention: prev.timer.intention.trim() || 'Focused session',
          goalId: prev.timer.goalId ?? null,
          mood,
          energy,
          note: note.trim() ? note.trim() : undefined,
          date: sessionDate,
        },
        ...prev.sessions,
      ],
      timer: {
        ...prev.timer,
        status: 'idle',
        phase: 'focus',
        completedAt: null,
        startedAt: null,
        sessionStart: null,
      },
    }));

    setMood(null);
    setEnergy(null);
    setNote('');
    setShowBreakPrompt(true);
  };

  const handleStartBreak = () => {
    const now = Date.now();
    onUpdate((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        status: 'running',
        phase: 'break',
        startedAt: now,
        endsAt: now + prev.timer.breakMinutes * 60 * 1000,
        remainingSeconds: null,
      },
    }));
    setShowBreakPrompt(false);
  };

  const handleSkipBreak = () => {
    onUpdate((prev) => ({
      ...prev,
      timer: { ...prev.timer, status: 'idle', phase: 'focus', endsAt: null },
    }));
    setShowBreakPrompt(false);
  };

  return (
    <section className="card relative overflow-hidden p-6 sm:p-8">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-border/40">
        <div
          className="h-full rounded-full bg-[color:var(--primary)] transition"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Focus timer</p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl font-display">
            {displayLabel}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {timer.status === 'running'
              ? 'Hold your intention. We will keep time for you.'
              : 'Pick a mode, set an intention, and start when ready.'}
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-surface px-5 py-3 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted">remaining</p>
          <p className="mt-1 font-mono text-3xl font-semibold">
            {formatDuration(remainingSeconds)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted">Mode</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['pomodoro', 'deepwork', 'custom'] as FocusMode[]).map((mode) => (
                <button
                  key={mode}
                  className={`pill ${timer.mode === mode ? 'pill-active' : ''}`}
                  onClick={() => handleModeChange(mode)}
                  disabled={isBusy}
                >
                  {MODE_LABELS[mode]}
                </button>
              ))}
            </div>
          </div>

          {timer.mode === 'custom' && (
            <div className="flex flex-wrap gap-3">
              <label className="flex flex-1 flex-col gap-2 text-xs uppercase tracking-[0.3em] text-muted">
                Focus minutes
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={preferences.customFocusMinutes}
                  onChange={(event) => handleCustomChange('focus', event.target.value)}
                  disabled={isBusy}
                  className="input"
                />
              </label>
              <label className="flex flex-1 flex-col gap-2 text-xs uppercase tracking-[0.3em] text-muted">
                Break minutes
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={preferences.customBreakMinutes}
                  onChange={(event) => handleCustomChange('break', event.target.value)}
                  disabled={isBusy}
                  className="input"
                />
              </label>
            </div>
          )}

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted">Intention</p>
            <input
              type="text"
              maxLength={80}
              value={timer.intention}
              onChange={(event) =>
                onUpdate((prev) => ({
                  ...prev,
                  timer: { ...prev.timer, intention: event.target.value },
                }))
              }
              disabled={isBusy}
              placeholder="One line to guide the session"
              className="input mt-3"
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted">
              Linked goal (optional)
            </p>
            <select
              value={timer.goalId ?? ''}
              onChange={(event) =>
                onUpdate((prev) => ({
                  ...prev,
                  timer: {
                    ...prev.timer,
                    goalId: event.target.value || null,
                  },
                }))
              }
              disabled={isBusy}
              className="input mt-3"
            >
              <option value="">No goal selected</option>
              {selectedGoal && selectedGoal.isArchived && (
                <option value={selectedGoal.id}>
                  {selectedGoal.title} (archived)
                </option>
              )}
              {activeGoals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {timer.status === 'idle' && (
            <button className="btn-primary" onClick={handleStart}>
              Start focus
            </button>
          )}
          {timer.status === 'running' && (
            <>
              <button className="btn-primary" onClick={handlePause}>
                Pause
              </button>
              {isFocusPhase && (
                <button className="btn-ghost" onClick={handleEndSession}>
                  End session early
                </button>
              )}
              {!isFocusPhase && (
                <button className="btn-ghost" onClick={handleSkipBreak}>
                  Skip break
                </button>
              )}
            </>
          )}
          {timer.status === 'paused' && (
            <>
              <button className="btn-primary" onClick={handleResume}>
                Resume
              </button>
              <button className="btn-ghost" onClick={handleEndSession}>
                End session
              </button>
            </>
          )}
          {timer.status === 'log' && (
            <div className="rounded-2xl border border-border bg-surface/80 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-muted">
                Session check-in
              </p>
              <p className="mt-2 text-sm text-muted">
                Log your mood and energy so your future self can see the pattern.
              </p>
              <div className="mt-4">
                <p className="text-xs uppercase tracking-[0.3em] text-muted">Mood</p>
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      className={`pill ${mood === value ? 'pill-active' : ''}`}
                      onClick={() => setMood(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs uppercase tracking-[0.3em] text-muted">Energy</p>
                <div className="mt-2 flex gap-2">
                  {ENERGY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      className={`pill ${energy === option.value ? 'pill-active' : ''}`}
                      onClick={() => setEnergy(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs uppercase tracking-[0.3em] text-muted">Note (optional)</p>
                <input
                  type="text"
                  maxLength={100}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="One line reflection"
                  className="input mt-2"
                />
              </div>
              <button className="btn-primary mt-4 w-full" onClick={handleLogSubmit}>
                Save session
              </button>
              {(!mood || !energy) && (
                <p className="mt-2 text-xs text-muted">
                  Mood and energy are required to complete the session log.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {showBreakPrompt && timer.breakMinutes > 0 && (
        <div className="mt-6 rounded-2xl border border-border bg-surface/80 p-4">
          <p className="text-sm font-semibold">Break time?</p>
          <p className="mt-1 text-sm text-muted">
            A {timer.breakMinutes}-minute reset keeps the calm going.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={handleStartBreak}>
              Start break
            </button>
            <button className="btn-ghost" onClick={handleSkipBreak}>
              Skip for now
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
