'use client';

import type { FocusData } from '@/lib/focus-storage';

interface SpotifyTooltipProps {
  data: FocusData;
  onUpdate: (updater: (prev: FocusData) => FocusData) => void;
}

export function SpotifyTooltip({ data, onUpdate }: SpotifyTooltipProps) {
  const { preferences } = data;

  if (preferences.spotifySkipped) return null;

  const handleConnect = () => {
    window.open('https://accounts.spotify.com/login', '_blank');
  };

  const handleSkip = () => {
    onUpdate((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        spotifySkipped: true,
      },
    }));
  };

  return (
    <div className="card p-4 sm:p-5 border-l-4 border-l-green-500">
      <div className="flex items-start gap-3">
        <span className="text-2xl">🎵</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-foreground mb-3">
            Log in to Spotify web player, then refresh to enjoy our playlists in full!
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleConnect}
              className="btn-primary text-xs py-2"
            >
              Connect Spotify
            </button>
            <button onClick={handleSkip} className="btn-ghost text-xs py-2">
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
