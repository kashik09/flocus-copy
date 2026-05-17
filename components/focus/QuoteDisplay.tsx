'use client';

import { getDateKey } from '@/lib/time';
import { getQuoteOfDay } from '@/lib/quotes';
import type { FocusData } from '@/lib/focus-storage';

interface QuoteDisplayProps {
  data: FocusData;
}

export function QuoteDisplay({ data }: QuoteDisplayProps) {
  const { preferences } = data;

  if (!preferences.showQuotes) return null;

  const today = getDateKey();
  const quote = getQuoteOfDay(today);

  return (
    <div className="text-center py-4">
      <p className="text-lg sm:text-xl font-display text-foreground italic">
        &ldquo;{quote.text}&rdquo;
      </p>
      {quote.author && (
        <p className="text-sm text-muted mt-2">— {quote.author}</p>
      )}
    </div>
  );
}
