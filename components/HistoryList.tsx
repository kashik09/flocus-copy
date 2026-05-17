'use client';

import { useMemo, useState } from 'react';
import type { Session, FocusMode, Goal } from '@/lib/storage';
import { formatShortDate } from '@/lib/time';

const modeOptions: Array<{ value: FocusMode | 'all'; label: string }> = [
  { value: 'all', label: 'All modes' },
  { value: 'pomodoro', label: 'Pomodoro' },
  { value: 'deepwork', label: 'Deep Work' },
  { value: 'custom', label: 'Custom' },
];

export function HistoryList({
  sessions,
  goals,
}: {
  sessions: Session[];
  goals: Goal[];
}) {
  const [modeFilter, setModeFilter] = useState<FocusMode | 'all'>('all');
  const [goalFilter, setGoalFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const goalLookup = useMemo(
    () =>
      goals.reduce<Record<string, Goal>>((acc, goal) => {
        acc[goal.id] = goal;
        return acc;
      }, {}),
    [goals]
  );

  const filtered = useMemo(() => {
    return sessions.filter((session) => {
      if (modeFilter !== 'all' && session.mode !== modeFilter) return false;
      if (goalFilter !== 'all' && session.goalId !== goalFilter) return false;
      if (!query.trim()) return true;
      return session.intention.toLowerCase().includes(query.toLowerCase());
    });
  }, [sessions, modeFilter, goalFilter, query]);

  const grouped = useMemo(() => {
    return filtered.reduce<Record<string, Session[]>>((acc, session) => {
      acc[session.date] = acc[session.date] || [];
      acc[session.date].push(session);
      return acc;
    }, {});
  }, [filtered]);

  const sortedDates = Object.keys(grouped).sort((a, b) => (a > b ? -1 : 1));

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Sessions</p>
          <h2 className="mt-3 text-2xl font-semibold">History log</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={modeFilter}
            onChange={(event) => setModeFilter(event.target.value as FocusMode | 'all')}
            className="input h-10 text-sm"
          >
            {modeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={goalFilter}
            onChange={(event) => setGoalFilter(event.target.value)}
            className="input h-10 text-sm"
          >
            <option value="all">All goals</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
                {goal.isArchived ? ' (archived)' : ''}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search intention"
            className="input h-10 text-sm"
          />
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {sortedDates.length === 0 && (
          <p className="text-sm text-muted">No sessions yet. Your focus story will appear here.</p>
        )}
        {sortedDates.map((date) => (
          <div key={date} className="space-y-3">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-muted">
              <span>{formatShortDate(date)}</span>
              <span>{grouped[date].length} sessions</span>
            </div>
            <div className="grid gap-3">
              {grouped[date].map((session) => (
                <article
                  key={session.id}
                  className="rounded-2xl border border-border bg-surface px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-medium text-foreground">{session.intention}</p>
                      <p className="text-xs text-muted">
                        {session.mode} | {session.durationMinutes} min
                      </p>
                    </div>
                    <div className="text-xs text-muted">
                      Mood {session.mood} | {session.energy}
                    </div>
                  </div>
                  {session.goalId && goalLookup[session.goalId] && (
                    <p className="mt-2 text-xs text-muted">
                      Linked to: {goalLookup[session.goalId].title}
                    </p>
                  )}
                  {session.note && (
                    <p className="mt-2 text-xs text-muted">"{session.note}"</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
