'use client';

import { useState } from 'react';
import { getDateKey } from '@/lib/time';
import type { FocusData } from '@/lib/focus-storage';

interface TasksCardProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

export function TasksCard({ data, onUpdate }: TasksCardProps) {
  const today = getDateKey();
  const tasks = data.tasksByDate[today] ?? [];
  const [celebrateIndex, setCelebrateIndex] = useState<number | null>(null);

  const handleTextChange = (index: number, text: string) => {
    onUpdate((prev) => {
      const todayTasks = [...(prev.tasksByDate[today] ?? [])];
      if (todayTasks[index]) {
        todayTasks[index] = { ...todayTasks[index], text };
      }
      return {
        ...prev,
        tasksByDate: {
          ...prev.tasksByDate,
          [today]: todayTasks,
        },
      };
    });
  };

  const handleToggle = (index: number) => {
    const task = tasks[index];
    if (!task) return;

    const newDone = !task.done;

    // Trigger celebration animation
    if (newDone && task.text.trim()) {
      setCelebrateIndex(index);
      setTimeout(() => setCelebrateIndex(null), 800);
    }

    onUpdate((prev) => {
      const todayTasks = [...(prev.tasksByDate[today] ?? [])];
      if (todayTasks[index]) {
        todayTasks[index] = { ...todayTasks[index], done: newDone };
      }
      return {
        ...prev,
        tasksByDate: {
          ...prev.tasksByDate,
          [today]: todayTasks,
        },
      };
    });
  };

  const completedCount = tasks.filter((t) => t.done && t.text.trim()).length;
  const totalWithText = tasks.filter((t) => t.text.trim()).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Today&apos;s Tasks</h3>
        {totalWithText > 0 && (
          <span className="text-xs text-muted">
            {completedCount}/{totalWithText} done
          </span>
        )}
      </div>

      <div className="space-y-3">
        {tasks.map((task, index) => (
          <div key={task.id} className="relative flex items-center gap-3">
            {/* Checkbox */}
            <button
              onClick={() => handleToggle(index)}
              className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition ${
                task.done
                  ? 'bg-[color:var(--primary)] border-[color:var(--primary)]'
                  : 'border-border hover:border-[color:var(--primary)]'
              }`}
            >
              {task.done && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="3"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              )}
            </button>

            {/* Input */}
            <input
              type="text"
              value={task.text}
              onChange={(e) => handleTextChange(index, e.target.value)}
              placeholder={`Task ${index + 1}`}
              className={`flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted/50 transition ${
                task.done ? 'line-through text-muted' : ''
              }`}
              maxLength={80}
            />

            {/* Celebration animation */}
            {celebrateIndex === index && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 confetti-burst pointer-events-none" />
            )}
          </div>
        ))}
      </div>

      <p className="text-xs text-muted mt-4">
        Keep it to 3 things. Focus wins.
      </p>
    </div>
  );
}
