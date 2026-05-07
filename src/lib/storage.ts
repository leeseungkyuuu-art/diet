import { WeightEntry, WorkoutSession, MealLog, UserProfile } from '@/types';
import { format } from 'date-fns';

const KEYS = {
  PROFILE: 'diet_profile',
  WEIGHTS: 'diet_weights',
  WORKOUTS: 'diet_workouts',
  MEALS: 'diet_meals',
} as const;

function get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Profile
export function getProfile(): UserProfile | null {
  return get<UserProfile | null>(KEYS.PROFILE, null);
}

export function saveProfile(profile: UserProfile): void {
  set(KEYS.PROFILE, profile);
}

// Weight
export function getWeights(): WeightEntry[] {
  return get<WeightEntry[]>(KEYS.WEIGHTS, []);
}

export function saveWeight(entry: WeightEntry): void {
  const weights = getWeights();
  const idx = weights.findIndex((w) => w.date === entry.date);
  if (idx >= 0) {
    weights[idx] = entry;
  } else {
    weights.push(entry);
  }
  weights.sort((a, b) => a.date.localeCompare(b.date));
  set(KEYS.WEIGHTS, weights);
}

export function getLatestWeight(): WeightEntry | null {
  const weights = getWeights();
  return weights.length > 0 ? weights[weights.length - 1] : null;
}

// Workouts
export function getWorkouts(): WorkoutSession[] {
  return get<WorkoutSession[]>(KEYS.WORKOUTS, []);
}

export function getWorkoutByDate(date: string): WorkoutSession | null {
  const workouts = getWorkouts();
  return workouts.find((w) => w.date === date) ?? null;
}

export function saveWorkout(session: WorkoutSession): void {
  const workouts = getWorkouts();
  const idx = workouts.findIndex((w) => w.date === session.date);
  if (idx >= 0) {
    workouts[idx] = session;
  } else {
    workouts.push(session);
  }
  set(KEYS.WORKOUTS, workouts);
}

// Meals
export function getMeals(): MealLog[] {
  return get<MealLog[]>(KEYS.MEALS, []);
}

export function getMealByDate(date: string): MealLog | null {
  const meals = getMeals();
  return meals.find((m) => m.date === date) ?? null;
}

export function saveMeal(log: MealLog): void {
  const meals = getMeals();
  const idx = meals.findIndex((m) => m.date === log.date);
  if (idx >= 0) {
    meals[idx] = log;
  } else {
    meals.push(log);
  }
  set(KEYS.MEALS, meals);
}

// Export / Import
export function exportData(): string {
  return JSON.stringify({
    profile: get(KEYS.PROFILE, null),
    weights: get(KEYS.WEIGHTS, []),
    workouts: get(KEYS.WORKOUTS, []),
    meals: get(KEYS.MEALS, []),
  }, null, 2);
}

export function importData(json: string): void {
  const data = JSON.parse(json);
  if (data.profile) set(KEYS.PROFILE, data.profile);
  if (data.weights) set(KEYS.WEIGHTS, data.weights);
  if (data.workouts) set(KEYS.WORKOUTS, data.workouts);
  if (data.meals) set(KEYS.MEALS, data.meals);
}

// Utility
export function todayStr(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function weekDates(): string[] {
  const today = new Date();
  const day = today.getDay();
  // 월요일 기준 주 시작
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return format(d, 'yyyy-MM-dd');
  });
}
