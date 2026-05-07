import { WeightEntry, WorkoutSession } from '@/types';
import { WORKOUT_DAYS } from '@/data/routines';
import { subDays, parseISO, isAfter, isBefore, isEqual, format } from 'date-fns';

export function progressPercent(
  startWeight: number,
  currentWeight: number,
  targetWeightMax: number
): number {
  if (startWeight <= targetWeightMax) return 100;
  const total = startWeight - targetWeightMax;
  const done = startWeight - currentWeight;
  return Math.min(100, Math.max(0, (done / total) * 100));
}

export function movingAverage(weights: WeightEntry[], date: string, days = 7): number | null {
  const end = parseISO(date);
  const start = subDays(end, days - 1);
  const relevant = weights.filter((w) => {
    const d = parseISO(w.date);
    return (isAfter(d, start) || isEqual(d, start)) && (isBefore(d, end) || isEqual(d, end));
  });
  if (relevant.length === 0) return null;
  return relevant.reduce((sum, w) => sum + w.weight, 0) / relevant.length;
}

export function calcStreak(workouts: WorkoutSession[]): number {
  const completedDates = new Set(
    workouts
      .filter((w) => w.exercises.length > 0 && w.exercises.some((e) => e.sets.some((s) => s.completed)))
      .map((w) => w.date)
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 90; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const jsDay = d.getDay();
    const dateStr = format(d, 'yyyy-MM-dd');

    if (!WORKOUT_DAYS.has(jsDay)) continue; // 휴식일 무시

    if (completedDates.has(dateStr)) {
      streak++;
    } else {
      // 오늘이 운동일이고 아직 안 했으면 streak 끊지 않음 (오늘 아직 기회 있음)
      if (i === 0) continue;
      break;
    }
  }
  return streak;
}

export function weeklyCompletionRate(workouts: WorkoutSession[], weekDates: string[]): number {
  // 이번주 운동일 (월·화·수·금·토)
  const workoutDatesThisWeek = weekDates.filter((d) => {
    const jsDay = parseISO(d).getDay();
    return WORKOUT_DAYS.has(jsDay);
  });

  const completed = workoutDatesThisWeek.filter((d) => {
    const session = workouts.find((w) => w.date === d);
    return session && session.exercises.some((e) => e.sets.some((s) => s.completed));
  });

  return workoutDatesThisWeek.length > 0
    ? (completed.length / workoutDatesThisWeek.length) * 100
    : 0;
}

export function completedWorkoutDaysThisWeek(workouts: WorkoutSession[], weekDates: string[]): number {
  return weekDates.filter((d) => {
    const jsDay = parseISO(d).getDay();
    if (!WORKOUT_DAYS.has(jsDay)) return false;
    const session = workouts.find((w) => w.date === d);
    return session && session.exercises.some((e) => e.sets.some((s) => s.completed));
  }).length;
}
