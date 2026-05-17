'use client';

import { getDateKey } from '@/lib/time';
import { FocusData, getSoftStreakValue, getSessionStats } from '@/lib/focus-storage';

interface StatsCardProps {
  data: FocusData;
}

export function StatsCard({ data }: StatsCardProps) {
  const today = getDateKey();
  const streak = getSoftStreakValue(data.streak, today);
  const stats = getSessionStats(data.sessions, today);

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="card p-5 sm:p-6">
      {/* Streak */}
      <div className="text-center mb-6 pb-6 border-b border-border">
        <div className="text-4xl mb-1">🔥</div>
        <div className="text-3xl font-bold text-foreground">{streak}</div>
        <div className="text-sm text-muted">day streak</div>
        {streak > 0 && (
          <p className="text-xs text-muted mt-2">
            Keep it going! Each day builds momentum.
          </p>
        )}
        {streak === 0 && data.sessions.length > 0 && (
          <p className="text-xs text-muted mt-2">
            Start a focus session to begin your streak.
          </p>
        )}
      </div>

      {/* Stats grid */}
      <div className="space-y-4">
        {/* Today */}
        <div>
          <div className="text-xs text-muted uppercase tracking-wider mb-2">
            Today
          </div>
          <div className="flex justify-between">
            <div>
              <span className="text-xl font-semibold text-foreground">
                {formatTime(stats.today.minutes)}
              </span>
              <span className="text-sm text-muted ml-1">focused</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-semibold text-foreground">
                {stats.today.sessions}
              </span>
              <span className="text-sm text-muted ml-1">
                session{stats.today.sessions !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* This Week */}
        <div>
          <div className="text-xs text-muted uppercase tracking-wider mb-2">
            This Week
          </div>
          <div className="flex justify-between">
            <div>
              <span className="text-xl font-semibold text-foreground">
                {formatTime(stats.week.minutes)}
              </span>
              <span className="text-sm text-muted ml-1">focused</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-semibold text-foreground">
                {stats.week.sessions}
              </span>
              <span className="text-sm text-muted ml-1">
                session{stats.week.sessions !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* This Month */}
        <div>
          <div className="text-xs text-muted uppercase tracking-wider mb-2">
            This Month
          </div>
          <div className="flex justify-between">
            <div>
              <span className="text-xl font-semibold text-foreground">
                {formatTime(stats.month.minutes)}
              </span>
              <span className="text-sm text-muted ml-1">focused</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-semibold text-foreground">
                {stats.month.sessions}
              </span>
              <span className="text-sm text-muted ml-1">
                session{stats.month.sessions !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {data.sessions.length === 0 && (
        <p className="text-center text-sm text-muted mt-6">
          Complete your first focus session to see your stats.
        </p>
      )}
    </div>
  );
}
