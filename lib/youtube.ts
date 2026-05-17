/**
 * Parse and validate YouTube URLs, return embed URL
 */

const YOUTUBE_REGEX =
  /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

export function parseYoutubeUrl(url: string): string | null {
  if (!url) return null;
  const match = url.match(YOUTUBE_REGEX);
  return match ? match[1] : null;
}

export function getYoutubeEmbedUrl(videoId: string): string {
  // autoplay=1, mute=1, loop=1, controls=0 for background video
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&controls=0&playlist=${videoId}&disablekb=1&modestbranding=1&showinfo=0&rel=0&iv_load_policy=3&playsinline=1`;
}

export function isValidYoutubeUrl(url: string): boolean {
  return parseYoutubeUrl(url) !== null;
}
