'use client';

import { useEffect, useState, useCallback } from 'react';
import { getDateKey, parseDateKey, daysBetween } from '@/lib/time';

export type FocusMode = 'pomodoro' | 'deepwork' | 'custom' | 'stopwatch';
export type EnergyLevel = 'low' | 'mid' | 'high';
export type TimerPhase = 'focus' | 'break';
export type TimerStatus = 'idle' | 'running' | 'paused';

export interface FocusSession {
  id: string;
  startTime: number;
  endTime: number;
  durationMinutes: number;
  mode: FocusMode;
  mood: number; // 1-5
  energy: EnergyLevel;
  intention?: string;
  note?: string;
  date: string; // YYYY-MM-DD
  goalId?: string | null;
}

export interface FocusGoal {
  id: string;
  title: string;
  deadline?: string; // YYYY-MM-DD
  progress: number; // 0-100
  createdAt: number;
  isArchived: boolean;
}

export interface FocusTask {
  id: string;
  text: string;
  done: boolean;
}

export interface AmbientSound {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
  volume: number; // 0-100
}

export interface FocusPreferences {
  theme: string;
  skin: 'default' | 'cafe' | 'midnight';
  customFocusMinutes: number;
  customBreakMinutes: number;
  youtubeUrl: string;
  overlayOpacity: number; // 0-100
  ambientMode: boolean;
  showQuotes: boolean;
  spotifySkipped: boolean;
}

export interface FocusTimerState {
  status: TimerStatus;
  mode: FocusMode;
  phase: TimerPhase;
  focusMinutes: number;
  breakMinutes: number;
  // Timestamp-based for accuracy across tab switches
  startedAt: number | null;
  endsAt: number | null;
  // For pause/resume
  remainingMs: number | null;
  // Session tracking
  sessionStartedAt: number | null;
  totalFocusMs: number; // Accumulated focus time for current full session
}

export interface FocusStreakState {
  count: number;
  lastActiveDate: string | null;
}

export interface FocusData {
  schemaVersion: number;
  sessions: FocusSession[];
  tasksByDate: Record<string, FocusTask[]>;
  dailyGoals: Record<string, string>;
  goals: FocusGoal[];
  preferences: FocusPreferences;
  timer: FocusTimerState;
  streak: FocusStreakState;
  ambientSounds: AmbientSound[];
}

const STORAGE_KEY = 'focus-dashboard:v1';
const SCHEMA_VERSION = 1;

const DEFAULT_AMBIENT_SOUNDS: AmbientSound[] = [
  { id: 'rain', name: 'Rain', icon: '🌧️', enabled: false, volume: 50 },
  { id: 'forest', name: 'Forest', icon: '🌲', enabled: false, volume: 50 },
  { id: 'fire', name: 'Fireplace', icon: '🔥', enabled: false, volume: 50 },
  { id: 'waves', name: 'Ocean Waves', icon: '🌊', enabled: false, volume: 50 },
  { id: 'cafe', name: 'Café', icon: '☕', enabled: false, volume: 50 },
];

const DEFAULT_PREFERENCES: FocusPreferences = {
  theme: 'light',
  skin: 'default',
  customFocusMinutes: 35,
  customBreakMinutes: 10,
  youtubeUrl: '',
  overlayOpacity: 40,
  ambientMode: false,
  showQuotes: true,
  spotifySkipped: false,
};

const DEFAULT_TIMER: FocusTimerState = {
  status: 'idle',
  mode: 'pomodoro',
  phase: 'focus',
  focusMinutes: 25,
  breakMinutes: 5,
  startedAt: null,
  endsAt: null,
  remainingMs: null,
  sessionStartedAt: null,
  totalFocusMs: 0,
};

