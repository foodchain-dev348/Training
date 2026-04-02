import {
  UserProfile,
  WorkoutPlan,
  PhotoEntry,
  MealEntry,
  SupplementPlan,
  ProgressEntry,
  WeeklyCheckIn,
} from '@/types';

const KEYS = {
  profile: 'looksmax_profile',
  workouts: 'looksmax_workouts',
  photos: 'looksmax_photos',
  meals: 'looksmax_meals',
  supplements: 'looksmax_supplements',
  progress: 'looksmax_progress',
  checkins: 'looksmax_checkins',
} as const;

function get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
}

function set(key: string, data: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

export const storage = {
  getProfile: (): UserProfile | null => get(KEYS.profile, null),
  setProfile: (p: UserProfile) => set(KEYS.profile, p),

  getWorkouts: (): WorkoutPlan[] => get(KEYS.workouts, []),
  addWorkout: (w: WorkoutPlan) => {
    const all = storage.getWorkouts();
    all.push(w);
    set(KEYS.workouts, all);
  },
  updateWorkout: (w: WorkoutPlan) => {
    const all = storage.getWorkouts().map(x => x.id === w.id ? w : x);
    set(KEYS.workouts, all);
  },

  getPhotos: (): PhotoEntry[] => get(KEYS.photos, []),
  addPhoto: (p: PhotoEntry) => {
    const all = storage.getPhotos();
    all.push(p);
    set(KEYS.photos, all);
  },

  getMeals: (): MealEntry[] => get(KEYS.meals, []),
  addMeal: (m: MealEntry) => {
    const all = storage.getMeals();
    all.push(m);
    set(KEYS.meals, all);
  },

  getSupplements: (): SupplementPlan[] => get(KEYS.supplements, []),
  setSupplements: (s: SupplementPlan) => {
    const all = storage.getSupplements();
    all.push(s);
    set(KEYS.supplements, all);
  },

  getProgress: (): ProgressEntry[] => get(KEYS.progress, []),
  addProgress: (p: ProgressEntry) => {
    const all = storage.getProgress();
    all.push(p);
    set(KEYS.progress, all);
  },

  getCheckIns: (): WeeklyCheckIn[] => get(KEYS.checkins, []),
  addCheckIn: (c: WeeklyCheckIn) => {
    const all = storage.getCheckIns();
    all.push(c);
    set(KEYS.checkins, all);
  },
};
