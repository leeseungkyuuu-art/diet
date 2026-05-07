'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { ArrowLeft, BookOpen, Timer, Check } from 'lucide-react';
import Link from 'next/link';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

import { getWorkoutByDate, saveWorkout, todayStr } from '@/lib/storage';
import { WORKOUT_ROUTINES, JS_DAY_TO_ROUTINE } from '@/data/routines';
import { WorkoutSession, ExerciseSet } from '@/types';

function buildInitialSession(routineKey: keyof typeof WORKOUT_ROUTINES): WorkoutSession {
  const routine = WORKOUT_ROUTINES[routineKey];
  return {
    id: Date.now().toString(),
    date: todayStr(),
    dayType: routine.dayType,
    exercises: routine.exercises.map((ex) => ({
      name: ex.name,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      sets: Array.from({ length: ex.targetSets }, () => ({ completed: false })),
    })),
  };
}

export default function WorkoutPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [notes, setNotes] = useState('');
  const [timer, setTimer] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const routineKey = JS_DAY_TO_ROUTINE[new Date().getDay()];
  const routine = WORKOUT_ROUTINES[routineKey];
  const today = todayStr();

  useEffect(() => {
    const existing = getWorkoutByDate(today);
    if (existing) {
      setSession(existing);
      setNotes(existing.notes ?? '');
    } else {
      setSession(buildInitialSession(routineKey));
    }
  }, [routineKey, today]);

  // 타이머
  useEffect(() => {
    if (timerActive && timer !== null && timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((t) => {
          if (t === null || t <= 1) {
            setTimerActive(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActive, timer]);

  const startTimer = (seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(seconds);
    setTimerActive(true);
  };

  const toggleSet = useCallback((exIdx: number, setIdx: number) => {
    if (!session) return;
    const updated: WorkoutSession = {
      ...session,
      exercises: session.exercises.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((s, j) =>
                j === setIdx ? { ...s, completed: !s.completed } : s
              ),
            }
          : ex
      ),
    };
    setSession(updated);
    saveWorkout({ ...updated, notes });
  }, [session, notes]);

  const handleComplete = () => {
    if (!session) return;
    const completed = { ...session, notes };
    saveWorkout(completed);
    showToast('운동 완료! 훌륭해요!');
    setTimeout(() => router.push('/'), 1500);
  };

  if (!session) return null;

  if (routine.dayType === 'rest') {
    return (
      <div className="px-4 py-5 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-6xl">😴</div>
        <h2 className="text-xl font-bold text-white">오늘은 휴식일</h2>
        <p className="text-gray-400 text-sm text-center">몸이 회복하는 시간도 훈련이에요</p>
        <Link href="/workout/library">
          <Button variant="secondary">전체 루틴 보기</Button>
        </Link>
      </div>
    );
  }

  const totalSets = session.exercises.reduce((s, e) => s + e.sets.length, 0);
  const completedSets = session.exercises.reduce(
    (s, e) => s + e.sets.filter((set) => set.completed).length,
    0
  );
  const progressPct = totalSets > 0 ? (completedSets / totalSets) * 100 : 0;
  const allDone = completedSets === totalSets;

  return (
    <div className="px-4 py-5 flex flex-col gap-4">
      {/* 헤더 */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-white p-1">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-white">{routine.title}</h1>
          <p className="text-xs text-gray-500">
            {format(new Date(), 'M월 d일 (EEEE)', { locale: ko })} · {routine.durationMin}분
          </p>
        </div>
        <Link href="/workout/library">
          <button className="text-gray-400 hover:text-white p-1">
            <BookOpen size={20} />
          </button>
        </Link>
      </div>

      {/* 진행률 */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs text-gray-400 whitespace-nowrap">
          {completedSets}/{totalSets} 세트
        </span>
      </div>

      {/* 타이머 */}
      {timer !== null && (
        <Card className={`border ${timerActive && timer > 0 ? 'border-yellow-600' : timer === 0 ? 'border-green-600' : 'border-gray-800'}`}>
          <CardContent className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <Timer size={16} className={timerActive && timer > 0 ? 'text-yellow-400' : 'text-gray-400'} />
              <span className={`text-2xl font-mono font-bold ${timer === 0 ? 'text-green-400' : 'text-white'}`}>
                {timer === 0 ? '완료!' : `${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`}
              </span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startTimer(60)}>60초</Button>
              <Button size="sm" variant="outline" onClick={() => startTimer(90)}>90초</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 운동 목록 */}
      {session.exercises.map((ex, exIdx) => {
        const exDone = ex.sets.every((s) => s.completed);
        return (
          <Card key={exIdx} className={exDone ? 'border-green-800' : ''}>
            <CardContent>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-white text-sm">{ex.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{ex.targetReps}</div>
                </div>
                {exDone && <Check size={16} className="text-green-400 flex-shrink-0 mt-0.5" />}
              </div>
              <div className="flex gap-2 flex-wrap">
                {ex.sets.map((s, setIdx) => (
                  <button
                    key={setIdx}
                    onClick={() => {
                      toggleSet(exIdx, setIdx);
                      if (!s.completed) startTimer(60);
                    }}
                    className={`flex-1 min-w-[52px] h-12 rounded-xl text-sm font-semibold border-2 transition-all active:scale-95 ${
                      s.completed
                        ? 'bg-green-500 border-green-500 text-black'
                        : 'border-gray-700 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    {s.completed ? '✓' : `${setIdx + 1}세트`}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* 메모 */}
      <div>
        <label className="text-xs text-gray-400 mb-1.5 block">메모</label>
        <Input
          placeholder="운동 소감, 특이사항..."
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (session) saveWorkout({ ...session, notes: e.target.value });
          }}
        />
      </div>

      {/* 완료 버튼 */}
      <Button
        size="lg"
        className="w-full"
        variant={allDone ? 'default' : 'secondary'}
        onClick={handleComplete}
      >
        {allDone ? '운동 완료!' : `운동 기록 저장 (${completedSets}/${totalSets})`}
      </Button>

      {!timer && (
        <div className="flex gap-2 justify-center">
          <Button size="sm" variant="ghost" onClick={() => startTimer(60)} className="text-xs text-gray-500">
            <Timer size={12} className="mr-1" /> 60초 휴식
          </Button>
          <Button size="sm" variant="ghost" onClick={() => startTimer(90)} className="text-xs text-gray-500">
            <Timer size={12} className="mr-1" /> 90초 휴식
          </Button>
        </div>
      )}
    </div>
  );
}
