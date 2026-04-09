import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAssessment } from '../App';
import { cn } from '../lib/utils';
import { 
  Heart, Activity, CheckCircle2, ArrowLeft, Loader2, 
  Zap, Coffee, Dumbbell, ChevronRight, ShieldCheck
} from 'lucide-react';
import { generateCarePlan } from '../services/geminiService';

interface CarePlanData {
  immediateActions: string[];
  lifestyleAdjustments: string[];
  recommendedExercises: string[];
}

export default function CarePlanScreen() {
  const { state, t } = useAssessment();
  const navigate = useNavigate();
  const [carePlan, setCarePlan] = useState<CarePlanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCarePlan = async () => {
      setIsLoading(true);
      const plan = await generateCarePlan({
        selectedBodyPart: state.selectedBodyPart,
        symptoms: state.symptoms,
        painLevel: state.painLevel,
        duration: state.duration,
        mobility: state.mobility,
        medicationAdherence: state.medicationAdherence
      });
      setCarePlan(plan);
      setIsLoading(false);
    };

    fetchCarePlan();
  }, [state]);

  return (
    <div className="bg-background min-h-screen pb-24">
      {/* Header */}
      <header className="signature-gradient pt-12 pb-20 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-white/5 rounded-full -mt-72" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto relative z-10 space-y-4"
        >
          <button 
            onClick={() => navigate(-1)}
            className="absolute left-0 top-0 p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
            <ShieldCheck className="w-3 h-3" />
            <span>Personalized Care Strategy</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-headline tracking-tight">Your <span className="text-primary-fixed-dim">Care Plan</span></h1>
          <p className="text-primary-fixed-dim text-base font-medium max-w-md mx-auto opacity-90">
            Tailored recommendations to help you recover and maintain your health.
          </p>
        </motion.div>
      </header>

      <main className="max-w-4xl mx-auto px-6 -mt-10 relative z-20 space-y-6">
        {isLoading ? (
          <div className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center gap-4 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <div className="space-y-2">
              <h3 className="text-xl font-bold font-headline">Generating Your Plan</h3>
              <p className="text-secondary text-sm">Gemini is crafting personalized recommendations based on your symptoms...</p>
            </div>
          </div>
        ) : carePlan ? (
          <div className="grid grid-cols-1 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <PlanSection 
                icon={<Zap className="w-5 h-5" />} 
                title="Immediate Actions" 
                items={carePlan.immediateActions}
                color="bg-primary/10 text-primary"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <PlanSection 
                icon={<Coffee className="w-5 h-5" />} 
                title="Lifestyle Adjustments" 
                items={carePlan.lifestyleAdjustments}
                color="bg-accent/10 text-accent"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <PlanSection 
                icon={<Dumbbell className="w-5 h-5" />} 
                title="Recommended Exercises" 
                items={carePlan.recommendedExercises}
                color="bg-success/10 text-success"
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="p-6 bg-surface-container-low rounded-2xl border border-outline-variant/30 text-center"
            >
              <p className="text-xs text-secondary font-medium">
                Note: These recommendations are AI-generated. Always consult with a healthcare professional before starting new exercises or making significant lifestyle changes.
              </p>
            </motion.div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl p-12 text-center">
            <p className="text-error font-bold">Failed to generate care plan. Please try again.</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 text-primary font-bold underline"
            >
              Retry
            </button>
          </div>
        )}
      </main>

      {/* Action Bar */}
      <div className="fixed bottom-0 w-full glass-nav py-6 px-6 border-t border-outline-variant/15 z-50">
        <div className="max-w-4xl mx-auto flex gap-4">
          <button 
            onClick={() => navigate('/home')}
            className="flex-1 h-12 rounded-xl bg-white border border-outline-variant/30 text-on-surface font-bold text-sm flex items-center justify-center gap-2 hover:bg-background transition-all"
          >
            Back Home
          </button>
          <button 
            onClick={() => navigate('/appointment-manager')}
            className="flex-[2] h-12 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity"
          >
            Book Specialist
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function PlanSection({ icon, title, items, color }: { icon: any; title: string; items: string[]; color: string }) {
  return (
    <div className="glass-card rounded-2xl p-6 border-white/60 shadow-lg space-y-4">
      <div className="flex items-center gap-3">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
          {icon}
        </div>
        <h3 className="text-lg font-bold font-headline tracking-tight">{title}</h3>
      </div>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-secondary text-sm leading-relaxed">
            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
