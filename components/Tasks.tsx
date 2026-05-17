'use client';

import { useState } from 'react';
import type { AppData, TaskItem } from '@/lib/storage';
import { getDateKey } from '@/lib/time';

export function Tasks({
  data,
  onUpdate,
}: {
  data: AppData;
  onUpdate: React.Dispatch<React.SetStateAction<AppData>>;
}) {
  const [sparkleAt, setSparkleAt] = useState<number | null>(null);
  const today = getDateKey();
  const tasks = data.tasksByDate[today] ?? [];

  const updateTasks = (nextTasks: TaskItem[]) => {
    onUpdate((prev) => ({
      ...prev,
      tasksByDate: {
        ...prev.tasksByDate,
        [today]: nextTasks,
      },
    }));
  };

  const toggleTask = (index: number) => {
    const next = tasks.map((task, idx) =>
      idx === index ? { ...task, done: !task.done } : task
    );
    updateTasks(next);

    if (!tasks[index]?.done && data.preferences.confettiEnabled) {
      setSparkleAt(Date.now());
    }
  };

  const updateText = (index: number, value: string) => {
    const next = tasks.map((task, idx) =>
      idx === index ? { ...task, text: value } : task
    );
    updateTasks(next);
  };

  const completedCount = tasks.filter((task) => task.done).length;
  const progressWidth = `${(completedCount / 3) * 100}%`;

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted">Today</p>
          <h2 className="mt-3 text-2xl font-semibold">Three gentle priorities</h2>
        </div>
        <div className="text-xs text-muted">{completedCount}/3 done</div>
      </div>

      <div className="mt-4 h-1.5 w-full rounded-full bg-border/40">
        <div className="h-full rounded-full bg-[color:var(--primary)]" style={{ width: progressWidth }} />
      </div>

      <div className="relative mt-6 space-y-3">
        {sparkleAt && (
          <div key={sparkleAt} className="pointer-events-none absolute -top-4 right-4">
            <div className="confetti-burst" />
          </div>
        )}
        {tasks.map((task, index) => (
          <label
            key={task.id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3"
          >
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(index)}
              className="size-4 rounded border-border text-[color:var(--primary)]"
            />
            <input
              type="text"
              value={task.text}
              onChange={(event) => updateText(index, event.target.value)}
              placeholder={`Task ${index + 1}`}
              maxLength={80}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        No backlog here. Tomorrow brings a fresh canvas.
      </p>
    </section>
  );
}
