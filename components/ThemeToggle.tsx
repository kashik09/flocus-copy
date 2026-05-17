'use client';

import { useTheme } from 'next-themes';

const options = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'mist', label: 'Mist' },
  { value: 'ember', label: 'Ember' },
];

export function ThemeToggle({
  onChange,
}: {
  onChange?: (theme: string) => void;
}) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`pill ${theme === option.value ? 'pill-active' : ''}`}
          onClick={() => {
            setTheme(option.value);
            onChange?.(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
