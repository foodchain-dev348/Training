export interface UserProfile {
  name: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  goals: string[];
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  createdAt: string;
}

export interface WorkoutPlan {
  id: string;
  weekNumber: number;
  days: WorkoutDay[];
  focus: string;
  createdAt: string;
  aiNotes: string;
}

export interface WorkoutDay {
  day: string;
  type: 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full' | 'cardio' | 'rest' | 'face';
  exercises: Exercise[];
  completed: boolean;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  restSeconds: number;
  notes?: string;
  muscleGroup: string;
}

export interface PhotoEntry {
  id: string;
  type: 'face' | 'body_front' | 'body_side' | 'body_back';
  imageData: string; // base64
  date: string;
  aiAnalysis: string;
  improvements: string[];
  recommendations: string[];
  score?: number;
}

export interface MealEntry {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  aiRating: number; // 1-10
  aiFeedback: string;
  improvements: string[];
}

export interface SupplementPlan {
  id: string;
  date: string;
  supplements: Supplement[];
  aiReasoning: string;
}

export interface Supplement {
  name: string;
  dosage: string;
  timing: string;
  reason: string;
  category: 'vitamin' | 'mineral' | 'electrolyte' | 'amino_acid' | 'other';
}

export interface ProgressEntry {
  date: string;
  weight?: number;
  bodyFatEstimate?: string;
  overallScore?: number;
  notes: string;
}

export interface WeeklyCheckIn {
  id: string;
  weekNumber: number;
  date: string;
  workoutsCompleted: number;
  workoutsPlanned: number;
  nutritionScore: number;
  progressNotes: string;
  aiWeeklySummary: string;
  nextWeekFocus: string;
}
