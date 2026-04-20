import React from 'react';
import { 
  Footprints, 
  Moon, 
  Utensils, 
  CheckSquare, 
  Flame, 
  Droplets,
  ArrowUpRight,
  Plus,
  Trophy
} from 'lucide-react';
import Card from './ui/Card';
import { cn } from '../lib/utils';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import type { UserStats } from '../types';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

interface DashboardProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function Dashboard({ stats, updateStats }: DashboardProps) {
  // Prep chart data (last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const stepEntry = (stats.steps || []).find(s => s.date === dateStr);
    return {
      name: format(d, 'EEE'),
      steps: stepEntry?.count || 0,
      date: dateStr
    };
  });

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaySteps = (stats.steps || []).find(s => s.date === todayStr)?.count || 0;
  const stepGoal = 10000;
  const stepProgress = Math.min((todaySteps / stepGoal) * 100, 100);

  const habits = stats.habits || [];
  const completedHabitsToday = habits.filter(h => (h.completedDays || []).includes(todayStr)).length;
  const habitProgress = (completedHabitsToday / Math.max(habits.length, 1)) * 100;

  const todayWater = (stats.waterIntake || []).find(w => w.date === todayStr)?.amount || 0;

  const handleWaterClick = (index: number) => {
    const newAmount = index + 1;
    const intake = [...(stats.waterIntake || [])];
    const existingIndex = intake.findIndex(w => w.date === todayStr);
    
    if (existingIndex !== -1) {
      // If clicking the same amount, toggle it back by 1 or set to that amount
      intake[existingIndex].amount = intake[existingIndex].amount === newAmount ? newAmount - 1 : newAmount;
    } else {
      intake.push({ date: todayStr, amount: newAmount });
    }
    updateStats({ waterIntake: intake });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {/* Primary Highlights */}
      <Card variant="primary" className="md:col-span-2 flex flex-col justify-between overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-1.5 md:mb-8">
            <div>
              <p className="text-white opacity-80 text-[10px] md:text-sm font-medium">Bugünkü Adım Sayın</p>
              <h2 className="text-3xl md:text-5xl font-bold">{todaySteps.toLocaleString()}</h2>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Footprints size={24} />
              </div>
              <div className="bg-white/10 px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5 border border-white/5">
                 <Trophy size={14} className="text-white opacity-60" />
                 <span className="text-[10px] font-black tracking-wider">{stats.score.toLocaleString()} LP</span>
              </div>
            </div>
          </div>
          <div className="w-full h-1.5 md:h-2 bg-white/20 rounded-full mb-1.5 md:mb-2">
            <div 
              className="h-full bg-white rounded-full transition-all duration-1000" 
              style={{ width: `${stepProgress}%` }}
            />
          </div>
          <p className="text-white opacity-70 text-xs font-medium">Hedef: {stepGoal.toLocaleString()} • %{Math.round(stepProgress)} tamamlandı</p>
        </div>
        {/* Decorative background circle */}
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
      </Card>

      <Card className="flex flex-col justify-between">
        <div className="flex justify-between items-center mb-6">
          <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
            <Moon size={20} />
          </div>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">İYİ</span>
        </div>
        <div>
          <p className="text-gray-500 text-xs font-medium mb-1">Dünkü Uyku</p>
          <h3 className="text-2xl font-bold text-gray-900">7 sa 20 dk</h3>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2 text-xs text-gray-400 font-medium">
          <Flame size={14} className="text-[var(--primary)]" />
          <span>Kalite Skoru: 85/100</span>
        </div>
      </Card>

      {/* Secondary Grid */}
      <div className="md:col-span-2 space-y-4 md:space-y-6">
        <Card>
          <h4 className="text-xs font-bold text-gray-900 mb-2 md:mb-6">Haftalık Aktivite</h4>
          <div className="h-40 md:h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#8E9299' }}
                  dy={10}
                />
                <Tooltip 
                  cursor={{ fill: '#F5F5F5', radius: 8 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="steps" radius={[6, 6, 6, 6]}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.date === todayStr ? 'var(--primary)' : '#E5E7EB'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4 md:gap-6">
          <Card className="bg-[#EEF2FF] border-none">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-indigo-500 text-white p-2 rounded-xl">
                <CheckSquare size={20} />
              </div>
              <ArrowUpRight size={16} className="text-indigo-400" />
            </div>
            <p className="text-indigo-900/60 text-xs font-medium mb-1">Hobiler/Görevler</p>
            <h4 className="text-xl font-bold text-indigo-900">{completedHabitsToday}/{habits.length}</h4>
            <div className="mt-3 w-full h-1.5 bg-indigo-200 rounded-full">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-700" 
                style={{ width: `${habitProgress}%` }}
              />
            </div>
          </Card>
          
          <Card className="bg-[var(--primary-bg)] border-none text-gray-900">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-[var(--primary)] text-white p-2 rounded-xl text-primary">
                <Utensils size={20} />
              </div>
            </div>
            <p className="text-[var(--primary)] opacity-60 text-xs font-medium mb-1">Kalori Takibi</p>
            <h4 className="text-xl font-bold">1,840 <span className="text-sm font-normal opacity-60">kcal</span></h4>
            <p className="text-[10px] mt-2 font-medium opacity-60">Bugün 3 öğün girildi</p>
          </Card>
        </div>
      </div>

      {/* Right Column (Widgets) */}
      <div className="space-y-4 md:space-y-6">
        <Card className="bg-[#ECFDF5] border-none">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-500 text-white p-2 rounded-xl">
              <Droplets size={20} />
            </div>
            <span className="text-emerald-900 font-bold text-sm">Su Takibi</span>
          </div>
          <div className="flex gap-1.5 mb-2">
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
              <button 
                key={i} 
                onClick={() => handleWaterClick(i)}
                className={cn(
                  "flex-1 h-8 rounded-lg transition-all active:scale-90",
                  i < todayWater ? "bg-emerald-500 shadow-sm" : "bg-emerald-200"
                )}
              />
            ))}
          </div>
          <p className="text-emerald-900/60 text-[10px] font-bold uppercase tracking-wider">Bardak {todayWater}/8</p>
        </Card>

        <Card className="border-dashed border-2 flex flex-col items-center justify-center py-10 opacity-60 hover:opacity-100 transition-opacity cursor-pointer group">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3 group-hover:bg-[var(--primary-bg)] group-hover:text-[var(--primary)] transition-colors">
            <Plus size={24} />
          </div>
          <p className="text-sm font-bold text-gray-500 group-hover:text-gray-900">Yeni Metrik Ekle</p>
        </Card>
      </div>
    </div>
  );
}
