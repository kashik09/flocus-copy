'use client';

import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppData } from '@/lib/storage';

export default function SettingsPage() {
  const { data, setData, isReady } = useAppData();

  if (!isReady) {
    return null;
  }

  const updatePreference = (key: 'soundsEnabled' | 'confettiEnabled', value: boolean) => {
    setData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  const updateCustom = (key: 'customFocusMinutes' | 'customBreakMinutes', value: string) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return;
    const clamped = Math.min(Math.max(numeric, 5), 90);
    setData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: clamped,
      },
      timer:
        prev.timer.status === 'idle' && prev.timer.mode === 'custom'
          ? {
              ...prev.timer,
              focusMinutes:
                key === 'customFocusMinutes'
                  ? clamped
                  : prev.preferences.customFocusMinutes,
              breakMinutes:
                key === 'customBreakMinutes'
                  ? clamped
                  : prev.preferences.customBreakMinutes,
            }
          : prev.timer,
    }));
  };

  const handleThemePersist = (value: string) => {
    setData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: value,
      },
    }));
  };

  return (
    <div className="space-y-8">
      <section className="card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Theme</p>
        <h1 className="mt-3 text-3xl font-semibold">Set the atmosphere</h1>
        <p className="mt-2 text-sm text-muted">
          Pick a palette that feels calm and supportive right now.
        </p>
        <div className="mt-4">
          <ThemeToggle onChange={handleThemePersist} />
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Preferences</p>
        <h2 className="mt-3 text-2xl font-semibold">Soft settings</h2>
        <div className="mt-6 space-y-4">
          <label className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-sm">
            <span>Sounds (coming soon)</span>
            <input
              type="checkbox"
              checked={data.preferences.soundsEnabled}
              onChange={(event) => updatePreference('soundsEnabled', event.target.checked)}
              className="size-4"
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-sm">
            <span>Celebration on task completion</span>
            <input
              type="checkbox"
              checked={data.preferences.confettiEnabled}
              onChange={(event) => updatePreference('confettiEnabled', event.target.checked)}
              className="size-4"
            />
          </label>
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-muted">Custom mode</p>
        <h2 className="mt-3 text-2xl font-semibold">Default focus rhythm</h2>
        <p className="mt-2 text-sm text-muted">
          These defaults are used whenever you pick Custom mode.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="flex flex-1 flex-col gap-2 text-xs uppercase tracking-[0.3em] text-muted">
            Focus minutes
            <input
              type="number"
              min={5}
              max={90}
              value={data.preferences.customFocusMinutes}
              onChange={(event) => updateCustom('customFocusMinutes', event.target.value)}
              className="input"
            />
          </label>
          <label className="flex flex-1 flex-col gap-2 text-xs uppercase tracking-[0.3em] text-muted">
            Break minutes
            <input
              type="number"
              min={5}
              max={90}
              value={data.preferences.customBreakMinutes}
              onChange={(event) => updateCustom('customBreakMinutes', event.target.value)}
              className="input"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
