import React, { useState } from 'react';
import { Moon, Star, Save, History } from 'lucide-react';
import Card from './ui/Card';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import type { UserStats, SleepData } from '../types';

interface SleepTrackerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function SleepTracker({ stats, updateStats }: SleepTrackerProps) {
  const [hours, setHours] = useState(7);
  const [quality, setQuality] = useState<SleepData['quality']>('Good');

  const handleSave = () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const newSleep = [...stats.sleep.filter(s => s.date !== todayStr)];
    newSleep.push({
      date: todayStr,
      hours,
      quality
    });
    updateStats({ sleep: newSleep });
  };

  const qualities: SleepData['quality'][] = ['Poor', 'Fair', 'Good', 'Excellent'];

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card className="text-center py-6 md:py-10">
        <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4 md:mb-6">
          <Moon size={24} className="md:w-8 md:h-8" />
        </div>
        <h3 className="text-lg md:text-xl font-bold mb-4 md:mb-8">Dün gece ne kadar uyudun?</h3>
        
        <div className="space-y-6 md:space-y-10 mb-6 md:mb-10">
          <div>
            <div className="flex justify-between mb-4 px-2">
              <span className="text-sm font-bold text-gray-400">Süre</span>
              <span className="text-lg font-black text-blue-600">{hours} saat</span>
            </div>
            <input 
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(parseFloat(e.target.value))}
              className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <p className="text-sm font-bold text-gray-400 mb-4 text-left">Kalite</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {qualities.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={cn(
                    "py-3 rounded-2xl border text-sm font-bold transition-all",
                    quality === q 
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 scale-105" 
                      : "bg-white border-gray-100 text-gray-500 hover:border-gray-200"
                  )}
                >
                  {q === 'Poor' && 'Kötü'}
                  {q === 'Fair' && 'Orta'}
                  {q === 'Good' && 'İyi'}
                  {q === 'Excellent' && 'Harika'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="w-full py-4 rounded-2xl bg-gray-900 text-white font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
        >
          <Save size={20} />
          <span>Veriyi Kaydet</span>
        </button>
      </Card>

      {stats.sleep.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <History size={18} className="text-gray-400" />
            <h3 className="text-sm font-bold text-gray-900">Geçmiş Uyku Verileri</h3>
          </div>
          <div className="space-y-4">
            {stats.sleep.slice().reverse().map((s) => (
              <div key={s.date} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-900">{format(new Date(s.date), 'd MMMM')}</span>
                  <span className="text-[10px] uppercase font-black text-blue-500 tracking-wider">
                    {s.quality === 'Poor' ? 'Kötü' : s.quality === 'Fair' ? 'Orta' : s.quality === 'Good' ? 'İyi' : 'Harika'}
                  </span>
                </div>
                <span className="text-sm font-bold text-gray-900">{s.hours} saat</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
