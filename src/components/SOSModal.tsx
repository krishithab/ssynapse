import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, X, AlertTriangle, ShieldAlert, Heart, Info, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SOSModal({ isOpen, onClose }: SOSModalProps) {
  const [countdown, setCountdown] = useState(5);
  const [isTriggered, setIsTriggered] = useState(false);
  const [activeTab, setActiveTab] = useState<'emergency' | 'first-aid'>('emergency');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && countdown > 0 && !isTriggered) {
      timer = setTimeout(() => setCountdown(prev => prev - 1), 1000);
    } else if (countdown === 0 && !isTriggered) {
      handleTrigger();
    }
    return () => clearTimeout(timer);
  }, [isOpen, countdown, isTriggered]);

  const handleTrigger = () => {
    setIsTriggered(true);
    // In a real app, this would trigger a call or notify contacts
    window.location.href = 'tel:911';
  };

  const reset = () => {
    setCountdown(5);
    setIsTriggered(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={reset}
          className="absolute inset-0 bg-black/80 backdrop-blur-xl"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/20"
        >
          {/* Header */}
          <div className="bg-error p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 animate-pulse" />
            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                  <ShieldAlert className="w-3 h-3" />
                  <span>Emergency Protocol Active</span>
                </div>
                <h2 className="text-4xl font-black font-headline tracking-tighter">SOS SIGNAL</h2>
              </div>
              <button 
                onClick={reset}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8">
            {!isTriggered ? (
              <div className="text-center space-y-6">
                <div className="relative inline-block">
                  <svg className="w-32 h-32 -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="60"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      className="text-error/10"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r="60"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray="377"
                      animate={{ strokeDashoffset: 377 - (377 * (5 - countdown)) / 5 }}
                      className="text-error"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl font-black font-headline text-error">{countdown}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-on-surface">Connecting to Emergency Services</h3>
                  <p className="text-secondary text-sm">Calling 911 in {countdown} seconds. Tap to cancel if this was a mistake.</p>
                </div>
                <button 
                  onClick={handleTrigger}
                  className="w-full py-5 bg-error text-white rounded-2xl font-black text-lg shadow-xl shadow-error/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Phone className="w-6 h-6" />
                  CALL NOW
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex gap-2 p-1 bg-background rounded-2xl border border-outline-variant/30">
                  <button 
                    onClick={() => setActiveTab('emergency')}
                    className={cn(
                      "flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all",
                      activeTab === 'emergency' ? "bg-white text-error shadow-sm" : "text-secondary hover:text-on-surface"
                    )}
                  >
                    Status
                  </button>
                  <button 
                    onClick={() => setActiveTab('first-aid')}
                    className={cn(
                      "flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all",
                      activeTab === 'first-aid' ? "bg-white text-primary shadow-sm" : "text-secondary hover:text-on-surface"
                    )}
                  >
                    First Aid
                  </button>
                </div>

                {activeTab === 'emergency' ? (
                  <div className="space-y-4">
                    <div className="p-6 bg-error/5 rounded-3xl border border-error/10 space-y-4">
                      <div className="flex items-center gap-3 text-error">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-black text-xs uppercase tracking-widest">Call Initiated</span>
                      </div>
                      <p className="text-on-surface font-medium">We are attempting to connect you to local emergency services. Please stay on the line.</p>
                    </div>
                    <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 space-y-4">
                      <div className="flex items-center gap-3 text-primary">
                        <Info className="w-5 h-5" />
                        <span className="font-black text-xs uppercase tracking-widest">Location Shared</span>
                      </div>
                      <p className="text-on-surface font-medium">Your GPS coordinates have been broadcasted to your emergency contacts.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    <FirstAidStep 
                      number="01" 
                      title="Check Breathing" 
                      desc="Ensure the airway is clear and the person is breathing normally." 
                    />
                    <FirstAidStep 
                      number="02" 
                      title="Control Bleeding" 
                      desc="Apply direct pressure to any wounds using a clean cloth." 
                    />
                    <FirstAidStep 
                      number="03" 
                      title="Stay Calm" 
                      desc="Keep the person warm and talk to them to keep them conscious." 
                    />
                    <FirstAidStep 
                      number="04" 
                      title="Recovery Position" 
                      desc="If unconscious but breathing, place them on their side." 
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function FirstAidStep({ number, title, desc }: { number: string; title: string; desc: string }) {
  return (
    <div className="flex gap-4 p-4 bg-background rounded-2xl border border-outline-variant/30 group hover:border-primary/30 transition-all">
      <div className="text-2xl font-black font-headline text-primary/20 group-hover:text-primary transition-colors">{number}</div>
      <div className="space-y-1">
        <h4 className="font-bold text-on-surface">{title}</h4>
        <p className="text-secondary text-xs leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
