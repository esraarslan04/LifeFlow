import React, { useState } from 'react';
import { 
  Trash2, 
  Shield, 
  Bell, 
  User, 
  ChevronRight, 
  BarChart3, 
  Target, 
  Calendar,
  X,
  Check,
  Mail,
  Camera,
  Palette,
  Trophy,
  Clock,
  Plus as PlusIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Card from './ui/Card';
import { cn } from '../lib/utils';
import type { UserStats } from '../types';
import { format } from 'date-fns';

interface SettingsProps {
  onClearData: () => void;
  stats: UserStats;
  updateStats: (newStats: Partial<UserStats>) => void;
}

export default function Settings({ onClearData, stats, updateStats }: SettingsProps) {
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isSecurityConfigOpen, setIsSecurityConfigOpen] = useState(false);
  const [editName, setEditName] = useState(stats.profile.name);
  const [editEmail, setEditEmail] = useState(stats.profile.email);
  const [editAvatarUrl, setEditAvatarUrl] = useState(stats.profile.avatarUrl);
  const [newTime, setNewTime] = useState('12:00');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const totalSteps = (stats.steps || []).reduce((acc, s) => acc + s.count, 0);
  const totalWater = (stats.waterIntake || []).reduce((acc, w) => acc + w.amount, 0);
  const totalTasks = (stats.tasks || []).length;
  const completedTasks = (stats.tasks || []).filter(t => t.completed).length;
  
  const statsSummary = [
    { label: "Toplam Adım", value: totalSteps.toLocaleString(), icon: BarChart3, color: "text-[var(--primary)]", bg: "bg-[var(--primary-bg)]" },
    { label: "Toplam Su", value: `${totalWater} Bardak`, icon: Target, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Görev Başarısı", value: `%${totalTasks > 0 ? Math.round((completedTasks/totalTasks)*100) : 0}`, icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-50" },
  ];

  const themes = [
    { id: 'classic', label: 'Klasik', color: 'bg-orange-500' },
    { id: 'ocean', label: 'Okyanus', color: 'bg-sky-500' },
    { id: 'midnight', label: 'Gece', color: 'bg-indigo-500' },
    { id: 'sunset', label: 'Gün Batımı', color: 'bg-pink-500' },
  ] as const;

  const handleSaveProfile = () => {
    const initials = editName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    updateStats({
      profile: {
        ...stats.profile,
        name: editName,
        email: editEmail,
        avatarInitials: initials,
        avatarUrl: editAvatarUrl
      }
    });
    setIsEditProfileOpen(false);
  };

  const toggleNotifications = () => {
    updateStats({
      settings: {
        ...stats.settings,
        notificationsEnabled: !stats.settings.notificationsEnabled
      }
    });
  };

  const addNotificationTime = () => {
    if (stats.settings.notificationTimes?.includes(newTime)) return;
    const sortedTimes = [...(stats.settings.notificationTimes || []), newTime].sort();
    updateStats({
      settings: {
        ...stats.settings,
        notificationTimes: sortedTimes
      }
    });
  };

  const removeNotificationTime = (time: string) => {
    updateStats({
      settings: {
        ...stats.settings,
        notificationTimes: (stats.settings.notificationTimes || []).filter(t => t !== time)
      }
    });
  };

  const changeTheme = (themeId: typeof themes[number]['id']) => {
    updateStats({
      settings: {
        ...stats.settings,
        theme: themeId
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('Fotoğraf boyutu 2MB\'dan küçük olmalıdır.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 md:space-y-8 animate-in fade-in duration-500 relative">
      {/* Score Header */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[var(--primary)] to-[var(--primary)] opacity-[0.95] p-4 md:p-8 text-white shadow-2xl shadow-[var(--primary-shadow)]">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h4 className="text-[9px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Yaşam Puanın (Life Points)</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl md:text-5xl font-black">{stats.score.toLocaleString()}</span>
              <Trophy size={16} className="text-white/40" />
            </div>
          </div>
          <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center">
            <Trophy size={24} className="md:w-8 md:h-8" />
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
      </div>

      {/* Tracking Summary (Progress Follow-up) */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299] ml-4">
          Gelişim Özeti (Takip)
        </h4>
        <div className="grid grid-cols-3 gap-4">
          {statsSummary.map((item, i) => (
            <Card key={i} className="p-4 text-center">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3", item.bg, item.color)}>
                <item.icon size={18} />
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{item.label}</p>
              <h5 className="text-sm font-black text-gray-900">{item.value}</h5>
            </Card>
          ))}
        </div>
      </div>

      {/* Main Settings Sections */}
      <div className="space-y-4 md:space-y-6">
        <div className="space-y-2 md:space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299] ml-4">Görünüm ve Tema</h4>
          <Card className="p-4 md:p-5">
            <div className="flex items-center gap-4 mb-4 md:mb-6">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                <Palette size={18} />
              </div>
              <span className="text-sm font-bold text-gray-900">Uygulama Teması</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => changeTheme(t.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left",
                    stats.settings.theme === t.id 
                      ? "border-[var(--primary)] bg-[var(--primary-bg)]" 
                      : "border-gray-50 hover:border-gray-200"
                  )}
                >
                  <div className={cn("w-6 h-6 rounded-full shadow-inner", t.color)} />
                  <span className={cn("text-xs font-bold", stats.settings.theme === t.id ? "text-gray-900" : "text-gray-500")}>
                    {t.label}
                  </span>
                  {stats.settings.theme === t.id && (
                    <Check size={14} className="ml-auto text-[var(--primary)]" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-2 md:space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299] ml-4">Hesap ve Bildirimler</h4>
          <Card className="p-0 overflow-hidden">
            <button 
              onClick={() => {
                setEditName(stats.profile.name);
                setEditEmail(stats.profile.email);
                setEditAvatarUrl(stats.profile.avatarUrl);
                setIsEditProfileOpen(true);
              }}
              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors border-b border-gray-50"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[var(--primary-bg)] rounded-2xl flex items-center justify-center text-[var(--primary)] font-black overflow-hidden">
                  {stats.profile.avatarUrl ? (
                    <img src={stats.profile.avatarUrl} alt="Profil" className="w-full h-full object-cover" />
                  ) : (
                    stats.profile.avatarInitials
                  )}
                </div>
                <div className="text-left">
                  <span className="block text-sm font-bold text-gray-900">{stats.profile.name}</span>
                  <span className="block text-xs text-gray-400 font-medium">{stats.profile.email}</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </button>
            
            <div className="p-5 border-b border-gray-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                    <Bell size={18} />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-bold text-gray-900">Hatırlatıcı Bildirimler</span>
                    <span className="block text-[10px] text-gray-400 font-medium italic">Su ve genel hedefler için.</span>
                  </div>
                </div>
                <button 
                  onClick={toggleNotifications}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative flex items-center px-1",
                    stats.settings.notificationsEnabled ? "bg-[var(--primary)]" : "bg-gray-200"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full shadow-sm transition-transform",
                    stats.settings.notificationsEnabled ? "translate-x-6" : "translate-x-0"
                  )} />
                </button>
              </div>

              {stats.settings.notificationsEnabled && (
                <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299]">Bildirim Saatleri</h5>
                    <div className="flex items-center gap-2">
                       <input 
                        type="time" 
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="bg-gray-50 border border-gray-100 rounded-lg px-2 py-1 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                       />
                       <button 
                        onClick={addNotificationTime}
                        className="p-1.5 bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-colors"
                       >
                         <PlusIcon size={14} />
                       </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {(stats.settings.notificationTimes || []).map((time) => (
                      <div 
                        key={time}
                        className="flex items-center gap-2 bg-[var(--primary-bg)] text-[var(--primary)] px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--primary-border)] group"
                      >
                        <Clock size={12} />
                        <span>{time}</span>
                        <button 
                          onClick={() => removeNotificationTime(time)}
                          className="p-0.5 hover:bg-[var(--primary-border)] rounded-md transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    {(stats.settings.notificationTimes || []).length === 0 && (
                      <p className="text-[10px] text-gray-400 italic">Henüz planlanmış bir bildirim yok.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-2 md:space-y-3">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-[#8E9299] ml-4">Güvenlik</h4>
          <Card className="p-0 overflow-hidden">
             <button 
              onClick={() => setIsSecurityConfigOpen(true)}
              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                  <Shield size={18} />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-bold text-gray-900">Veri Gizliliği ve Şifreleme</span>
                  <span className="block text-[10px] text-emerald-500 font-bold uppercase tracking-tight">Aktif • Uçtan Uca</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </button>
          </Card>
        </div>
      </div>

      {/* Dangerous Zone */}
      <div className="space-y-2 md:space-y-3 pt-2 md:pt-4">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 ml-4">Tehlikeli Bölge</h4>
        <Card className="p-0 overflow-hidden border-red-100">
          <button 
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="w-full flex items-center gap-4 p-5 hover:bg-red-50 transition-colors group"
          >
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
              <Trash2 size={18} />
            </div>
            <div className="text-left">
              <span className="block text-sm font-bold text-red-600">Sistem Verilerini Sıfırla</span>
              <span className="block text-[10px] text-red-400 font-medium italic">Bu işlem tüm ilerlemenizi siler.</span>
            </div>
          </button>
        </Card>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditProfileOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditProfileOpen(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-gray-900">Profili Düzenle</h3>
                <button onClick={() => setIsEditProfileOpen(false)} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 mb-8">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 bg-[var(--primary-bg)] rounded-full border-4 border-white shadow-lg relative flex items-center justify-center cursor-pointer group overflow-hidden"
                  >
                    {editAvatarUrl ? (
                      <img src={editAvatarUrl} alt="Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    ) : (
                      <span className="text-3xl font-black text-[var(--primary)]">
                        {editName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="text-white" size={24} />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fotoğrafı Değiştirmek için Tıkla</p>
                    {editAvatarUrl && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditAvatarUrl(undefined);
                        }}
                        className="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:underline"
                      >
                        Fotoğrafı Kaldır
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Ad Soyad</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">E-posta</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                      <input 
                        type="email" 
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleSaveProfile}
                  className="w-full py-4 bg-[var(--primary)] text-white rounded-2xl font-bold shadow-lg shadow-[var(--primary-shadow)] hover:opacity-90 transition-all transform active:scale-95 flex items-center justify-center gap-2 mt-4"
                >
                  <Check size={20} />
                  <span>Değişiklikleri Kaydet</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Security Modal */}
      <AnimatePresence>
        {isSecurityConfigOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSecurityConfigOpen(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
                  <Shield size={20} />
                </div>
                <button onClick={() => setIsSecurityConfigOpen(false)} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Güvenlik Ayarları</h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6">
                LifeFlow verileriniz yerel depolama alanında şifrelenmiş olarak saklanır. AI etkileşimleriniz ise anonimleştirilerek işlenir.
              </p>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <span className="text-xs font-bold text-gray-600">Biyometrik Kilit</span>
                  <div className="w-8 h-4 bg-gray-200 rounded-full relative"><div className="w-3 h-3 bg-white rounded-full absolute left-0.5 top-0.5" /></div>
                </div>
                <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <span className="text-xs font-bold text-emerald-700">Veri Şifreleme</span>
                  <Check className="text-emerald-500" size={16} />
                </div>
              </div>
              <button 
                onClick={() => setIsSecurityConfigOpen(false)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold mt-6 hover:bg-gray-800 transition-all"
              >
                Kapat
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteConfirmOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteConfirmOpen(false)}
              className="absolute inset-0 bg-red-900/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl overflow-hidden border border-red-50"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 mx-auto">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Tüm Veriler Silinsin mi?</h3>
              <p className="text-xs text-gray-500 text-center leading-relaxed mb-8">
                Bu işlem geri alınamaz. Tüm adımlarınız, puanlarınız ve asistan konuşmalarınız kalıcı olarak silinecektir.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Vazgeç
                </button>
                <button 
                  onClick={() => {
                    onClearData();
                    setIsDeleteConfirmOpen(false);
                  }}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-100"
                >
                  Evet, Sil
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="text-center pt-8">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">
          LifeFlow Dashboard v1.2.0
        </p>
      </div>
    </div>
  );
}
