import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAssessment } from '../App';
import { cn } from '../lib/utils';
import { Calendar, Plus, MapPin, User, Clock, ChevronRight, Bell, Video } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, Timestamp, orderBy } from 'firebase/firestore';

interface Appointment {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  type: 'In-person' | 'Virtual';
  uid: string;
}

export default function AppointmentManagerScreen() {
  const { t, user } = useAssessment();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const path = 'appointments';
    const q = query(
      collection(db, path), 
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appointmentList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Appointment[];
      setAppointments(appointmentList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [user]);

  const bookAppointment = async () => {
    if (!user) return;
    const path = 'appointments';
    try {
      await addDoc(collection(db, path), {
        uid: user.uid,
        doctor: 'Dr. New Specialist',
        specialty: 'General Practitioner',
        date: 'Nov 15, 2026',
        time: '11:00 AM',
        location: 'City Medical Plaza',
        type: 'In-person',
        status: 'pending',
        createdAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  if (loading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#f8f9fa]">
      {/* Atmospheric Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[150px] [animation-delay:2s] animate-pulse" />
      </div>

      <main className="flex-grow pt-32 pb-48 px-6 max-w-6xl mx-auto w-full space-y-20 relative z-10">
        <header className="text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-6 py-2 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-primary/20"
          >
            <Calendar className="w-4 h-4" />
            <span>Neural Clinical Network</span>
          </motion.div>
          <h2 className="text-6xl md:text-8xl font-black text-on-surface font-headline tracking-tighter leading-none">
            Appointment <span className="text-primary drop-shadow-[0_0_30px_rgba(37,99,235,0.2)]">Registry</span>
          </h2>
          <p className="text-secondary text-xl max-w-2xl mx-auto font-medium leading-relaxed tracking-tight">
            Synchronize your biological maintenance schedule with our specialist network.
          </p>
        </header>

        <div className="space-y-12">
          <div className="flex justify-between items-end border-b border-outline-variant/30 pb-8">
            <div>
              <h3 className="text-4xl font-black font-headline text-on-surface tracking-tighter">Upcoming Visits</h3>
              <p className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mt-2">Scheduled Consultations</p>
            </div>
            <button 
              onClick={bookAppointment}
              className="flex items-center gap-3 px-10 py-5 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-6 h-6" />
              <span>Initialize Booking</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-12">
            <AnimatePresence mode="popLayout">
              {appointments.length > 0 ? appointments.map((apt, i) => (
                <motion.div
                  key={apt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, ease: [0.23, 1, 0.32, 1] }}
                  className="relative flex flex-col md:flex-row gap-12 group"
                >
                  {/* Oversized Date - Recipe 9 */}
                  <div className="md:w-32 shrink-0 relative">
                    <span className="text-8xl md:text-9xl font-black text-primary/10 font-headline leading-none select-none group-hover:text-primary/20 transition-colors">
                      {apt.date.match(/\d+/)?.[0] || '00'}
                    </span>
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 flex flex-col">
                      <span className="text-xs font-black uppercase tracking-[0.3em] text-secondary">{apt.date.split(' ')[0]}</span>
                      <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">2026</span>
                    </div>
                  </div>

                  <div className="flex-grow glass-card p-10 rounded-[3.5rem] border-white/60 shadow-premium flex flex-col lg:flex-row items-center justify-between gap-10 hover:shadow-premium-hover transition-all bg-white/40 backdrop-blur-xl">
                    <div className="flex items-center gap-10">
                      <div className="w-28 h-28 rounded-[2.5rem] bg-white flex items-center justify-center overflow-hidden border-2 border-primary/10 shadow-inner group-hover:scale-105 transition-transform duration-500">
                        <img 
                          src={`https://picsum.photos/seed/${apt.doctor}/200/200`} 
                          alt={apt.doctor} 
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-4">
                          <h4 className="text-4xl font-black text-on-surface font-headline tracking-tight">{apt.doctor}</h4>
                          <span className={cn(
                            "px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border",
                            apt.type === 'Virtual' 
                              ? "bg-accent/10 text-accent border-accent/20" 
                              : "bg-primary/10 text-primary border-primary/20"
                          )}>
                            {apt.type}
                          </span>
                        </div>
                        <p className="text-primary font-black text-xl uppercase tracking-tighter">{apt.specialty}</p>
                        <div className="flex flex-wrap gap-8 pt-4">
                          <span className="flex items-center gap-3 text-secondary font-bold text-sm uppercase tracking-widest">
                            <Clock className="w-5 h-5 text-primary" />
                            {apt.time}
                          </span>
                          <span className="flex items-center gap-3 text-secondary font-bold text-sm uppercase tracking-widest">
                            {apt.type === 'Virtual' ? <Video className="w-5 h-5 text-accent" /> : <MapPin className="w-5 h-5 text-primary" />}
                            {apt.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 w-full lg:w-auto">
                      <button 
                        onClick={() => alert('Setting reminder...')}
                        className="flex-1 lg:flex-none h-18 px-10 bg-white/50 text-secondary rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-primary/10 hover:text-primary transition-all flex items-center justify-center gap-3 border border-outline-variant/30"
                      >
                        <Bell className="w-5 h-5" />
                        Remind
                      </button>
                      <button className="flex-1 lg:flex-none h-18 px-12 bg-primary text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3">
                        Details
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="text-center py-24 bg-white/50 backdrop-blur-md rounded-[4rem] border-2 border-dashed border-outline-variant/30">
                  <p className="text-secondary font-black text-2xl tracking-tight">No consultations scheduled.</p>
                  <p className="text-secondary/40 text-sm mt-2 uppercase tracking-[0.2em]">Initialize a new booking to begin.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Featured Banner - Immersive Style */}
        <section className="signature-gradient rounded-[4.5rem] p-16 text-white flex flex-col lg:flex-row items-center gap-16 relative overflow-hidden shadow-2xl">
          <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px]" />
          <div className="flex-grow space-y-8 relative z-10">
            <div className="space-y-4">
              <h3 className="text-5xl md:text-6xl font-black font-headline tracking-tighter leading-none">Need an immediate <br/>consultation?</h3>
              <p className="text-white/70 text-2xl font-medium max-w-xl tracking-tight">
                Our AI neural specialists are available 24/7 for real-time assessments.
              </p>
            </div>
            <button 
              onClick={() => navigate('/voice-assistant')}
              className="px-14 py-6 bg-white text-primary rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:scale-105 active:scale-95 transition-all"
            >
              Start Neural Link
            </button>
          </div>
          <div className="w-64 h-64 bg-white/10 rounded-[4rem] backdrop-blur-2xl flex items-center justify-center relative z-10 border border-white/20 shadow-2xl group">
            <Video className="w-32 h-32 text-white/40 group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 border-2 border-white/20 rounded-[4rem] animate-pulse" />
          </div>
        </section>
      </main>
    </div>
  );
}
