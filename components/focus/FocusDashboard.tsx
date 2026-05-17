'use client';

import { useFocusData } from '@/lib/focus-storage';
import { TimerCard } from './TimerCard';
import { TasksCard } from './TasksCard';
import { GoalsCard } from './GoalsCard';
import { StatsCard } from './StatsCard';
import { AmbientSoundsPanel } from './AmbientSoundsPanel';
import { ThemeControls } from './ThemeControls';
import { SpotifyTooltip } from './SpotifyTooltip';
import { QuoteDisplay } from './QuoteDisplay';
import { YoutubeBackground } from './YoutubeBackground';
import { AmbientModeView } from './AmbientModeView';

export function FocusDashboard() {
  const { data, updateData, isReady } = useFocusData();

  if (!isReady) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  // Ambient mode - minimal UI
  if (data.preferences.ambientMode) {
    return (
      <>
        <YoutubeBackground data={data} />
        <AmbientModeView data={data} onUpdate={updateData} />
      </>
    );
  }

  return (
    <>
      <YoutubeBackground data={data} />

      <div className="space-y-8">
        {/* Quote of the day */}
        <QuoteDisplay data={data} />

        {/* Main grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column - Timer */}
          <div className="lg:col-span-2">
            <TimerCard data={data} onUpdate={updateData} />
          </div>

          {/* Right column - Stats */}
          <div>
            <StatsCard data={data} />
          </div>
        </div>

        {/* Secondary grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Tasks */}
          <TasksCard data={data} onUpdate={updateData} />

          {/* Goals */}
          <GoalsCard data={data} onUpdate={updateData} />

          {/* Ambient Sounds */}
          <AmbientSoundsPanel data={data} onUpdate={updateData} />
        </div>

        {/* Spotify tooltip */}
        <SpotifyTooltip data={data} onUpdate={updateData} />

        {/* Theme controls - collapsible */}
        <details className="group">
          <summary className="cursor-pointer list-none">
            <div className="flex items-center gap-2 text-muted hover:text-foreground transition">
              <svg
                className="w-4 h-4 transition-transform group-open:rotate-90"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-sm font-medium">Customize Appearance</span>
            </div>
          </summary>
          <div className="mt-4">
            <ThemeControls data={data} onUpdate={updateData} />
          </div>
        </details>
      </div>
    </>
  );
}
