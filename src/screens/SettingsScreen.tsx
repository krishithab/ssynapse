import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAssessment } from '../App';
import { cn } from '../lib/utils';
import { 
  ArrowLeft, 
  Globe, 
  Mic, 
  Eye, 
  Database, 
  Bell, 
  Check, 
  ChevronRight,
  Trash2,
  History,
  Settings,
  Volume2,
  Accessibility,
  UserCircle,
  Mail,
  Shield
} from 'lucide-react';
import { Language, ShareMode } from '../types';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';

export default function SettingsScreen() {
  const navigate = useNavigate();
  const { state, setState, t, user } = useAssessment();
  const [isSaving, setIsSaving] = useState(false);

  const languages: { id: Language; label: string }[] = [
    { id: 'English', label: 'English' },
    { id: 'Telugu', label: 'తెలుగు' },
    { id: 'Hindi', label: 'हिंदी' },
  ];

  const updateSettings = async (updates: Partial<typeof state>) => {
    setState(prev => ({ ...prev, ...updates }));
    
    if (user) {
      setIsSaving(true);
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, path), updates);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <main className="max-w-4xl mx-auto px-6 pt-12 pb-32 space-y-10 relative z-10 w-full">
        <header className="text-center space-y-6 mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-[0.2em]"
          >
            <Settings className="w-4 h-4" />
            <span>Preferences</span>
          </motion.div>
          <h2 className="text-5xl md:text-7xl font-extrabold text-on-surface font-headline tracking-tight leading-[1]">App <span className="text-primary">Settings</span></h2>
          <p className="text-secondary text-xl max-w-2xl mx-auto font-medium leading-relaxed">Customize your Synapse experience for better accessibility and performance.</p>
        </header>

        {/* User Profile Section */}
        {user && (
          <section className="glass-card rounded-[3rem] p-10 border-white/60 shadow-premium relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-32 -mt-32 group-hover:bg-primary/10 transition-colors" />
            <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
              <div className="relative">
                <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl group-hover:scale-105 transition-transform duration-500">
                  <img 
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'User')}&background=random`} 
                    alt={user.displayName || 'User'} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-success rounded-2xl flex items-center justify-center border-4 border-white shadow-lg">
                  <Shield className="w-5 h-5 text-white" />
                </div>
              </div>
              
              <div className="flex-grow text-center md:text-left space-y-4">
                <div className="space-y-1">
                  <h3 className="text-3xl font-black font-headline text-on-surface tracking-tighter">{user.displayName}</h3>
                  <div className="flex items-center justify-center md:justify-start gap-2 text-secondary font-medium">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <div className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest border border-primary/20">
                    Verified Account
                  </div>
                  <div className="px-4 py-1.5 bg-accent/10 text-accent rounded-full text-[10px] font-black uppercase tracking-widest border border-accent/20">
                    Neural Sync Active
                  </div>
                </div>
              </div>

              <button 
                onClick={() => alert('Profile editing is coming soon in the next neural update.')}
                className="px-8 py-4 bg-white border border-outline-variant/30 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] text-secondary hover:bg-background transition-all shadow-premium"
              >
                Edit Profile
              </button>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Language Card */}
          <section className="glass-card rounded-[3rem] p-10 border-white/60 shadow-premium space-y-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                <Globe className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight">Language</h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => updateSettings({ language: lang.id })}
                  className={cn(
                    "w-full h-16 px-8 rounded-2xl font-bold transition-all flex items-center justify-between border-2",
                    state.language === lang.id 
                      ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                      : "bg-background/50 text-secondary border-outline-variant/30 hover:border-primary/30"
                  )}
                >
                  <span className="text-lg">{lang.label}</span>
                  {state.language === lang.id && <Check className="w-6 h-6" />}
                </button>
              ))}
            </div>
          </section>

          {/* Accessibility Card */}
          <section className="glass-card rounded-[3rem] p-10 border-white/60 shadow-premium space-y-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                <Accessibility className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight">Accessibility</h2>
            </div>
            <div className="space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-bold text-secondary uppercase tracking-widest ml-2">Text Size</span>
                <div className="flex gap-3">
                  {[
                    { id: 'large', label: 'A+' },
                    { id: 'medium', label: 'A' },
                    { id: 'small', label: 'A-' }
                  ].map((size) => (
                    <button
                      key={size.id}
                      onClick={() => updateSettings({ fontSize: size.id as any })}
                      className={cn(
                        "flex-1 h-16 rounded-2xl font-bold transition-all flex items-center justify-center text-xl border-2",
                        state.fontSize === size.id 
                          ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                          : "bg-background/50 text-secondary border-outline-variant/30 hover:border-primary/30"
                      )}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => updateSettings({ screenReaderOptimized: !state.screenReaderOptimized })}
                className="w-full h-16 px-8 bg-background/50 rounded-2xl border border-outline-variant/30 flex items-center justify-between group hover:border-primary/30 transition-all"
                aria-pressed={state.screenReaderOptimized}
              >
                <span className="font-bold text-secondary text-lg">Screen Reader Optimized</span>
                <div className={cn(
                  "w-12 h-6 rounded-full relative transition-colors",
                  state.screenReaderOptimized ? "bg-primary" : "bg-outline-variant/20"
                )}>
                  <motion.div 
                    animate={{ x: state.screenReaderOptimized ? 24 : 4 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                  />
                </div>
              </button>
            </div>
          </section>

          {/* Voice Settings */}
          <section className="glass-card rounded-[3rem] p-10 border-white/60 shadow-premium space-y-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                <Volume2 className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight">Voice Feedback</h2>
            </div>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center ml-2">
                  <span className="text-xs font-bold text-secondary uppercase tracking-widest">Speaking Rate</span>
                  <span className="text-primary font-bold">{state.speakingRate.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="2.0" 
                  step="0.1"
                  value={state.speakingRate}
                  onChange={(e) => updateSettings({ speakingRate: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-primary/10 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-[10px] font-bold text-secondary uppercase tracking-tighter px-1">
                  <span>Slower</span>
                  <span>Normal</span>
                  <span>Faster</span>
                </div>
              </div>
            </div>
          </section>

          {/* Data & Privacy */}
          <section className="glass-card rounded-[3rem] p-10 border-white/60 shadow-premium space-y-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                <Database className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-extrabold font-headline text-on-surface tracking-tight">Data & Privacy</h2>
            </div>
            <div className="space-y-4">
              <button 
                onClick={() => navigate('/health-reports')}
                className="w-full h-16 px-8 bg-background/50 rounded-2xl border border-outline-variant/30 flex items-center gap-4 hover:bg-primary/5 hover:border-primary/30 transition-all group"
              >
                <History className="w-6 h-6 text-primary" />
                <span className="font-bold text-secondary text-lg">View Assessment History</span>
              </button>
              <button 
                onClick={() => alert('Are you sure you want to clear all data? This action is irreversible.')}
                className="w-full h-16 px-8 bg-error/5 rounded-2xl border border-error/20 flex items-center gap-4 hover:bg-error/10 transition-all group"
              >
                <Trash2 className="w-6 h-6 text-error" />
                <span className="font-bold text-error text-lg">Clear My Data</span>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
