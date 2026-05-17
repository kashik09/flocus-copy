'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import { useAppData } from '@/lib/storage';

export function ClientInit() {
  const { data, isReady } = useAppData();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!isReady) return;
    if (data.preferences.theme && data.preferences.theme !== theme) {
      setTheme(data.preferences.theme);
    }
  }, [data.preferences.theme, isReady, setTheme, theme]);

  return null;
}