function createTaskSlots(): FocusTask[] {
  return Array.from({ length: 3 }).map((_, i) => ({
    id: `task-${i + 1}-${Date.now()}`,
    text: '',
    done: false,
  }));
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getDefaultFocusData(today: string = getDateKey()): FocusData {
  return {
    schemaVersion: SCHEMA_VERSION,
    sessions: [],
    tasksByDate: { [today]: createTaskSlots() },
    dailyGoals: { [today]: '' },
    goals: [],
    preferences: DEFAULT_PREFERENCES,
    timer: DEFAULT_TIMER,
    streak: { count: 0, lastActiveDate: null },
    ambientSounds: DEFAULT_AMBIENT_SOUNDS,
  };
}

function migrateData(parsed: Partial<FocusData>): FocusData | null {
  // Future migrations would go here
  return null;
}

export function loadFocusData(): FocusData {
  if (typeof window === 'undefined') {
    return getDefaultFocusData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = getDefaultFocusData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const parsed = JSON.parse(raw) as Partial<FocusData>;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) {
      const migrated = parsed ? migrateData(parsed) : null;
      if (migrated) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
      const fresh = getDefaultFocusData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const today = getDateKey();
    const tasksByDate = parsed.tasksByDate ?? {};
    if (!tasksByDate[today] || tasksByDate[today]?.length !== 3) {
      tasksByDate[today] = createTaskSlots();
    }

    const dailyGoals = parsed.dailyGoals ?? {};
    if (dailyGoals[today] === undefined) {
      dailyGoals[today] = '';
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      sessions: parsed.sessions ?? [],
      tasksByDate,
      dailyGoals,
      goals: parsed.goals ?? [],
      preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences ?? {}) },
      timer: { ...DEFAULT_TIMER, ...(parsed.timer ?? {}) },
      streak: {
        count: parsed.streak?.count ?? 0,
        lastActiveDate: parsed.streak?.lastActiveDate ?? null,
      },
      ambientSounds: parsed.ambientSounds ?? DEFAULT_AMBIENT_SOUNDS,
    };
  } catch {
    const fresh = getDefaultFocusData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

export function saveFocusData(data: FocusData): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useFocusData() {
  const [data, setData] = useState<FocusData>(() => getDefaultFocusData());
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stored = loadFocusData();
    setData(stored);
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    saveFocusData(data);
  }, [data, isReady]);

  // Ensure today's tasks exist
  useEffect(() => {
    if (!isReady) return;
    const today = getDateKey();
    if (!data.tasksByDate[today] || data.tasksByDate[today].length !== 3) {
      setData((prev) => ({
        ...prev,
        tasksByDate: {
          ...prev.tasksByDate,
          [today]: createTaskSlots(),
        },
      }));
    }
  }, [data.tasksByDate, isReady]);

  // Ensure today's daily goal exists
  useEffect(() => {
    if (!isReady) return;
    const today = getDateKey();
    if (data.dailyGoals[today] === undefined) {
      setData((prev) => ({
        ...prev,
        dailyGoals: {
          ...prev.dailyGoals,
          [today]: '',
        },
      }));
    }
  }, [data.dailyGoals, isReady]);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setData(loadFocusData());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateData = useCallback((updater: (prev: FocusData) => FocusData) => {
    setData(updater);
  }, []);

  return { data, setData, updateData, isReady };
}

// Streak helpers
export function getSoftStreakValue(streak: FocusStreakState, today: string): number {
  if (!streak.lastActiveDate) return 0;
  const daysSince = daysBetween(parseDateKey(streak.lastActiveDate), parseDateKey(today));
  const daysMissed = Math.max(0, daysSince - 1);
  return Math.max(0, streak.count - daysMissed);
}

export function updateStreakForSession(
  streak: FocusStreakState,
  sessionDate: string
): FocusStreakState {
  if (!streak.lastActiveDate) {
    return { count: 1, lastActiveDate: sessionDate };
  }

  if (streak.lastActiveDate === sessionDate) {
    return streak;
  }

  const daysSince = daysBetween(parseDateKey(streak.lastActiveDate), parseDateKey(sessionDate));
  const daysMissed = Math.max(0, daysSince - 1);
  const decayed = Math.max(0, streak.count - daysMissed);

  return {
    count: decayed + 1,
    lastActiveDate: sessionDate,
  };
}

// Stats helpers
export function getSessionStats(sessions: FocusSession[], today: string) {
  const todayDate = parseDateKey(today);
  const weekStart = new Date(todayDate);
  weekStart.setDate(todayDate.getDate() - todayDate.getDay());
  const monthStart = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);

  const todaySessions = sessions.filter((s) => s.date === today);
  const weekSessions = sessions.filter((s) => {
    const d = parseDateKey(s.date);
    return d >= weekStart && d <= todayDate;
  });
  const monthSessions = sessions.filter((s) => {
    const d = parseDateKey(s.date);
    return d >= monthStart && d <= todayDate;
  });

  return {
    today: {
      sessions: todaySessions.length,
      minutes: todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    },
    week: {
      sessions: weekSessions.length,
      minutes: weekSessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    },
    month: {
      sessions: monthSessions.length,
      minutes: monthSessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    },
  };
}

// Timer duration presets
export function getModeDurations(mode: FocusMode, customFocus: number, customBreak: number) {
  switch (mode) {
    case 'pomodoro':
      return { focus: 25, break: 5 };
    case 'deepwork':
      return { focus: 45, break: 10 };
    case 'custom':
      return { focus: customFocus, break: customBreak };
    case 'stopwatch':
      return { focus: 0, break: 0 }; // Unlimited
  }
}
