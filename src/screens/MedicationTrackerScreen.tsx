import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAssessment } from '../App';
import { cn } from '../lib/utils';
import { Pill, Plus, Clock, Bell, Trash2, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, query, onSnapshot, doc, addDoc, updateDoc, deleteDoc, Timestamp, orderBy } from 'firebase/firestore';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
}

export default function MedicationTrackerScreen() {
  const { t, user } = useAssessment();
  const navigate = useNavigate();
  const [meds, setMeds] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const path = `users/${user.uid}/medications`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const medicationList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Medication[];
      setMeds(medicationList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [user]);

  const toggleTaken = async (id: string, currentStatus: boolean) => {
    if (!user) return;
    const path = `users/${user.uid}/medications/${id}`;
    try {
      await updateDoc(doc(db, path), {
        taken: !currentStatus
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const removeMed = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/medications/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const addMedication = async () => {
    if (!user) return;
    const path = `users/${user.uid}/medications`;
    try {
      await addDoc(collection(db, path), {
        name: 'New Medication',
        dosage: '10mg',
        time: '09:00 AM',
        taken: false,
        createdAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  if (loading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#0a0a0a] text-white">
      {/* Atmospheric Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px] [animation-delay:3s] animate-pulse" />
        
        {/* Technical Grid */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(var(--color-secondary) 1px, transparent 1px), linear-gradient(90deg, var(--color-secondary) 1px, transparent 1px)', backgroundSize: '100px 100px' }} />
      </div>

      <main className="flex-grow pt-32 pb-48 px-6 max-w-5xl mx-auto w-full space-y-16 relative z-10">
        <header className="text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-6 py-2 bg-secondary/20 text-secondary rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-secondary/30"
          >
            <Pill className="w-4 h-4" />
            <span>Neural Prescription System</span>
          </motion.div>
          <h2 className="text-6xl md:text-8xl font-black text-white font-headline tracking-tighter leading-none">
            Medication <span className="text-secondary drop-shadow-[0_0_30px_rgba(236,72,153,0.3)]">Vault</span>
          </h2>
          <p className="text-white/40 text-xl max-w-2xl mx-auto font-medium leading-relaxed tracking-tight">
            Precision tracking for your neural and somatic recovery protocols.
          </p>
        </header>

        <div className="space-y-8">
          <div className="flex justify-between items-end border-b border-white/10 pb-6">
            <div>
              <h3 className="text-3xl font-black font-headline text-white tracking-tight">Active Protocols</h3>
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mt-1">Daily Cycle Schedule</p>
            </div>
            <button 
              onClick={addMedication}
              className="flex items-center gap-3 px-8 py-4 bg-secondary text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_0_30px_rgba(236,72,153,0.3)] hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Initialize New</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <AnimatePresence mode="popLayout">
              {meds.length > 0 ? meds.map((med) => (
                <motion.div
                  key={med.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "bg-white/5 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/10 flex items-center justify-between group transition-all hover:bg-white/[0.08]",
                    med.taken ? "border-success/30 bg-success/5" : ""
                  )}
                >
                  <div className="flex items-center gap-8">
                    <div className={cn(
                      "w-20 h-20 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-all duration-500",
                      med.taken ? "bg-success/20 text-success scale-110" : "bg-white/5 text-white/40"
                    )}>
                      <Pill className="w-10 h-10" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-3xl font-black text-white font-headline tracking-tight">{med.name}</h4>
                      <div className="flex items-center gap-6 text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] font-mono">
                        <span className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-secondary" />
                          {med.dosage}
                        </span>
                        <span className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-primary" />
                          {med.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <button
                      onClick={() => toggleTaken(med.id, med.taken)}
                      className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center transition-all shadow-2xl border-2",
                        med.taken 
                          ? "bg-success border-success/50 text-white" 
                          : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                      )}
                    >
                      <CheckCircle2 className="w-8 h-8" />
                    </button>
                    <button
                      onClick={() => removeMed(med.id)}
                      className="w-16 h-16 bg-white/5 text-white/20 hover:text-error rounded-2xl flex items-center justify-center transition-all hover:bg-error/10 border border-white/10"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              )) : (
                <div className="text-center py-20 bg-white/5 rounded-[3rem] border-2 border-dashed border-white/10">
                  <p className="text-white/30 font-bold text-xl tracking-tight">No active protocols detected.</p>
                  <p className="text-white/10 text-sm mt-2 uppercase tracking-widest">Initialize a new medication to begin tracking.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Adherence Stats - Hardware Dashboard Style */}
        <section className="bg-white/5 backdrop-blur-3xl rounded-[4rem] p-16 border border-white/10 flex flex-col md:flex-row items-center gap-16 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-secondary to-transparent opacity-30" />
          
          <div className="flex-grow space-y-8 relative z-10">
            <div>
              <h3 className="text-4xl font-black font-headline text-white tracking-tighter">Neural Adherence</h3>
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] mt-2">System Integrity Report</p>
            </div>
            
            <p className="text-white/60 text-xl font-medium leading-relaxed tracking-tight max-w-xl">
              {meds.length > 0 
                ? `Protocol adherence is at ${Math.round((meds.filter(m => m.taken).length / meds.length) * 100)}%. System stability is within optimal parameters.`
                : "Awaiting protocol initialization for adherence analysis."}
            </p>
            
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-black text-white/40 uppercase tracking-widest">
                <span>Protocol Completion</span>
                <span className="font-mono">{meds.length > 0 ? Math.round((meds.filter(m => m.taken).length / meds.length) * 100) : 0}%</span>
              </div>
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: meds.length > 0 ? `${(meds.filter(m => m.taken).length / meds.length) * 100}%` : '0%' }}
                  transition={{ duration: 2, ease: [0.23, 1, 0.32, 1] }}
                  className="h-full bg-gradient-to-r from-secondary to-accent rounded-full shadow-[0_0_20px_rgba(236,72,153,0.5)]"
                />
              </div>
            </div>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center shrink-0">
            {/* Circular Gauge */}
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="110"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-white/5"
              />
              <motion.circle
                cx="128"
                cy="128"
                r="110"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeDasharray="691"
                initial={{ strokeDashoffset: 691 }}
                animate={{ strokeDashoffset: 691 - (691 * (meds.length > 0 ? (meds.filter(m => m.taken).length / meds.length) : 0)) }}
                transition={{ duration: 2, ease: [0.23, 1, 0.32, 1] }}
                className="text-secondary drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-black text-white tracking-tighter font-mono">
                {meds.length > 0 ? Math.round((meds.filter(m => m.taken).length / meds.length) * 100) : 0}
              </span>
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Percent</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
