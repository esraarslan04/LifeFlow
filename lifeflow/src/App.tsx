import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Footprints, 
  Moon, 
  Utensils, 
  CheckSquare, 
  ShoppingCart,
  Settings,
  Plus,
  Flame,
  Heart,
  Droplets,
  Timer,
  ClipboardList,
  Sparkles as SparklesIcon
} from 'lucide-react';
import { format, startOfToday, isSameDay, parseISO } from 'date-fns';
import { cn } from './lib/utils';
import type { UserStats, StepData, SleepData, Meal, Habit, UserProfile, AppSettings } from './types';
import { Bell, CheckCircle2, Info, X } from 'lucide-react';

// Sub-components will be imported or defined
import Dashboard from './components/Dashboard';
import StepTracker from './components/StepTracker';
import SleepTracker from './components/SleepTracker';
import MealLogger from './components/MealLogger';
import HabitTracker from './components/HabitTracker';
import SettingsView from './components/Settings';
import TaskTracker from './components/TaskTracker';
import ShoppingList from './components/ShoppingList';
import PomodoroTimer from './components/PomodoroTimer';
import AIAssistant from './components/AIAssistant';

type TabType = 'dashboard' | 'steps' | 'sleep' | 'meals' | 'habits' | 'settings' | 'tasks' | 'pomodoro' | 'ai';

