'use client';

import type { AppData } from '@/lib/storage';
import { getDateKey } from '@/lib/time';
import { getSoftStreakValue } from '@/lib/storage';

export function Streak({ data }: { data: AppData }) {
  const today = getDateKey();
  const softStreak = getSoftStreakValue(data.streak, today);
  const progress = Math.min(1, softStreak / 7);

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Soft streak</p>
          <h2 className="mt-3 text-2xl font-semibold">{softStreak} day glow</h2>
        </div>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
          gentle streak
        </span>
      </div>
      <p className="mt-3 text-sm text-muted">
        We count every day you showed up, and we soften the dips when life happens.
      </p>
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Weekly flow</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-border/40">
          <div className="h-full rounded-full bg-[color:var(--primary)]" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </section>
  );
}
