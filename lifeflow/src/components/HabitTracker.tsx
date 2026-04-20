import React, { useState } from 'react';
import { CheckSquare, Plus, Trash2, Calendar, Target } from 'lucide-react';
import Card from './ui/Card';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import type { UserStats, Habit } from '../types';

interface HabitTrackerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function HabitTracker({ stats, updateStats }: HabitTrackerProps) {
  const [newHabitName, setNewHabitName] = useState('');
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const toggleHabit = (id: string) => {
    const newHabits = stats.habits.map(h => {
      if (h.id === id) {
        const completedDays = [...h.completedDays];
        const index = completedDays.indexOf(todayStr);
        if (index === -1) {
          completedDays.push(todayStr);
        } else {
          completedDays.splice(index, 1);
        }
        return { ...h, completedDays };
      }
      return h;
    });
    updateStats({ habits: newHabits });
  };

  const addHabit = () => {
    if (!newHabitName) return;
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name: newHabitName,
      completedDays: []
    };
    updateStats({ habits: [...stats.habits, newHabit] });
    setNewHabitName('');
  };

  const deleteHabit = (id: string) => {
    updateStats({ habits: stats.habits.filter(h => h.id !== id) });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-8">
      <Card className="bg-indigo-600 text-white border-none overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/20 p-2 rounded-xl">
              <Target size={24} />
            </div>
            <h3 className="text-xl font-bold">Hobi & Alışkanlık Takibi</h3>
          </div>
          <p className="text-indigo-100 text-sm mb-6">Her gün tekrarladığın aktiviteleri takip et ve istikrarlı kal.</p>
          
          <div className="flex gap-2">
            <input 
              type="text"
              placeholder="Yeni bir alışkanlık yaz..."
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              className="flex-1 bg-white/10 border border-white/20 text-white placeholder:text-white/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:bg-white/20"
            />
            <button 
              onClick={addHabit}
              className="bg-white text-indigo-600 px-6 rounded-2xl font-bold hover:bg-gray-100 transition-colors"
            >
              Ekle
            </button>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </Card>

      <div className="space-y-4">
        <h4 className="text-xs font-black uppercase tracking-widest text-[#8E9299] mb-4">Senin Listen</h4>
        {stats.habits.length === 0 ? (
          <Card className="text-center py-6 md:py-12 text-gray-400 italic text-sm">
            Henüz eklenmiş bir hobi yok.
          </Card>
        ) : (
          stats.habits.map((habit) => {
            const isCompletedToday = habit.completedDays.includes(todayStr);
            const totalCompletions = habit.completedDays.length;

            return (
              <Card 
                key={habit.id} 
                className={cn(
                  "py-4 transition-all group",
                  isCompletedToday ? "bg-emerald-50 border-emerald-100" : "hover:border-gray-300"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => toggleHabit(habit.id)}
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                        isCompletedToday 
                          ? "bg-emerald-500 text-white scale-110 shadow-lg shadow-emerald-200" 
                          : "bg-gray-100 text-gray-300 hover:bg-emerald-100 hover:text-emerald-500"
                      )}
                    >
                      <CheckSquare size={24} />
                    </button>
                    <div>
                      <h5 className={cn(
                        "text-base font-bold transition-all",
                        isCompletedToday ? "text-emerald-900 strike-through opacity-60" : "text-gray-900"
                      )}>
                        {habit.name}
                      </h5>
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                        Toplam Başarı: {totalCompletions} gün
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </Card>
            );
          })
        )}
      </div>
      
      <div className="pt-4">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={16} className="text-gray-400" />
          <h4 className="text-xs font-black uppercase tracking-widest text-[#8E9299]">İstatistikler</h4>
        </div>
        <div className="grid grid-cols-7 gap-2">
           {/* Simple contribution mapping visualization could go here */}
           {Array.from({ length: 7 }).map((_, i) => {
             const d = format(new Date(), 'yyyy-MM-dd'); // mock for brevity
             return (
               <div key={i} className="aspect-square bg-gray-100 rounded-md" />
             );
           })}
        </div>
      </div>
    </div>
  );
}
