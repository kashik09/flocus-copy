'use client';

import { useState } from 'react';
import type { EnergyLevel, FocusGoal } from '@/lib/focus-storage';

interface SessionLogModalProps {
  isOpen: boolean;
  durationMinutes: number;
  goals: FocusGoal[];
  onSave: (data: {
    mood: number;
    energy: EnergyLevel;
    intention?: string;
    note?: string;
    goalId?: string | null;
  }) => void;
  onSkip: () => void;
}

export function SessionLogModal({
  isOpen,
  durationMinutes,
  goals,
  onSave,
  onSkip,
}: SessionLogModalProps) {
  const [mood, setMood] = useState<number>(3);
  const [energy, setEnergy] = useState<EnergyLevel>('mid');
  const [intention, setIntention] = useState('');
  const [note, setNote] = useState('');
  const [goalId, setGoalId] = useState<string>('');

  if (!isOpen) return null;

  const activeGoals = goals.filter((g) => !g.isArchived);

  const handleSave = () => {
    onSave({
      mood,
      energy,
      intention: intention.trim() || undefined,
      note: note.trim() || undefined,
      goalId: goalId || null,
    });
  };

  const moodEmojis = ['😔', '😐', '🙂', '😊', '🤩'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative card max-w-md w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold text-foreground mb-1">
          Session Complete
        </h2>
        <p className="text-muted text-sm mb-6">
          {durationMinutes} minutes of focus. Nice work.
        </p>

        {/* Mood */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-foreground mb-2">
            How are you feeling?
          </label>
          <div className="flex gap-2">
            {moodEmojis.map((emoji, i) => (
              <button
                key={i}
                onClick={() => setMood(i + 1)}
                className={`w-10 h-10 rounded-full text-xl transition ${
                  mood === i + 1
                    ? 'bg-[color:var(--primary)] scale-110'
                    : 'bg-surface hover:bg-[color:var(--border)]'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Energy */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-foreground mb-2">
            Energy level
          </label>
          <div className="flex gap-2">
            {(['low', 'mid', 'high'] as const).map((level) => (
              <button
                key={level}
                onClick={() => setEnergy(level)}
                className={`pill flex-1 capitalize ${
                  energy === level ? 'pill-active' : ''
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Intention */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-foreground mb-2">
            What were you working on?
            <span className="text-muted font-normal"> (optional)</span>
          </label>
          <input
            type="text"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="e.g., Writing documentation..."
            className="input"
            maxLength={100}
          />
        </div>

        {/* Link to Goal */}
        {activeGoals.length > 0 && (
          <div className="mb-5">
            <label className="block text-sm font-medium text-foreground mb-2">
              Link to a goal
              <span className="text-muted font-normal"> (optional)</span>
            </label>
            <select
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
              className="input"
            >
              <option value="">No goal</option>
              {activeGoals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Note */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Any notes?
            <span className="text-muted font-normal"> (optional)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Made good progress on..."
            className="input"
            maxLength={150}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onSkip} className="btn-ghost flex-1 justify-center">
            Skip
          </button>
          <button onClick={handleSave} className="btn-primary flex-1">
            Save Session
          </button>
        </div>
      </div>
    </div>
  );
}