const INITIAL_STATS: UserStats = {
  steps: [
    { date: format(new Date(), 'yyyy-MM-dd'), count: 0 }
  ],
  sleep: [],
  meals: [],
  habits: [
    { id: '1', name: 'Su İç', completedDays: [] },
    { id: '2', name: 'Egzersiz', completedDays: [] },
    { id: '3', name: 'Kitap Oku', completedDays: [] }
  ],
  tasks: [],
  shoppingList: [],
  pomodoroSessions: [],
  waterIntake: [],
  profile: {
    name: 'Esra Gülarslan',
    email: 'esragularslan1@gmail.com',
    avatarInitials: 'EG'
  },
  settings: {
    notificationsEnabled: true,
    reminderInterval: 60,
    theme: 'classic',
    notificationTimes: ['09:00', '14:00', '21:00']
  },
  score: 0
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('lifeflow_stats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed || typeof parsed !== 'object') return INITIAL_STATS;
        
        // Deep merge / Validation
        return {
          ...INITIAL_STATS,
          ...parsed,
          steps: Array.isArray(parsed.steps) ? parsed.steps : INITIAL_STATS.steps,
          sleep: Array.isArray(parsed.sleep) ? parsed.sleep : INITIAL_STATS.sleep,
          meals: Array.isArray(parsed.meals) ? parsed.meals : INITIAL_STATS.meals,
          habits: Array.isArray(parsed.habits) ? parsed.habits : INITIAL_STATS.habits,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_STATS.tasks,
          pomodoroSessions: Array.isArray(parsed.pomodoroSessions) ? parsed.pomodoroSessions : INITIAL_STATS.pomodoroSessions,
          waterIntake: Array.isArray(parsed.waterIntake) ? parsed.waterIntake : INITIAL_STATS.waterIntake,
          profile: parsed.profile || INITIAL_STATS.profile,
          settings: parsed.settings || INITIAL_STATS.settings,
          score: typeof parsed.score === 'number' ? parsed.score : INITIAL_STATS.score,
        };
      } catch (e) {
        return INITIAL_STATS;
      }
    }
    return INITIAL_STATS;
  });

  useEffect(() => {
    localStorage.setItem('lifeflow_stats', JSON.stringify(stats));
  }, [stats]);

  // Handle Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', stats.settings.theme);
  }, [stats.settings.theme]);

  // Automated Score Calculation
  useEffect(() => {
    const stepsScore = (stats.steps || []).reduce((acc, s) => acc + (s.count / 10), 0);
    const waterScore = (stats.waterIntake || []).reduce((acc, w) => acc + (w.amount * 5), 0);
    const taskScore = (stats.tasks || []).filter(t => t.completed).length * 50;
    const habitDayScore = (stats.habits || []).reduce((acc, h) => acc + (h.completedDays.length * 30), 0);
    const pomodoroScore = (stats.pomodoroSessions || []).length * 20;

    const newTotalScore = Math.floor(stepsScore + waterScore + taskScore + habitDayScore + pomodoroScore);
    
    if (newTotalScore !== stats.score) {
      setStats(prev => ({ ...prev, score: newTotalScore }));
    }
  }, [stats.steps, stats.waterIntake, stats.tasks, stats.habits, stats.pomodoroSessions, stats.score]);

  const updateStats = (newStats: Partial<UserStats>) => {
    setStats(prev => ({ ...prev, ...newStats }));
  };

  const [notification, setNotification] = useState<{ id: string; title: string; message: string; type: 'info' | 'success' | 'alert' } | null>(null);

  useEffect(() => {
    if (!stats.settings?.notificationsEnabled) return;

    // Scheduled Notifications Check
    const checkScheduledNotifications = () => {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      
      if (stats.settings.notificationTimes?.includes(currentTime)) {
        setNotification({
          id: Math.random().toString(),
          title: 'Planlı Hatırlatıcı! ⏰',
          message: 'Günlük hedeflerinizi kontrol etmek için harika bir zaman. Haydi, LifeFlow ile ilerlemeye devam et!',
          type: 'info'
        });
      }
    };

    const scheduleInterval = setInterval(checkScheduledNotifications, 60000);
    // Runs once immediately to catch the current minute if it matches
    checkScheduledNotifications();

    // Water Intake Reminder (Interval Based)
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayWater = (stats.waterIntake || []).find(w => w.date === today)?.amount || 0;
    
    const interval = setInterval(() => {
      if (todayWater < 6) {
        setNotification({
          id: Math.random().toString(),
          title: 'Su İçme Zamanı! 💧',
          message: 'Bugün henüz yeterli su içmediniz. Hedefinize ulaşmak için bir bardak su alabilirsiniz.',
          type: 'info'
        });
      }
    }, stats.settings.reminderInterval * 60 * 1000);

    return () => {
      clearInterval(scheduleInterval);
      clearInterval(interval);
    };
  }, [stats.settings?.notificationsEnabled, stats.settings?.reminderInterval, stats.settings?.notificationTimes, stats.waterIntake]);

  const clearData = () => {
    localStorage.removeItem('lifeflow_stats');
    setStats(INITIAL_STATS);
    setActiveTab('dashboard');
  };

  const tabs = [
    { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Panel' },
    { id: 'tasks' as const, icon: ClipboardList, label: 'Görevler' },
    { id: 'ai' as const, icon: SparklesIcon, label: 'Asistan' },
    { id: 'pomodoro' as const, icon: Timer, label: 'Odak' },
    { id: 'steps' as const, icon: Footprints, label: 'Adım' },
    { id: 'sleep' as const, icon: Moon, label: 'Uyku' },
    { id: 'meals' as const, icon: Utensils, label: 'Öğün' },
    { id: 'habits' as const, icon: CheckSquare, label: 'Hobi' },
    { id: 'shopping' as const, icon: ShoppingCart, label: 'Market' },
    { id: 'settings' as const, icon: Settings, label: 'Ayarlar' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard stats={stats} updateStats={updateStats} />;
      case 'steps':
        return <StepTracker stats={stats} updateStats={updateStats} />;
      case 'sleep':
        return <SleepTracker stats={stats} updateStats={updateStats} />;
      case 'meals':
        return <MealLogger stats={stats} updateStats={updateStats} />;
      case 'habits':
        return <HabitTracker stats={stats} updateStats={updateStats} />;
      case 'shopping':
        return <ShoppingList stats={stats} updateStats={updateStats} />;
      case 'tasks':
        return <TaskTracker stats={stats} updateStats={updateStats} />;
      case 'pomodoro':
        return <PomodoroTimer stats={stats} updateStats={updateStats} />;
      case 'ai':
        return <AIAssistant stats={stats} />;
      case 'settings':
        return <SettingsView onClearData={clearData} stats={stats} updateStats={updateStats} />;
      default:
        return <Dashboard stats={stats} updateStats={updateStats} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-[var(--primary-bg)] pb-20 md:pb-0 md:pl-20">
      {/* Sidebar Navigation (Desktop) */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 bg-white border-r border-[#E5E5E5] flex-col items-center py-8 z-50 overflow-y-auto overflow-x-hidden scrollbar-none">
        <div className="flex-shrink-0 mb-12">
          <div className="w-10 h-10 bg-[var(--primary)] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[var(--primary-shadow)]">
            <Heart size={20} fill="currentColor" />
          </div>
        </div>
        <div className="flex flex-col gap-6 pb-8 flex-shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "p-3 rounded-2xl transition-all duration-300 group relative",
                activeTab === tab.id 
                  ? "bg-[var(--primary-bg)] text-[var(--primary)] shadow-sm" 
                  : "text-[#8E9299] hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <tab.icon size={24} />
              <div className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                {tab.label}
              </div>
            </button>
          ))}
        </div>
      </nav>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#E5E5E5] flex items-center justify-around px-4 z-50 backdrop-blur-lg bg-white/80">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors duration-300",
              activeTab === tab.id ? "text-[var(--primary)]" : "text-[#8E9299]"
            )}
          >
            <tab.icon size={20} />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-2 md:p-12 animate-in fade-in duration-700">
        <header className="mb-4 md:mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1 text-[#141414]">
              {activeTab === 'dashboard' ? `Günaydın, ${stats.profile.name.split(' ')[0]}` : tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <p className="text-[#8E9299] text-sm font-medium">
              {format(new Date(), 'EEEE, d MMMM')}
            </p>
          </div>
          {activeTab === 'dashboard' && (
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white bg-[var(--primary-bg)] flex items-center justify-center text-[var(--primary)] text-[10px] font-bold overflow-hidden">
                {stats.profile.avatarUrl ? (
                  <img src={stats.profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  stats.profile.avatarInitials
                )}
              </div>
            </div>
          )}
        </header>

        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, x: 20, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-6 right-6 z-[100] max-w-sm w-full"
            >
              <div className="bg-white border border-gray-100 shadow-2xl rounded-2xl p-4 flex gap-4 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-[var(--primary)]" />
                <div className="w-10 h-10 bg-[var(--primary-bg)] rounded-xl flex items-center justify-center text-[var(--primary)] flex-shrink-0">
                  <Bell size={20} />
                </div>
                <div className="flex-1 pr-6">
                  <h4 className="text-sm font-bold text-gray-900 mb-1">{notification.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed font-medium">{notification.message}</p>
                </div>
                <button 
                  onClick={() => setNotification(null)}
                  className="absolute top-2 right-2 p-1 text-gray-300 hover:text-gray-900 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
