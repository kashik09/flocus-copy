import { Metadata } from 'next';
import { FocusDashboard } from '@/components/focus/FocusDashboard';

export const metadata: Metadata = {
  title: 'Focus | My Focus Dashboard',
  description: 'A calm, aesthetic focus timer with ambient sounds, goals, and stats.',
};

export default function FocusPage() {
  return <FocusDashboard />;
}
