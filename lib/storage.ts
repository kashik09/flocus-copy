'use client';

import { useEffect, useState } from 'react';
import { daysBetween, getDateKey, parseDateKey } from '@/lib/time';

export type FocusMode = 'pomodoro' | 'deepwork' | 'custom';
export type EnergyLevel = 'low' | 'mid' | 'high';
export type TimerPhase = 'focus' | 'break';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'log';

export interface Session {
  id: string;
  startTime: number;
  endTime: number;
  durationMinutes: number;
  mode: FocusMode;
  intention: string;
  goalId?: string | null;
  mood: number;
  energy: EnergyLevel;
  note?: string;
  date: string;
}

export interface Goal {
  id: string;
  title: string;
  deadline?: string;
  progress: number;
  createdAt: number;
  isArchived: boolean;
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Preferences {
  theme: string;
  soundsEnabled: boolean;
  confettiEnabled: boolean;
  customFocusMinutes: number;
  customBreakMinutes: number;
}

export interface TimerState {
  status: TimerStatus;
  mode: FocusMode;
  focusMinutes: number;
  breakMinutes: number;
  intention: string;
  goalId: string | null;
  phase: TimerPhase;
  startedAt: number | null;
  endsAt: number | null;
  remainingSeconds: number | null;
  sessionStart: number | null;
  completedAt: number | null;
}

export interface StreakState {
  count: number;
  lastActiveDate: string | null;
}

export interface AppData {
  schemaVersion: number;
  sessions: Session[];
  tasksByDate: Record<string, TaskItem[]>;
  dailyGoals: Record<string, string>;
  goals: Goal[];
  preferences: Preferences;
  timer: TimerState;
  streak: StreakState;
}

const STORAGE_KEY = 'flocus-dashboard:v1';
const SCHEMA_VERSION = 2;

const DEFAULT_PREFERENCES: Preferences = {
  theme: 'light',
  soundsEnabled: true,
  confettiEnabled: true,
  customFocusMinutes: 35,
  customBreakMinutes: 10,
};

const DEFAULT_TIMER: TimerState = {
  status: 'idle',
  mode: 'pomodoro',
  focusMinutes: 25,
  breakMinutes: 5,
  intention: 'Make space to begin',
  goalId: null,
  phase: 'focus',
  startedAt: null,
  endsAt: null,
  remainingSeconds: null,
  sessionStart: null,
  completedAt: null,
};

function createTaskSlots() {
  return Array.from({ length: 3 }).map((_, index) => ({
    id: `task-${index + 1}`,
    text: '',
    done: false,
  }));
}

export function getDefaultData(today: string = getDateKey()): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    sessions: [],
    tasksByDate: {
      [today]: createTaskSlots(),
    },
    dailyGoals: {
      [today]: 'Show up gently.',
    },
    goals: [],
    preferences: DEFAULT_PREFERENCES,
    timer: DEFAULT_TIMER,
    streak: { count: 0, lastActiveDate: null },
  };
}

function migrateData(parsed: Partial<AppData>): AppData | null {
  if (parsed.schemaVersion === 1) {
    const today = getDateKey();
    return {
      schemaVersion: SCHEMA_VERSION,
      sessions: parsed.sessions ?? [],
      tasksByDate: parsed.tasksByDate ?? { [today]: createTaskSlots() },
      dailyGoals: parsed.dailyGoals ?? {},
      goals: parsed.goals ?? [],
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      timer: {
        ...DEFAULT_TIMER,
        ...(parsed.timer ?? {}),
      },
      streak: {
        count: parsed.streak?.count ?? 0,
        lastActiveDate: parsed.streak?.lastActiveDate ?? null,
      },
    };
  }

  return null;
}

export function loadAppData(): AppData {
  if (typeof window === 'undefined') {
    return getDefaultData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = getDefaultData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) {
      const migrated = parsed ? migrateData(parsed) : null;
      if (migrated) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
      const fresh = getDefaultData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const today = getDateKey();
    const tasksByDate = parsed.tasksByDate ?? {};
    if (!tasksByDate[today] || tasksByDate[today]?.length !== 3) {
      tasksByDate[today] = createTaskSlots();
    }

    const dailyGoals = parsed.dailyGoals ?? {};
    if (!dailyGoals[today]) {
      dailyGoals[today] = '';
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      sessions: parsed.sessions ?? [],
      tasksByDate,
      dailyGoals,
      goals: parsed.goals ?? [],
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      timer: {
        ...DEFAULT_TIMER,
        ...(parsed.timer ?? {}),
      },
      streak: {
        count: parsed.streak?.count ?? 0,
        lastActiveDate: parsed.streak?.lastActiveDate ?? null,
      },
    };
  } catch (error) {
    const fresh = getDefaultData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

export function saveAppData(data: AppData) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useAppData() {
  const [data, setData] = useState<AppData>(() => getDefaultData());
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stored = loadAppData();
    setData(stored);
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    saveAppData(data);
  }, [data, isReady]);

  useEffect(() => {
    if (!isReady) return;
    const today = getDateKey();
    const existing = data.tasksByDate[today];
    if (!existing || existing.length !== 3) {
      setData((prev) => ({
        ...prev,
        tasksByDate: {
          ...prev.tasksByDate,
          [today]: createTaskSlots(),
        },
      }));
    }
  }, [data.tasksByDate, isReady]);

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

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setData(loadAppData());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return { data, setData, isReady };
}

export function getSoftStreakValue(streak: StreakState, today: string) {
  if (!streak.lastActiveDate) return 0;
  const daysSince = daysBetween(parseDateKey(streak.lastActiveDate), parseDateKey(today));
  const daysMissed = Math.max(0, daysSince - 1);
  return Math.max(0, streak.count - daysMissed);
}

export function updateStreakForDate(streak: StreakState, sessionDate: string): StreakState {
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

export function createSessionId() {
  return createId();
}

export function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
