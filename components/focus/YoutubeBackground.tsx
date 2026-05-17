'use client';

import { parseYoutubeUrl, getYoutubeEmbedUrl } from '@/lib/youtube';
import type { FocusData } from '@/lib/focus-storage';

interface YoutubeBackgroundProps {
  data: FocusData;
}

export function YoutubeBackground({ data }: YoutubeBackgroundProps) {
  const { preferences } = data;
  const videoId = parseYoutubeUrl(preferences.youtubeUrl);

  if (!videoId) return null;

  const embedUrl = getYoutubeEmbedUrl(videoId);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* YouTube iframe */}
      <iframe
        src={embedUrl}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full"
        allow="autoplay; encrypted-media"
        allowFullScreen
        title="Background video"
      />

      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black transition-opacity"
        style={{ opacity: preferences.overlayOpacity / 100 }}
      />
    </div>
  );
}
