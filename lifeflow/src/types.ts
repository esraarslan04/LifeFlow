export interface StepData {
  date: string;
  count: number;
}

export interface SleepData {
  date: string;
  hours: number;
  quality: 'Poor' | 'Fair' | 'Good' | 'Excellent';
}

export interface Meal {
  id: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  name: string;
  calories?: number;
  time: string;
}

export interface Habit {
  id: string;
  name: string;
  completedDays: string[]; // dates in YYYY-MM-DD
}

export interface Task {
  id: string;
  title: string;
  category: 'Work' | 'School' | 'Personal';
  completed: boolean;
  date: string;
}

export interface PomodoroSession {
  id: string;
  duration: number; // minutes
  type: 'Work' | 'Break';
  date: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarInitials: string;
  avatarUrl?: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  reminderInterval: number; // minutes
  theme: 'classic' | 'ocean' | 'midnight' | 'sunset';
  notificationTimes: string[]; // HH:mm format
}

export interface ShoppingItem {
  id: string;
  name: string;
  completed: boolean;
  category?: 'Market' | 'Eczane' | 'Ev' | 'Diğer';
}

export interface UserStats {
  steps: StepData[];
  sleep: SleepData[];
  meals: Meal[];
  habits: Habit[];
  tasks: Task[];
  shoppingList: ShoppingItem[];
  pomodoroSessions: PomodoroSession[];
  waterIntake?: { date: string; amount: number }[];
  profile: UserProfile;
  settings: AppSettings;
  score: number;
}
