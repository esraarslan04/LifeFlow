import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, Brain, Bell, Settings2 } from 'lucide-react';
import Card from './ui/Card';
import { cn } from '../lib/utils';
import type { UserStats, PomodoroSession } from '../types';
import { format } from 'date-fns';

interface PomodoroTimerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function PomodoroTimer({ stats, updateStats }: PomodoroTimerProps) {
  // Configurable settings
  const [workMinutes, setWorkMinutes] = useState(() => {
    const saved = localStorage.getItem('pomodoro_work_time');
    return saved ? parseInt(saved) : 25;
  });
  const [breakMinutes, setBreakMinutes] = useState(() => {
    const saved = localStorage.getItem('pomodoro_break_time');
    return saved ? parseInt(saved) : 5;
  });

  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'Work' | 'Break'>('Work');
  const [showSettings, setShowSettings] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync timeLeft when minutes change if timer is not active
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(mode === 'Work' ? workMinutes * 60 : breakMinutes * 60);
    }
  }, [workMinutes, breakMinutes, mode, isActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleComplete = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Save session
    const session: PomodoroSession = {
      id: Math.random().toString(36).substr(2, 9),
      duration: mode === 'Work' ? workMinutes : breakMinutes,
      type: mode,
      date: new Date().toISOString()
    };
    updateStats({ pomodoroSessions: [...(stats.pomodoroSessions || []), session] });

    // Switch mode
    const nextMode = mode === 'Work' ? 'Break' : 'Work';
    setMode(nextMode);
    setTimeLeft(nextMode === 'Work' ? workMinutes * 60 : breakMinutes * 60);

    // Visual notification
    alert(`${mode === 'Work' ? 'Çalışma' : 'Mola'} süresi bitti!`);
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setMode('Work');
    setTimeLeft(workMinutes * 60);
  };

  const saveSettings = (w: number, b: number) => {
    setWorkMinutes(w);
    setBreakMinutes(b);
    localStorage.setItem('pomodoro_work_time', w.toString());
    localStorage.setItem('pomodoro_break_time', b.toString());
    setShowSettings(false);
  };

  const minutesDisplay = Math.floor(timeLeft / 60);
  const secondsDisplay = timeLeft % 60;

  const totalWorkToday = (stats.pomodoroSessions || [])
    .filter(s => s.type === 'Work' && format(new Date(s.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd'))
    .reduce((acc, s) => acc + s.duration, 0);

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card className={cn(
        "text-center py-6 md:py-12 transition-colors duration-500 relative overflow-hidden",
        mode === 'Work' ? "bg-[var(--primary-bg)] border-[var(--primary-border)]" : "bg-emerald-50 border-emerald-100"
      )}>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-900 transition-colors z-20"
        >
          <Settings2 size={20} />
        </button>

        {showSettings ? (
          <div className="relative z-10 p-6 animate-in fade-in zoom-in duration-300">
            <h3 className="text-xl font-bold mb-8">Zamanlayıcı Ayarları</h3>
            <div className="space-y-6 max-w-xs mx-auto">
              <div>
                <label className="block text-xs font-black uppercase text-gray-400 mb-2 text-left">Çalışma Süresi (dk)</label>
                <input 
                  type="number" 
                  value={workMinutes}
                  onChange={(e) => setWorkMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase text-gray-400 mb-2 text-left">Mola Süresi (dk)</label>
                <input 
                  type="number" 
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>
              <button 
                onClick={() => saveSettings(workMinutes, breakMinutes)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all"
              >
                Kaydet
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10">
            <div className="flex justify-center gap-4 mb-8">
              <div className={cn(
                "px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all",
                mode === 'Work' ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary-shadow)]" : "bg-white text-gray-400"
              )}>
                <Brain size={14} /> Çalışma
              </div>
              <div className={cn(
                "px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all",
                mode === 'Break' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-100" : "bg-white text-gray-400"
              )}>
                <Coffee size={14} /> Mola
              </div>
            </div>

            <h2 className="text-8xl font-black tabular-nums tracking-tight mb-8 text-gray-900 leading-none">
              {minutesDisplay.toString().padStart(2, '0')}:{secondsDisplay.toString().padStart(2, '0')}
            </h2>

            <div className="flex justify-center gap-4">
              <button 
                onClick={toggleTimer}
                className={cn(
                  "w-20 h-20 rounded-3xl flex items-center justify-center text-white transition-all shadow-lg active:scale-95",
                  isActive ? "bg-gray-800" : (mode === 'Work' ? "bg-orange-500 shadow-orange-200" : "bg-emerald-500 shadow-emerald-200")
                )}
              >
                {isActive ? <Pause size={32} /> : <Play size={32} fill="currentColor" />}
              </button>
              <button 
                onClick={resetTimer}
                className="w-20 h-20 rounded-3xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all hover:bg-gray-50 active:scale-95"
              >
                <RotateCcw size={32} />
              </button>
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center py-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Bugünkü Odalanma</p>
          <h4 className="text-2xl font-bold text-gray-900">{totalWorkToday} dk</h4>
        </Card>
        <Card className="text-center py-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Seans Sayısı</p>
          <h4 className="text-2xl font-bold text-gray-900">
            {(stats.pomodoroSessions || []).filter(s => s.type === 'Work' && format(new Date(s.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length}
          </h4>
        </Card>
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Bell size={18} className="text-gray-400" />
          <h3 className="text-sm font-bold text-gray-900">Ayarlanabilir Pomodoro</h3>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Zamanlayıcı kartının sağ üstündeki ayarlar simgesine tıklayarak çalışma ve mola sürelerinizi kendi ritminize göre özelleştirebilirsiniz. Yapılan değişiklikler gelecekteki seanslarınız için kaydedilecektir.
        </p>
      </Card>
    </div>
  );
}
