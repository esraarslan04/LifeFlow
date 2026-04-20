import React, { useState } from 'react';
import { Footprints, Plus, Minus, History } from 'lucide-react';
import Card from './ui/Card';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import type { UserStats } from '../types';

interface StepTrackerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function StepTracker({ stats, updateStats }: StepTrackerProps) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayIndex = stats.steps.findIndex(s => s.date === todayStr);
  const todaySteps = todayIndex !== -1 ? stats.steps[todayIndex].count : 0;

  const [inputVal, setInputVal] = useState('');

  const handleUpdate = (amount: number) => {
    const newSteps = [...stats.steps];
    if (todayIndex !== -1) {
      newSteps[todayIndex].count = Math.max(0, newSteps[todayIndex].count + amount);
    } else {
      newSteps.push({ date: todayStr, count: amount });
    }
    updateStats({ steps: newSteps });
  };

  const handleManualSet = () => {
    const val = parseInt(inputVal);
    if (isNaN(val)) return;
    const newSteps = [...stats.steps];
    if (todayIndex !== -1) {
      newSteps[todayIndex].count = val;
    } else {
      newSteps.push({ date: todayStr, count: val });
    }
    updateStats({ steps: newSteps });
    setInputVal('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card className="text-center py-6 md:py-12">
        <div className="w-16 h-16 md:w-20 md:h-20 bg-[var(--primary-bg)] rounded-full flex items-center justify-center text-[var(--primary)] mx-auto mb-4 md:mb-6">
          <Footprints size={32} className="md:w-10 md:h-10" />
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-1">{todaySteps.toLocaleString()}</h2>
        <p className="text-gray-500 text-xs md:text-base font-medium mb-6 md:mb-8">Bugün atılan adım</p>
        
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={() => handleUpdate(-500)}
            className="w-12 h-12 rounded-2xl border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition-all"
          >
            <Minus size={20} />
          </button>
          <button 
            onClick={() => handleUpdate(500)}
            className="px-8 h-12 rounded-2xl bg-[var(--primary)] text-white font-bold shadow-lg shadow-[var(--primary-shadow)] hover:opacity-90 transition-all flex items-center gap-2"
          >
            <Plus size={20} />
            <span>500 Ekle</span>
          </button>
          <button 
            onClick={() => handleUpdate(-500)}
            className="w-12 h-12 rounded-2xl border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition-all opacity-0 pointer-events-none"
          >
            <Minus size={20} />
          </button>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-bold text-gray-900 mb-4">Manuel Giriş</h3>
        <div className="flex gap-2">
          <input 
            type="number"
            placeholder="Adım sayısını girin..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
          <button 
            onClick={handleManualSet}
            className="px-6 rounded-2xl bg-gray-900 text-white text-sm font-bold hover:bg-gray-800 transition-colors"
          >
            Güncelle
          </button>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-6">
          <History size={18} className="text-gray-400" />
          <h3 className="text-sm font-bold text-gray-900">Geçmiş Veriler</h3>
        </div>
        <div className="space-y-4">
          {stats.steps.slice().reverse().map((day) => (
            <div key={day.date} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
              <span className="text-sm text-gray-500 font-medium">
                {isSameDay(parseISO(day.date), new Date()) ? 'Bugün' : format(parseISO(day.date), 'd MMMM EEEE')}
              </span>
              <span className="text-sm font-bold text-gray-900">{day.count.toLocaleString()} adım</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function isSameDay(date1: Date, date2: Date) {
  return format(date1, 'yyyy-MM-dd') === format(date2, 'yyyy-MM-dd');
}

function parseISO(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}
