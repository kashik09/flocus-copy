'use client';

import { Timer } from '@/components/Timer';
import { Tasks } from '@/components/Tasks';
import { Streak } from '@/components/Streak';
import { Goals } from '@/components/Goals';
import { useAppData } from '@/lib/storage';

export default function DashboardPage() {
  const { data, setData, isReady } = useAppData();

  if (!isReady) {
    return null;
  }

  return (
    <div className="space-y-8">
      <Goals data={data} onUpdate={setData} />
      <Timer data={data} onUpdate={setData} />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Tasks data={data} onUpdate={setData} />
        <Streak data={data} />
      </div>
    </div>
  );
}
