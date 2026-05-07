'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ResponsiveContainer, LineChart, Line, YAxis, Tooltip, ReferenceLine,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Flame, ChevronRight, Scale, Dumbbell } from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import SetupScreen from '@/components/SetupScreen';
import WeightInputDialog from '@/components/WeightInputDialog';

import {
  getProfile, getWeights, getWorkouts, todayStr, weekDates,
} from '@/lib/storage';
import { progressPercent, calcStreak, completedWorkoutDaysThisWeek } from '@/lib/calculations';
import { WORKOUT_ROUTINES, JS_DAY_TO_ROUTINE, WORKOUT_DAYS } from '@/data/routines';
import { UserProfile, WeightEntry, WorkoutSession } from '@/types';

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [showWeightDialog, setShowWeightDialog] = useState(false);
  const [mounted, setMounted] = useState(false);

  const loadData = useCallback(() => {
    setProfile(getProfile());
    setWeights(getWeights());
    setWorkouts(getWorkouts());
  }, []);

  useEffect(() => {
    setMounted(true);
    loadData();
  }, [loadData]);

  if (!mounted) return null;
  if (!profile) return <SetupScreen onComplete={loadData} />;

  const today = todayStr();
  const todayJsDay = new Date().getDay();
  const todayRoutineKey = JS_DAY_TO_ROUTINE[todayJsDay];
  const todayRoutine = WORKOUT_ROUTINES[todayRoutineKey];
  const isWorkoutDay = WORKOUT_DAYS.has(todayJsDay);

  const latestWeight = weights.length > 0 ? weights[weights.length - 1].weight : profile.startWeight;
  const progress = progressPercent(profile.startWeight, latestWeight, profile.targetWeightMax);
  const remaining = Math.max(0, latestWeight - profile.targetWeightMax);
  const streak = calcStreak(workouts);
  const thisWeekDates = weekDates();
  const completedDays = completedWorkoutDaysThisWeek(workouts, thisWeekDates);

  const chartData = weights.slice(-56).map((w) => ({
    date: w.date,
    weight: w.weight,
  }));

  const todayWorkout = workouts.find((w) => w.date === today);
  const todayCompleted = todayWorkout?.exercises.some((e) => e.sets.some((s) => s.completed)) ?? false;

  // 이번 주 운동일들
  const workoutDayBoxes = thisWeekDates
    .map((date, i) => {
      const jsDay = parseISO(date).getDay();
      if (!WORKOUT_DAYS.has(jsDay)) return null;
      const dayLabel = ['월', '화', '수', '목', '금', '토', '일'][jsDay === 0 ? 6 : jsDay - 1];
      const session = workouts.find((w) => w.date === date);
      const done = session?.exercises.some((e) => e.sets.some((s) => s.completed)) ?? false;
      const isToday = date === today;
      const isPast = date < today;
      return { date, dayLabel, done, isToday, isPast };
    })
    .filter(Boolean) as { date: string; dayLabel: string; done: boolean; isToday: boolean; isPast: boolean }[];

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">대시보드</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {format(new Date(), 'M월 d일 (EEEE)', { locale: ko })}
          </p>
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-1.5 bg-orange-500/20 rounded-full px-3 py-1.5">
            <Flame size={16} className="text-orange-400" />
            <span className="text-orange-300 text-sm font-semibold">{streak}일 연속</span>
          </div>
        )}
      </div>

      {/* 체중 & 진행률 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale size={16} className="text-green-400" />
            체중 현황
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between mb-3">
            <div>
              <span className="text-4xl font-bold text-white">{latestWeight}</span>
              <span className="text-gray-400 text-lg ml-1">kg</span>
            </div>
            <div className="text-right">
              <div className="text-gray-400 text-xs">목표</div>
              <div className="text-gray-300 text-sm font-medium">
                {profile.targetWeightMin}~{profile.targetWeightMax}kg
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">진행률 {progress.toFixed(1)}%</span>
            <span className="text-xs text-green-400 font-medium">
              {remaining > 0 ? `${remaining.toFixed(1)}kg 남음` : '목표 달성!'}
            </span>
          </div>
          <Progress value={progress} />

          {chartData.length > 1 && (
            <div className="mt-4 h-24">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <YAxis domain={['auto', 'auto']} hide />
                  <Tooltip
                    contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(v) => [`${v}kg`, '체중']}
                    labelFormatter={(l) => typeof l === 'string' ? format(parseISO(l), 'M/d') : String(l)}
                  />
                  <ReferenceLine
                    y={profile.targetWeightMax}
                    stroke="#22c55e"
                    strokeDasharray="4 4"
                    strokeOpacity={0.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#22c55e' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 이번 주 운동 현황 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell size={16} className="text-green-400" />
            이번 주 운동
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl font-bold text-white">
              {completedDays}
              <span className="text-gray-500 text-lg font-normal"> / 5일</span>
            </span>
            <span className="text-xs text-gray-400">{Math.round((completedDays / 5) * 100)}% 완료</span>
          </div>
          <div className="flex gap-2">
            {workoutDayBoxes.map(({ date, dayLabel, done, isToday, isPast }) => (
              <div
                key={date}
                className={`flex-1 h-10 rounded-lg flex items-center justify-center text-xs font-medium border transition-colors ${
                  done
                    ? 'bg-green-500 border-green-500 text-black'
                    : isToday
                    ? 'border-green-500 text-green-400 bg-green-500/10'
                    : isPast
                    ? 'border-red-800 text-red-700 bg-red-900/20'
                    : 'border-gray-700 text-gray-600'
                }`}
              >
                {dayLabel}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 오늘의 운동 카드 */}
      <Link href={isWorkoutDay ? '/workout' : '#'}>
        <Card className={`relative ${todayCompleted ? 'border-green-700' : ''} ${isWorkoutDay ? 'cursor-pointer hover:border-gray-600 transition-colors' : ''}`}>
          <CardContent className="flex items-center justify-between">
            <div className="flex-1">
              <div className="text-xs text-gray-400 mb-1">
                {isWorkoutDay ? '오늘의 운동' : '오늘은 휴식일'}
              </div>
              <div className="text-base font-semibold text-white">{todayRoutine.title}</div>
              {isWorkoutDay && (
                <div className="text-xs text-gray-500 mt-0.5">
                  {todayRoutine.exercises.length}가지 · 약 {todayRoutine.durationMin}분
                </div>
              )}
              {todayCompleted && (
                <div className="text-xs text-green-400 mt-1 font-medium">✓ 완료</div>
              )}
            </div>
            {isWorkoutDay && <ChevronRight size={20} className="text-gray-500 flex-shrink-0" />}
          </CardContent>
        </Card>
      </Link>

      {/* 빠른 액션 버튼 */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          size="lg"
          variant={todayCompleted ? 'secondary' : 'default'}
          className="w-full"
          onClick={() => router.push('/workout')}
          disabled={!isWorkoutDay}
        >
          {todayCompleted ? '운동 수정' : '운동 시작'}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          className="w-full"
          onClick={() => setShowWeightDialog(true)}
        >
          체중 입력
        </Button>
      </div>

      <WeightInputDialog
        open={showWeightDialog}
        onClose={() => setShowWeightDialog(false)}
        onSaved={loadData}
      />
    </div>
  );
}
