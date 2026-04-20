import React, { useState } from 'react';
import { ShoppingCart, Plus, Trash2, CheckCircle2, Circle, Tag } from 'lucide-react';
import Card from './ui/Card';
import { cn } from '../lib/utils';
import type { UserStats, ShoppingItem } from '../types';

interface ShoppingListProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

const CATEGORIES: ShoppingItem['category'][] = ['Market', 'Eczane', 'Ev', 'Diğer'];

export default function ShoppingList({ stats, updateStats }: ShoppingListProps) {
  const [newItemName, setNewItemName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ShoppingItem['category']>('Market');

  const addItem = () => {
    if (!newItemName.trim()) return;
    
    const newItem: ShoppingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItemName.trim(),
      completed: false,
      category: selectedCategory
    };

    updateStats({
      shoppingList: [...(stats.shoppingList || []), newItem]
    });
    setNewItemName('');
  };

  const toggleItem = (id: string) => {
    const newList = (stats.shoppingList || []).map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    updateStats({ shoppingList: newList });
  };

  const deleteItem = (id: string) => {
    const newList = (stats.shoppingList || []).filter(item => item.id !== id);
    updateStats({ shoppingList: newList });
  };

  const clearCompleted = () => {
    const newList = (stats.shoppingList || []).filter(item => !item.completed);
    updateStats({ shoppingList: newList });
  };

  const items = stats.shoppingList || [];
  const completedCount = items.filter(i => i.completed).length;

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card className="bg-emerald-600 text-white border-none overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/20 p-2 rounded-xl">
              <ShoppingCart size={24} />
            </div>
            <h3 className="text-xl font-bold">Alışveriş Listesi</h3>
          </div>
          <p className="text-emerald-100 text-sm mb-6">Alacaklarını planla ve hiçbir şeyi unutma.</p>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <input 
                type="text"
                placeholder="Ne alacaksın?.."
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addItem()}
                className="flex-1 bg-white/10 border border-white/20 text-white placeholder:text-white/60 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:bg-white/20"
              />
              <button 
                onClick={addItem}
                className="bg-white text-emerald-600 px-6 rounded-2xl font-bold hover:bg-gray-100 transition-colors shadow-lg shadow-emerald-900/20 active:scale-95 transform cursor-pointer"
              >
                Ekle
              </button>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
                    selectedCategory === cat 
                      ? "bg-white text-emerald-600" 
                      : "bg-white/10 text-white hover:bg-white/20"
                  )}
                >
                  <Tag size={12} />
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-2 mb-2">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299]">Senin Listen</h4>
          {completedCount > 0 && (
            <button 
              onClick={clearCompleted}
              className="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:underline"
            >
              Tamamlananları Sil
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <Card className="text-center py-10 md:py-16 text-gray-400 italic text-sm">
            Liste henüz boş. Bir şeyler eklemeye ne dersin?
          </Card>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <Card 
                key={item.id} 
                className={cn(
                  "p-3 md:p-4 transition-all group",
                  item.completed ? "bg-gray-50/50 border-gray-100" : "hover:border-[var(--primary-border)]"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => toggleItem(item.id)}
                      className={cn(
                        "transition-all",
                        item.completed ? "text-emerald-500" : "text-gray-300 hover:text-emerald-500"
                      )}
                    >
                      {item.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                    </button>
                    <div>
                      <h5 className={cn(
                        "text-sm font-bold transition-all",
                        item.completed ? "text-gray-400 line-through" : "text-gray-900"
                      )}>
                        {item.name}
                      </h5>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 text-[9px] font-black uppercase tracking-wider text-gray-500 rounded-md">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteItem(item.id)}
                    className="p-2 text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
