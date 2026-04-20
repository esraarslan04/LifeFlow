import React, { useState } from 'react';
import { 
  Briefcase, 
  GraduationCap, 
  User, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2,
  Calendar
} from 'lucide-react';
import Card from './ui/Card';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import type { UserStats, Task } from '../types';

interface TaskTrackerProps {
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function TaskTracker({ stats, updateStats }: TaskTrackerProps) {
  const [newTitle, setNewTitle] = useState('');
  const [category, setCategory] = useState<Task['category']>('Personal');
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const filteredTasks = (stats.tasks || []).filter(t => t.date === todayStr);

  const addTask = () => {
    if (!newTitle) return;
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      category,
      completed: false,
      date: todayStr
    };
    updateStats({ tasks: [...(stats.tasks || []), newTask] });
    setNewTitle('');
  };

  const toggleTask = (id: string) => {
    const newTasks = (stats.tasks || []).map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    updateStats({ tasks: newTasks });
  };

  const deleteTask = (id: string) => {
    updateStats({ tasks: (stats.tasks || []).filter(t => t.id !== id) });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-6">
      <Card>
        <h3 className="text-xl font-bold mb-6">İş & Okul Planlayıcı</h3>
        <div className="space-y-4">
          <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl">
            {(['Work', 'School', 'Personal'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2",
                  category === cat ? "bg-white text-orange-600 shadow-sm" : "text-gray-400"
                )}
              >
                {cat === 'Work' && <Briefcase size={14} />}
                {cat === 'School' && <GraduationCap size={14} />}
                {cat === 'Personal' && <User size={14} />}
                {cat === 'Work' ? 'İş' : cat === 'School' ? 'Okul' : 'Kişisel'}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input 
              type="text"
              placeholder="Yapılacak bir görev ekle..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10"
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
            />
            <button 
              onClick={addTask}
              className="px-6 bg-[var(--primary)] text-white rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center shadow-lg shadow-[var(--primary-shadow)]"
            >
              <Plus size={24} />
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2 px-2">
          <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            Bugünün Görevleri
          </h4>
          <span className="text-[10px] font-black bg-gray-100 px-2 py-1 rounded text-gray-500 uppercase tracking-widest">
            {filteredTasks.filter(t => t.completed).length}/{filteredTasks.length} Tamamlandı
          </span>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="text-center py-16 text-gray-400 text-sm italic">Henüz bir görev eklenmemiş. Güne plan yaparak başla!</p>
        ) : (
          filteredTasks.map((task) => (
            <Card 
              key={task.id} 
              className={cn(
                "py-4 group transition-all",
                task.completed ? "bg-gray-50/50 border-gray-100" : "hover:shadow-md"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      "transition-colors",
                      task.completed ? "text-[var(--primary)]" : "text-gray-300 hover:text-[var(--primary)]/60"
                    )}
                  >
                    {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>
                  <div className="flex-1">
                    <h5 className={cn(
                      "text-sm font-bold transition-all",
                      task.completed ? "text-gray-400 line-through" : "text-gray-900"
                    )}>
                      {task.title}
                    </h5>
                    <div className="flex items-center gap-1.5 mt-1">
                       <span className={cn(
                         "text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded",
                         task.category === 'Work' ? "bg-blue-50 text-blue-500" : 
                         task.category === 'School' ? "bg-indigo-50 text-indigo-500" : 
                         "bg-emerald-50 text-emerald-500"
                       )}>
                         {task.category === 'Work' ? 'İş' : task.category === 'School' ? 'Okul' : 'Kişisel'}
                       </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => deleteTask(task.id)}
                  className="p-2 text-gray-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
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
