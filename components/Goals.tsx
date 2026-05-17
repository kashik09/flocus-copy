'use client';

import { useMemo } from 'react';
import type { AppData, Goal } from '@/lib/storage';
import { createId } from '@/lib/storage';
import { getDateKey } from '@/lib/time';

export function Goals({
  data,
  onUpdate,
}: {
  data: AppData;
  onUpdate: React.Dispatch<React.SetStateAction<AppData>>;
}) {
  const today = getDateKey();
  const activeGoals = useMemo(
    () => data.goals.filter((goal) => !goal.isArchived),
    [data.goals]
  );
  const archivedCount = data.goals.filter((goal) => goal.isArchived).length;

  const updateDailyGoal = (value: string) => {
    onUpdate((prev) => ({
      ...prev,
      dailyGoals: {
        ...prev.dailyGoals,
        [today]: value,
      },
    }));
  };

  const updateGoal = (id: string, changes: Partial<Goal>) => {
    onUpdate((prev) => ({
      ...prev,
      goals: prev.goals.map((goal) =>
        goal.id === id ? { ...goal, ...changes } : goal
      ),
    }));
  };

  const handleAddGoal = () => {
    if (activeGoals.length >= 5) return;
    const now = Date.now();
    onUpdate((prev) => ({
      ...prev,
      goals: [
        {
          id: createId(),
          title: 'New goal',
          deadline: undefined,
          progress: 0,
          createdAt: now,
          isArchived: false,
        },
        ...prev.goals,
      ],
    }));
  };

  const dailyGoalValue = data.dailyGoals[today] ?? '';

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Goals</p>
          <h2 className="mt-3 text-2xl font-semibold">Keep the bigger arc in view</h2>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={handleAddGoal}
          disabled={activeGoals.length >= 5}
        >
          Add goal
        </button>
      </div>

      <div className="mt-5">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Today's goal</p>
        <input
          type="text"
          maxLength={100}
          value={dailyGoalValue}
          onChange={(event) => updateDailyGoal(event.target.value)}
          placeholder="One line focus for today"
          className="input mt-3"
        />
      </div>

      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Big goals</p>
          <span className="text-xs text-muted">
            {activeGoals.length}/5 active
            {archivedCount > 0 ? ` | ${archivedCount} archived` : ''}
          </span>
        </div>
        {activeGoals.length === 0 && (
          <p className="text-sm text-muted">
            Add a big goal to keep your focus sessions tied to something larger.
          </p>
        )}
        {activeGoals.map((goal) => (
          <div
            key={goal.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1 space-y-3">
                <input
                  type="text"
                  value={goal.title}
                  onChange={(event) => updateGoal(goal.id, { title: event.target.value })}
                  onBlur={(event) => {
                    const value = event.target.value.trim();
                    if (!value) {
                      updateGoal(goal.id, { title: 'Untitled goal' });
                    }
                  }}
                  className="input"
                  placeholder="Goal title"
                  maxLength={120}
                />
                <div className="flex flex-wrap gap-3">
                  <label className="flex flex-1 flex-col gap-2 text-[0.65rem] uppercase tracking-[0.3em] text-muted">
                    Deadline
                    <input
                      type="date"
                      value={goal.deadline ?? ''}
                      onChange={(event) =>
                        updateGoal(goal.id, {
                          deadline: event.target.value || undefined,
                        })
                      }
                      className="input"
                    />
                  </label>
                  <label className="flex flex-1 flex-col gap-2 text-[0.65rem] uppercase tracking-[0.3em] text-muted">
                    Progress %
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={goal.progress}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        if (Number.isNaN(value)) return;
                        const clamped = Math.min(Math.max(value, 0), 100);
                        updateGoal(goal.id, { progress: clamped });
                      }}
                      className="input"
                    />
                  </label>
                </div>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => updateGoal(goal.id, { isArchived: true })}
              >
                Archive
              </button>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Progress</span>
                <span>{goal.progress}%</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-border/40">
                <div
                  className="h-full rounded-full bg-[color:var(--primary)]"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
