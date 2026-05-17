'use client';

import { HistoryList } from '@/components/HistoryList';
import { useAppData } from '@/lib/storage';
import { getDateKey, parseDateKey, startOfMonth, startOfWeek } from '@/lib/time';

export default function HistoryPage() {
  const { data, isReady } = useAppData();

  if (!isReady) {
    return null;
  }

  const todayKey = getDateKey();
  const weekStart = startOfWeek();
  const monthStart = startOfMonth();

  const stats = data.sessions.reduce(
    (acc, session) => {
      const sessionDate = parseDateKey(session.date);
      const minutes = session.durationMinutes;
      if (session.date === todayKey) {
        acc.minutesToday += minutes;
        acc.sessionsToday += 1;
      }
      if (sessionDate >= weekStart) {
        acc.minutesWeek += minutes;
        acc.sessionsWeek += 1;
      }
      if (sessionDate >= monthStart) {
        acc.minutesMonth += minutes;
        acc.sessionsMonth += 1;
      }
      return acc;
    },
    {
      minutesToday: 0,
      minutesWeek: 0,
      minutesMonth: 0,
      sessionsToday: 0,
      sessionsWeek: 0,
      sessionsMonth: 0,
    }
  );

  return (
    <div className="space-y-8">
      <section className="card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Stats</p>
        <h1 className="mt-3 text-3xl font-semibold">Your focus rhythm</h1>
        <p className="mt-2 text-sm text-muted">
          Here is the gentle snapshot of the time you protected.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-muted">Today</p>
            <p className="mt-2 text-2xl font-semibold">{stats.minutesToday} min</p>
            <p className="text-xs text-muted">{stats.sessionsToday} sessions</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-muted">This week</p>
            <p className="mt-2 text-2xl font-semibold">{stats.minutesWeek} min</p>
            <p className="text-xs text-muted">{stats.sessionsWeek} sessions</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-muted">This month</p>
            <p className="mt-2 text-2xl font-semibold">{stats.minutesMonth} min</p>
            <p className="text-xs text-muted">{stats.sessionsMonth} sessions</p>
          </div>
        </div>
      </section>

      <HistoryList sessions={data.sessions} goals={data.goals} />
    </div>
  );
}
