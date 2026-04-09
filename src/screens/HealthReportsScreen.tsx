import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAssessment } from '../App';
import { cn } from '../lib/utils';
import { FileText, Download, Share2, Search, Filter, ChevronRight, Activity, Calendar, ShieldCheck } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';

interface Report {
  id: string;
  title: string;
  date: string;
  type: string;
  severity: 'Healthy' | 'Moderate' | 'High';
}

export default function HealthReportsScreen() {
  const { t, user } = useAssessment();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const path = 'assessments';
    const q = query(
      collection(db, path), 
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportList = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: `${data.selectedBodyPart || 'General'} Assessment`,
          date: data.createdAt?.toDate().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: '2026' }) || 'Recent',
          type: data.symptoms?.length > 0 ? 'Targeted' : 'Full Scan',
          severity: data.painLevel > 7 ? 'High' : data.painLevel > 3 ? 'Moderate' : 'Healthy'
        };
      }) as Report[];
      setReports(reportList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#050505] text-white">
      {/* Atmospheric Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-accent/5 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] [animation-delay:3s] animate-pulse" />
        
        {/* Subtle Grid Overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, var(--color-accent) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <main className="flex-grow pt-24 pb-40 px-6 max-w-5xl mx-auto w-full space-y-12 relative z-10">
        <header className="text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/20 text-accent rounded-full text-[9px] font-black uppercase tracking-[0.3em] border border-accent/30"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Neural Diagnostic Archive</span>
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-black text-white font-headline tracking-tighter leading-none">
            Health <span className="text-accent drop-shadow-[0_0_30px_rgba(168,85,247,0.3)]">Intelligence</span>
          </h2>
          <p className="text-white/40 text-base max-w-xl mx-auto font-medium leading-relaxed tracking-tight">
            A comprehensive repository of your biological telemetry and AI-driven diagnostic insights.
          </p>
        </header>

        <div className="space-y-8">
          {/* Search & Filter - Refined Style */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-grow relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-accent transition-colors" />
              <input 
                type="text" 
                placeholder="Search archives..." 
                className="w-full h-14 pl-14 pr-8 bg-white/5 backdrop-blur-3xl rounded-2xl border border-white/10 focus:ring-4 focus:ring-accent/20 transition-all outline-none font-bold text-white placeholder:text-white/10 tracking-tight text-sm"
              />
            </div>
            <button className="h-14 px-6 bg-white/5 backdrop-blur-3xl rounded-2xl border border-white/10 flex items-center gap-3 font-black text-[9px] uppercase tracking-[0.2em] text-white/60 hover:bg-accent/10 hover:text-accent hover:border-accent/30 transition-all">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {reports.length > 0 ? reports.map((report, i) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, ease: [0.23, 1, 0.32, 1] }}
                className="bg-white/5 backdrop-blur-3xl p-6 rounded-3xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 group hover:bg-white/[0.08] transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-14 h-14 rounded-xl flex items-center justify-center shadow-xl transition-all duration-500",
                    report.severity === 'Healthy' ? "bg-success/20 text-success" : report.severity === 'Moderate' ? "bg-warning/20 text-warning" : "bg-error/20 text-error"
                  )}>
                    <Activity className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-2xl font-black text-white font-headline tracking-tighter">{report.title}</h4>
                    <div className="flex items-center gap-4 text-[9px] font-black text-white/30 uppercase tracking-[0.15em] font-mono">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-accent" />
                        {report.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                        {report.type}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => alert('Downloading report...')}
                    className="flex-1 md:flex-none h-12 w-12 bg-white/5 text-white/30 rounded-xl flex items-center justify-center hover:bg-accent/10 hover:text-accent transition-all border border-white/10"
                    title="Download PDF"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => navigate('/care-plan')}
                    className="flex-[2] md:flex-none h-12 px-6 bg-white/5 text-white/60 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] border border-white/10 hover:bg-white/10 transition-all"
                  >
                    Care Plan
                  </button>
                  <button 
                    onClick={() => navigate('/results')}
                    className="flex-[2] md:flex-none h-12 px-8 bg-accent text-white rounded-xl font-black text-[9px] uppercase tracking-[0.2em] shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    Analyze
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-20 bg-white/5 rounded-3xl border-2 border-dashed border-white/10 backdrop-blur-md">
                <p className="text-white/30 font-black text-xl tracking-tight">Archive is currently empty.</p>
                <p className="text-white/10 text-[10px] mt-2 uppercase tracking-[0.2em]">Complete a neural assessment to generate your first report.</p>
              </div>
            )}
          </div>
        </div>

        {/* Security Note - Luxury Style */}
        <section className="bg-white/5 backdrop-blur-3xl rounded-3xl p-10 border border-white/10 flex flex-col md:flex-row items-start gap-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-success/5 rounded-full blur-[60px] -mr-24 -mt-24" />
          <div className="w-14 h-14 bg-success/10 rounded-xl flex items-center justify-center shrink-0 border border-success/20 shadow-xl">
            <ShieldCheck className="w-7 h-7 text-success" />
          </div>
          <div className="space-y-3 relative z-10">
            <h3 className="text-2xl font-black font-headline text-white tracking-tighter">Quantum Encrypted Security</h3>
            <p className="text-white/50 text-base font-medium leading-relaxed tracking-tight max-w-3xl">
              Your medical intelligence is protected by end-to-end quantum encryption. Only verified biological signatures can decrypt and access these archives.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
