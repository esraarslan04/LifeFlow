import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, MessageSquare, Droplets } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import Card from './ui/Card';
import { cn } from '../lib/utils';
import type { UserStats } from '../types';
import { format } from 'date-fns';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIAssistantProps {
  stats: UserStats;
}

export default function AIAssistant({ stats }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: `Merhaba ${stats.profile.name.split(' ')[0]}! Ben LifeFlow AI asistanın. Bugün sana nasıl yardımcı olabilirim? Sağlığın, uykun veya verimliliğin hakkında sorular sorabilirsin.` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Prepare context about user stats
      const today = format(new Date(), 'yyyy-MM-dd');
      const todaySteps = (stats.steps || []).find(s => s.date === today)?.count || 0;
      const todayWater = (stats.waterIntake || []).find(w => w.date === today)?.amount || 0;
      const activeHabits = (stats.habits || []).map(h => h.name).join(', ');
      const completedTasksCount = (stats.tasks || []).filter(t => t.date === today && t.completed).length;
      const totalTasksCount = (stats.tasks || []).filter(t => t.date === today).length;

      const systemInstruction = `
        Sen LifeFlow uygulamasının yapay zeka asistanısın. Kullanıcının adı ${stats.profile.name}.
        Kullanıcının bugünkü verileri:
        - Adım: ${todaySteps}
        - İçilen Su: ${todayWater} bardak
        - Alışkanlıklar: ${activeHabits}
        - Bugünkü Görevler: ${completedTasksCount}/${totalTasksCount} tamamlandı
        
        Kullanıcıya nazik, motive edici ve uzman bir sağlık/verimlilik koçu gibi davran. 
        Cevapların kısa, öz ve Türkçe olsun. 
        Kullanıcının verilerine dayanarak önerilerde bulun (örneğin su azsa su içmesini hatılat).
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
          systemInstruction
        }
      });

      const aiResponse = response.text || "Şu an cevap veremiyorum, lütfen daha sonra tekrar dene.";
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Üzgünüm, bir bağlantı sorunu oluştu.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto h-[65vh] min-h-[400px] md:h-[calc(100vh-280px)] flex flex-col gap-3 md:gap-4">
      <Card className="flex-1 flex flex-col overflow-hidden p-0 shadow-xl border-gray-100">
        {/* Header */}
        <div className="p-3 md:p-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--primary)] text-white rounded-xl flex items-center justify-center shadow-lg shadow-[var(--primary-shadow)]">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">LifeFlow AI</h3>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Çevrimiçi</span>
              </div>
            </div>
          </div>
          <Sparkles size={18} className="text-[var(--primary)] opacity-60" />
        </div>

        {/* Messages area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 scrollbar-none"
        >
          {messages.map((m, i) => (
            <div 
              key={i} 
              className={cn(
                "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300",
                m.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center",
                m.role === 'assistant' ? "bg-[var(--primary-bg)] text-[var(--primary)]" : "bg-gray-100 text-gray-400"
              )}>
                {m.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed",
                m.role === 'assistant' 
                  ? "bg-white border border-gray-100 text-gray-800 shadow-sm" 
                  : "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary-shadow)]"
              )}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4 max-w-[85%]">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary-bg)] text-[var(--primary)] flex items-center justify-center">
                <Loader2 size={16} className="animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-gray-100 text-gray-400 text-xs italic">
                LifeFlow düşüncelerini topluyor...
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="p-4 border-t border-gray-50 flex gap-2">
          <input 
            type="text"
            placeholder="Mesajınızı buraya yazın..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/10 transition-all font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="w-12 h-12 bg-[var(--primary)] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-[var(--primary-shadow)] hover:opacity-90 transition-all disabled:opacity-50 active:scale-95"
          >
            <Send size={18} />
          </button>
        </div>
      </Card>
      
      {/* Quick suggestions */}
      <div className="flex gap-2 overflow-x-auto pb-4 md:pb-2 scrollbar-none">
        <button 
          onClick={() => setInput("Bugünkü sağlığımı nasıl değerlendirirsin?")}
          className="whitespace-nowrap px-4 py-2 bg-white border border-gray-100 rounded-full text-[10px] font-bold text-gray-500 hover:bg-[var(--primary-bg)] hover:text-[var(--primary)] hover:border-[var(--primary-border)] transition-all shadow-sm flex items-center gap-2"
        >
          <MessageSquare size={12} /> Bugünkü sağlığım?
        </button>
        <button 
          onClick={() => setInput("Daha verimli çalışmak için ne yapmalıyım?")}
          className="whitespace-nowrap px-4 py-2 bg-white border border-gray-100 rounded-full text-[10px] font-bold text-gray-500 hover:bg-[var(--primary-bg)] hover:text-[var(--primary)] hover:border-[var(--primary-border)] transition-all shadow-sm flex items-center gap-2"
        >
          <Sparkles size={12} /> Verimlilik tavsiyesi
        </button>
        <button 
          onClick={() => setInput("Kaç bardak daha su içmeliyim?")}
          className="whitespace-nowrap px-4 py-2 bg-white border border-gray-100 rounded-full text-[10px] font-bold text-gray-500 hover:bg-[var(--primary-bg)] hover:text-[var(--primary)] hover:border-[var(--primary-border)] transition-all shadow-sm flex items-center gap-2"
        >
          <Droplets size={12} /> Su hedefim?
        </button>
      </div>
    </div>
  );
}
