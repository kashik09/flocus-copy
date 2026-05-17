/**
 * Daily quotes for the Focus Dashboard
 */

export const QUOTES = [
  { text: 'Small steps still move you forward.', author: null },
  { text: 'Start where you are.', author: 'Arthur Ashe' },
  { text: 'Done is better than perfect.', author: null },
  { text: 'You are allowed to rest.', author: null },
  { text: 'Focus on progress, not perfection.', author: null },
  { text: 'Be gentle with yourself today.', author: null },
  { text: 'One thing at a time.', author: null },
  { text: 'Your pace is valid.', author: null },
  { text: 'Breathe. Begin. Be.', author: null },
  { text: 'What you do today matters.', author: null },
  { text: 'Trust the process.', author: null },
  { text: 'Show up as you are.', author: null },
  { text: 'Tiny progress is still progress.', author: null },
  { text: 'You have everything you need to begin.', author: null },
  { text: 'Clarity comes from action, not thought.', author: 'Marie Forleo' },
  { text: 'Embrace imperfect action.', author: null },
  { text: 'The present moment is enough.', author: null },
  { text: 'You are doing better than you think.', author: null },
  { text: 'Let go of what you cannot control.', author: null },
  { text: 'Your only job is to begin.', author: null },
];

/**
 * Get quote of the day deterministically by date
 */
export function getQuoteOfDay(dateKey: string): (typeof QUOTES)[number] {
  // Use date string to generate a consistent index
  const hash = dateKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = hash % QUOTES.length;
  return QUOTES[index];
}
