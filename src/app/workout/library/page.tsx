'use client';

import { useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { WORKOUT_ROUTINES, DAY_NAMES } from '@/data/routines';

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const TAB_LABELS: Record<string, string> = {
  monday: '월', tuesday: '화', wednesday: '수',
  thursday: '목', friday: '금', saturday: '토', sunday: '일',
};

export default function LibraryPage() {
  const router = useRouter();
  const [activeDay, setActiveDay] = useState<typeof DAY_ORDER[number]>('monday');
  const routine = WORKOUT_ROUTINES[activeDay];

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-white p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-white">전체 루틴</h1>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 bg-gray-900 rounded-xl p-1">
        {DAY_ORDER.map((day) => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeDay === day
                ? 'bg-green-500 text-black'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {TAB_LABELS[day]}
          </button>
        ))}
      </div>

      {/* 루틴 정보 */}
      <div>
        <h2 className="text-base font-bold text-white">{DAY_NAMES[activeDay]}</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {routine.title}
          {routine.durationMin > 0 && ` · 약 ${routine.durationMin}분`}
        </p>
      </div>

      {routine.exercises.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="text-5xl">😴</div>
          <p className="text-gray-400 text-sm">휴식일입니다. 충분히 쉬어요!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {routine.exercises.map((ex, i) => (
            <Card key={i}>
              <CardContent className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400 text-xs font-bold w-5">#{i + 1}</span>
                    <span className="text-white text-sm font-semibold">{ex.name}</span>
                  </div>
                  <div className="ml-7 mt-1 text-xs text-gray-400">
                    {ex.targetSets}세트 × {ex.targetReps}
                  </div>
                </div>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' 홈트 자세')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-blue-400 p-1 transition-colors flex-shrink-0"
                  title="유튜브에서 자세 보기"
                >
                  <ExternalLink size={14} />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
