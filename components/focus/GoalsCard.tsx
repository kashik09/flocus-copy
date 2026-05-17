'use client';

import { useState } from 'react';
import { getDateKey } from '@/lib/time';
import { createId, FocusData, FocusGoal } from '@/lib/focus-storage';

interface GoalsCardProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

export function GoalsCard({ data, onUpdate }: GoalsCardProps) {
  const today = getDateKey();
  const dailyGoal = data.dailyGoals[today] ?? '';
  const activeGoals = data.goals.filter((g) => !g.isArchived);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');

  const handleDailyGoalChange = (value: string) => {
    onUpdate((prev) => ({
      ...prev,
      dailyGoals: {
        ...prev.dailyGoals,
        [today]: value,
      },
    }));
  };

  const handleAddGoal = () => {
    if (!newGoalTitle.trim()) return;
    if (activeGoals.length >= 5) return;

    const goal: FocusGoal = {
      id: createId(),
      title: newGoalTitle.trim(),
      deadline: newGoalDeadline || undefined,
      progress: 0,
      createdAt: Date.now(),
      isArchived: false,
    };

    onUpdate((prev) => ({
      ...prev,
      goals: [...prev.goals, goal],
    }));

    setNewGoalTitle('');
    setNewGoalDeadline('');
    setShowAddGoal(false);
  };

  const handleUpdateGoal = (id: string, updates: Partial<FocusGoal>) => {
    onUpdate((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  };

  const handleArchiveGoal = (id: string) => {
    handleUpdateGoal(id, { isArchived: true });
    setEditingGoalId(null);
  };

  return (
    <div className="card p-5 sm:p-6">
      {/* Daily Goal */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          Today I&apos;m trying to...
        </label>
        <input
          type="text"
          value={dailyGoal}
          onChange={(e) => handleDailyGoalChange(e.target.value)}
          placeholder="e.g., finish the landing page"
          className="input"
          maxLength={100}
        />
      </div>

      {/* Big Goals */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">Big Goals</h3>
          <span className="text-xs text-muted">{activeGoals.length}/5</span>
        </div>

        {activeGoals.length === 0 && !showAddGoal && (
          <p className="text-sm text-muted mb-4">
            No active goals yet. Add one to track your progress.
          </p>
        )}

        {/* Goals list */}
        <div className="space-y-3">
          {activeGoals.map((goal) => (
            <div
              key={goal.id}
              className="p-3 rounded-xl bg-surface border border-border"
            >
              {editingGoalId === goal.id ? (
                // Edit mode
                <div className="space-y-3">
                  <input
                    type="text"
                    value={goal.title}
                    onChange={(e) =>
                      handleUpdateGoal(goal.id, { title: e.target.value })
                    }
                    className="input text-sm"
                    maxLength={60}
                  />
                  <input
                    type="date"
                    value={goal.deadline ?? ''}
                    onChange={(e) =>
                      handleUpdateGoal(goal.id, {
                        deadline: e.target.value || undefined,
                      })
                    }
                    className="input text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">Progress:</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={goal.progress}
                      onChange={(e) =>
                        handleUpdateGoal(goal.id, {
                          progress: parseInt(e.target.value),
                        })
                      }
                      className="flex-1 accent-[color:var(--primary)]"
                    />
                    <span className="text-xs text-muted w-10 text-right">
                      {goal.progress}%
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingGoalId(null)}
                      className="btn-ghost text-xs py-1.5 flex-1"
                    >
                      Done
                    </button>
                    <button
                      onClick={() => handleArchiveGoal(goal.id)}
                      className="btn-ghost text-xs py-1.5 text-red-500 hover:text-red-600"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              ) : (
                // View mode
                <button
                  onClick={() => setEditingGoalId(goal.id)}
                  className="w-full text-left"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-sm font-medium text-foreground">
                      {goal.title}
                    </span>
                    {goal.deadline && (
                      <span className="text-xs text-muted shrink-0">
                        {goal.deadline}
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[color:var(--primary)] transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add goal form */}
        {showAddGoal ? (
          <div className="mt-3 p-3 rounded-xl bg-surface border border-border space-y-3">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Goal title"
              className="input text-sm"
              maxLength={60}
              autoFocus
            />
            <input
              type="date"
              value={newGoalDeadline}
              onChange={(e) => setNewGoalDeadline(e.target.value)}
              className="input text-sm"
              placeholder="Deadline (optional)"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowAddGoal(false);
                  setNewGoalTitle('');
                  setNewGoalDeadline('');
                }}
                className="btn-ghost text-xs py-1.5 flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleAddGoal}
                disabled={!newGoalTitle.trim()}
                className="btn-primary text-xs py-1.5 flex-1 disabled:opacity-50"
              >
                Add Goal
              </button>
            </div>
          </div>
        ) : (
          activeGoals.length < 5 && (
            <button
              onClick={() => setShowAddGoal(true)}
              className="mt-3 w-full py-2 rounded-xl border border-dashed border-border text-sm text-muted hover:border-[color:var(--primary)] hover:text-[color:var(--primary)] transition"
            >
              + Add Goal
            </button>
          )
        )}
      </div>
    </div>
  );
}
