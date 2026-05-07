'use client';

import { useState, useEffect } from 'react';
import { format, parseISO, startOfWeek, endOfWeek, eachWeekOfInterval, parseISO as parse } from 'date-fns';
import { ko } from 'date-fns/locale';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  ReferenceLine, CartesianGrid, BarChart, Bar,
} from 'recharts';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getWeights, getWorkouts, getProfile } from '@/lib/storage';
import { movingAverage } from '@/lib/calculations';
import { WORKOUT_DAYS } from '@/data/routines';
import { WeightEntry, WorkoutSession, UserProfile } from '@/types';

export default function ProgressPage() {
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    setWeights(getWeights());
    setWorkouts(getWorkouts());
    setProfile(getProfile());
  }, []);

  if (!profile) {
    return (
      <div className="px-4 py-5 flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="text-4xl">📊</div>
        <p className="text-gray-400 text-sm">프로필을 먼저 설정해주세요</p>
      </div>
    );
  }

  // 체중 차트 데이터
  const weightChartData = weights.map((w) => ({
    date: w.date,
    label: format(parseISO(w.date), 'M/d'),
    weight: w.weight,
    avg: movingAverage(weights, w.date),
  }));

  // 주간 운동 완료율 차트
  const completedDates = new Set(
    workouts
      .filter((w) => w.exercises.some((e) => e.sets.some((s) => s.completed)))
      .map((w) => w.date)
  );

  const weeklyData = (() => {
    if (weights.length === 0 && workouts.length === 0) return [];
    const allDates = [
      ...weights.map((w) => w.date),
      ...workouts.map((w) => w.date),
    ].sort();
    if (allDates.length === 0) return [];

    const start = parseISO(allDates[0]);
    const end = new Date();
    const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });

    return weeks.slice(-8).map((weekStart) => {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const workoutDaysInWeek: string[] = [];
      for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
        if (WORKOUT_DAYS.has(d.getDay())) {
          workoutDaysInWeek.push(format(d, 'yyyy-MM-dd'));
        }
      }
      const completedCount = workoutDaysInWeek.filter((d) => completedDates.has(d)).length;
      return {
        label: format(weekStart, 'M/d', { locale: ko }),
        rate: workoutDaysInWeek.length > 0 ? Math.round((completedCount / workoutDaysInWeek.length) * 100) : 0,
        completed: completedCount,
        total: workoutDaysInWeek.length,
      };
    });
  })();

  // 월별 평균 체중
  const monthlyData = (() => {
    const byMonth: Record<string, number[]> = {};
    weights.forEach((w) => {
      const key = w.date.slice(0, 7);
      if (!byMonth[key]) byMonth[key] = [];
      byMonth[key].push(w.weight);
    });
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, vals]) => ({
        month: format(parseISO(month + '-01'), 'yyyy년 M월', { locale: ko }),
        avg: (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1),
        count: vals.length,
      }));
  })();

  const startWeight = profile.startWeight;
  const latestWeight = weights.length > 0 ? weights[weights.length - 1].weight : startWeight;
  const totalChange = startWeight - latestWeight;

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold text-white">진행 통계</h1>
        <p className="text-xs text-gray-500 mt-0.5">시작일 {profile.startDate}부터</p>
      </div>

      {/* 요약 */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="text-center">
          <CardContent className="py-3">
            <div className="text-xl font-bold text-white">{startWeight}kg</div>
            <div className="text-xs text-gray-500 mt-0.5">시작</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="py-3">
            <div className="text-xl font-bold text-white">{latestWeight}kg</div>
            <div className="text-xs text-gray-500 mt-0.5">현재</div>
          </CardContent>
        </Card>
        <Card className={`text-center ${totalChange > 0 ? 'border-green-700' : totalChange < 0 ? 'border-red-800' : ''}`}>
          <CardContent className="py-3">
            <div className={`text-xl font-bold ${totalChange > 0 ? 'text-green-400' : totalChange < 0 ? 'text-red-400' : 'text-white'}`}>
              {totalChange > 0 ? '-' : '+'}{Math.abs(totalChange).toFixed(1)}kg
            </div>
            <div className="text-xs text-gray-500 mt-0.5">총 변화</div>
          </CardContent>
        </Card>
      </div>

      {/* 체중 라인 차트 */}
      <Card>
        <CardHeader>
          <CardTitle>체중 변화</CardTitle>
        </CardHeader>
        <CardContent>
          {weightChartData.length < 2 ? (
            <div className="h-40 flex items-center justify-center text-gray-500 text-sm">
              데이터가 2개 이상 필요해요
            </div>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{ background: '#111827', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(v, name) => [
                      `${typeof v === 'number' ? v.toFixed(1) : v}kg`,
                      name === 'weight' ? '실제' : '7일평균',
                    ]}
                  />
                  <ReferenceLine y={profile.targetWeightMax} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: '목표', fill: '#22c55e', fontSize: 10 }} />
                  <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 2, fill: '#22c55e' }} activeDot={{ r: 4 }} name="weight" />
                  <Line type="monotone" dataKey="avg" stroke="#3b82f6" strokeWidth={1.5} dot={false} strokeDasharray="5 3" name="avg" connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex gap-4 mt-2 justify-center">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-4 h-0.5 bg-green-500" />실제 체중
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-4 h-0.5 bg-blue-500 border-dashed" style={{ borderTop: '2px dashed #3b82f6', background: 'none' }} />7일 이동평균
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 주간 운동 완료율 */}
      <Card>
        <CardHeader>
          <CardTitle>주간 운동 완료율</CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyData.length === 0 ? (
            <div className="h-32 flex items-center justify-center text-gray-500 text-sm">
              운동 데이터가 없어요
            </div>
          ) : (
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#6b7280' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7280' }} width={30} unit="%" />
                  <Tooltip
                    contentStyle={{ background: '#111827', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(v) => [`${v}%`, '완료율']}
                  />
                  <Bar dataKey="rate" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 월별 평균 체중 테이블 */}
      {monthlyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>월별 평균 체중</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {monthlyData.map((row) => (
                <div key={row.month} className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{row.month}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-600">{row.count}회 측정</span>
                    <span className="text-white font-semibold">{row.avg}kg</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
