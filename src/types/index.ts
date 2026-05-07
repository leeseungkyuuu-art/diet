export type WeightEntry = {
  id: string;
  date: string;
  weight: number;
  notes?: string;
};

export type ExerciseSet = {
  reps?: number;
  weight?: number;
  duration?: number;
  completed: boolean;
};

export type WorkoutSession = {
  id: string;
  date: string;
  dayType: 'push' | 'hiit' | 'pull' | 'walk' | 'legs' | 'circuit' | 'rest';
  exercises: {
    name: string;
    targetSets: number;
    targetReps: string;
    sets: ExerciseSet[];
  }[];
  durationMinutes?: number;
  notes?: string;
};

export type MealLog = {
  date: string;
  meals: {
    breakfast: { completed: boolean; kcal: number; protein: number };
    lunch: { completed: boolean; kcal: number; protein: number };
    snack: { completed: boolean; kcal: number; protein: number };
    dinner: { completed: boolean; kcal: number; protein: number };
  };
  isCheatMeal: boolean;
};

export type UserProfile = {
  height: number;
  startWeight: number;
  targetWeightMin: number;
  targetWeightMax: number;
  startDate: string;
  targetDate: string;
  dailyKcalTarget: number;
  dailyProteinTarget: number;
};

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
