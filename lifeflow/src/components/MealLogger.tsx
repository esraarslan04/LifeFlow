import React, { useState } from 'react';
import { Utensils, Plus, Trash2, Clock } from 'lucide-react';
import Card from './ui/Card';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import type { UserStats, Meal } from '../types';

interface MealLoggerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function MealLogger({ stats, updateStats }: MealLoggerProps) {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [type, setType] = useState<Meal['type']>('Breakfast');

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayMeals = stats.meals.filter(m => m.time.startsWith(todayStr));

  const handleAdd = () => {
    if (!name) return;
    const newMeal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      name,
      calories: parseInt(calories) || 0,
      time: new Date().toISOString()
    };
    updateStats({ meals: [...stats.meals, newMeal] });
    setName('');
    setCalories('');
  };

  const handleRemove = (id: string) => {
    updateStats({ meals: stats.meals.filter(m => m.id !== id) });
  };

  const mealTypes: Meal['type'][] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  const placeholders = {
    Breakfast: 'Örn: Omlet, Zeytin, Peynir',
    Lunch: 'Örn: Tavuklu Salata, Çorba',
    Dinner: 'Örn: Izgara Köfte, Sebze Yemeği',
    Snack: 'Örn: Elma, Kuruyemiş, Yoğurt'
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card>
        <h3 className="text-xl font-bold mb-6">Ne Yedin?</h3>
        <div className="space-y-4">
          <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl">
            {mealTypes.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  "flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all",
                  type === t ? "bg-white text-orange-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                )}
              >
                {t === 'Breakfast' ? 'Kahvaltı' : t === 'Lunch' ? 'Öğle' : t === 'Dinner' ? 'Akşam' : 'Atıştırmalık'}
              </button>
            ))}
          </div>

          <input 
            type="text"
            placeholder={placeholders[type]}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
          />

          <div className="flex gap-3">
            <input 
              type="number"
              placeholder="Kalori (isteğe bağlı)"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10"
            />
            <button 
              onClick={handleAdd}
              className="px-8 bg-[var(--primary)] text-white rounded-2xl font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-[var(--primary-shadow)]"
            >
              <Plus size={20} />
              <span>Ekle</span>
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Clock size={16} className="text-gray-400" />
          Bugün Girilenler
        </h4>
        
        {todayMeals.length === 0 ? (
          <p className="text-center py-12 text-gray-400 text-sm italic">Henüz bir öğün girmediniz.</p>
        ) : (
          todayMeals.map((meal) => (
            <Card key={meal.id} className="py-4 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <Utensils size={18} />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-gray-900">{meal.name}</h5>
                    <p className="text-[10px] font-black uppercase text-[var(--primary)] tracking-wider">
                       {meal.type === 'Breakfast' ? 'Kahvaltı' : meal.type === 'Lunch' ? 'Öğle' : meal.type === 'Dinner' ? 'Akşam' : 'Atıştırmalık'} 
                       {meal.calories ? ` • ${meal.calories} kcal` : ''}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => handleRemove(meal.id)}
                  className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
