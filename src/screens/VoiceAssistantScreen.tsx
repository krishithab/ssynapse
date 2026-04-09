import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, PhoneOff, MessageSquare, Volume2, VolumeX, Sparkles, UserCircle, History } from 'lucide-react';
import { useAssessment } from '../App';
import { connectToLiveAPI } from '../services/geminiService';
import { useAudioStream } from '../hooks/useAudioStream';
import { cn } from '../lib/utils';

export default function VoiceAssistantScreen() {
  const { t, state } = useAssessment();
  const navigate = useNavigate();
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const sessionRef = useRef<any>(null);
  const { startRecording, stopRecording, playPCM, stopPlayback, isRecording } = useAudioStream();
  const historyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  const handleMessage = useCallback(async (message: any) => {
    // Handle audio output
    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
    if (base64Audio) {
      playPCM(base64Audio, 16000);
    }

    // Handle transcription
    const modelText = message.serverContent?.modelTurn?.parts?.[0]?.text;
    if (modelText) {
      setIsAiThinking(false);
      setAiResponse(prev => prev + modelText);
      // We'll append to history when the turn is complete or after a timeout
    }

    const inputTranscription = message.serverContent?.userTurn?.parts?.[0]?.text;
    if (inputTranscription) {
      setTranscription(inputTranscription);
      setIsAiThinking(true);
      setHistory(prev => [...prev, { role: 'user', text: inputTranscription }]);
    }

    // When model turn is complete (simplified logic)
    if (message.serverContent?.modelTurn?.parts?.[0]?.text && !base64Audio) {
      setHistory(prev => [...prev, { role: 'ai', text: aiResponse + modelText }]);
      setAiResponse('');
    }

    // Handle interruption
    if (message.serverContent?.interrupted) {
      stopPlayback();
      setAiResponse('');
      setIsAiThinking(false);
    }
  }, [playPCM, stopPlayback, aiResponse]);

  const startSession = useCallback(async () => {
    try {
      const sessionPromise = connectToLiveAPI({
        onopen: () => {
          setIsConnected(true);
          startRecording((base64Data) => {
            if (!isMuted) {
              sessionPromise.then(session => {
                session.sendRealtimeInput({
                  audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                });
              });
            }
          });
        },
        onmessage: handleMessage,
        onerror: (err) => console.error('Live API Error:', err),
        onclose: () => {
          setIsConnected(false);
          stopRecording();
        }
      }, state.speakingRate);
      sessionRef.current = sessionPromise;
    } catch (err) {
      console.error('Failed to connect to Live API:', err);
    }
  }, [handleMessage, startRecording, stopRecording, isMuted, state.speakingRate]);

  useEffect(() => {
    startSession();
    return () => {
      if (sessionRef.current) {
        sessionRef.current.then((session: any) => session.close());
      }
      stopRecording();
    };
  }, [startSession, stopRecording]);

  const toggleMute = () => setIsMuted(!isMuted);

  const endCall = () => {
    if (sessionRef.current) {
      sessionRef.current.then((session: any) => session.close());
    }
    navigate('/home');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden bg-[#050505]">
      {/* Atmospheric Background - Cinematic Style */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[60%] h-[60%] bg-primary/20 rounded-full blur-[120px] animate-pulse opacity-50" />
        <div className="absolute bottom-[10%] right-[10%] w-[70%] h-[70%] bg-accent/10 rounded-full blur-[150px] [animation-delay:2s] animate-pulse opacity-30" />
        
        {/* Animated Particles or Grid */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle, var(--color-primary) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>
      
      {/* History Sidebar/Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full md:w-[450px] bg-black/80 backdrop-blur-3xl z-50 shadow-2xl border-l border-white/10 flex flex-col"
          >
            <div className="p-10 border-b border-white/10 flex justify-between items-center">
              <div>
                <h3 className="text-3xl font-extrabold font-headline text-white tracking-tight">Consultation</h3>
                <p className="text-white/40 text-sm font-bold uppercase tracking-widest mt-1">Neural History</p>
              </div>
              <button 
                onClick={() => setShowHistory(false)} 
                className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all group"
              >
                <PhoneOff className="w-6 h-6 text-white rotate-45 group-hover:scale-110 transition-transform" />
              </button>
            </div>
            <div className="flex-grow overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {history.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={cn(
                    "flex flex-col gap-3",
                    msg.role === 'user' ? "items-end" : "items-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[90%] p-6 rounded-[2rem] text-lg font-medium shadow-2xl",
                    msg.role === 'user' 
                      ? "bg-primary text-white rounded-tr-none" 
                      : "bg-white/10 text-white backdrop-blur-md border border-white/10 rounded-tl-none"
                  )}>
                    {msg.text}
                  </div>
                  <div className="flex items-center gap-2 px-2">
                    <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
                      {msg.role === 'user' ? 'Patient' : 'Synapse AI'}
                    </span>
                    <div className={cn("w-1 h-1 rounded-full", msg.role === 'user' ? "bg-primary" : "bg-accent")} />
                  </div>
                </motion.div>
              ))}
              <div ref={historyEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-5xl flex flex-col items-center gap-16 relative z-10">
        <div className="text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-8 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full text-primary font-black text-xs uppercase tracking-[0.3em] shadow-2xl"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Neural Link Active</span>
          </motion.div>
          <h1 className="text-6xl md:text-9xl font-black font-headline tracking-tighter text-white leading-none">
            Synapse <span className="text-primary drop-shadow-[0_0_30px_rgba(37,99,235,0.4)]">Live</span>
          </h1>
          <p className="text-white/50 text-2xl font-medium tracking-tight">
            {isConnected ? "Neural connection stable. I'm listening." : "Establishing neural handshake..."}
          </p>
        </div>

        {/* Visualizer / Avatar - Cinematic Hardware Style */}
        <div className="relative flex items-center justify-center">
          {/* Outer Glows */}
          <motion.div
            animate={{
              scale: isRecording && !isMuted ? [1, 1.5, 1] : 1,
              opacity: isRecording && !isMuted ? [0.3, 0.5, 0.3] : 0.1,
            }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="absolute w-[500px] h-[500px] bg-primary rounded-full blur-[120px]"
          />
          
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="absolute inset-[-40px] border border-white/5 rounded-full"
          />

          <motion.div
            animate={{
              scale: isRecording && !isMuted ? [1, 1.1, 1] : 1,
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="relative w-80 h-80 bg-black/40 backdrop-blur-3xl rounded-full flex items-center justify-center border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Pulsing Rings */}
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.05, 0.2] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute inset-4 border border-primary/30 rounded-full"
            />
            
            {/* Waveform Visualizer */}
            <div className="flex gap-3 items-center h-40">
              {[...Array(16)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: isRecording && !isMuted ? [20, 120, 20] : 12,
                    opacity: isRecording && !isMuted ? [0.4, 1, 0.4] : 0.2,
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.5,
                    delay: i * 0.04,
                  }}
                  className="w-3 bg-gradient-to-t from-primary to-accent rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                />
              ))}
            </div>

            {isMuted && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-error/20 rounded-full flex items-center justify-center backdrop-blur-md"
              >
                <MicOff className="w-24 h-24 text-white drop-shadow-lg" />
              </motion.div>
            )}
          </motion.div>
          
          {/* Status Badge */}
          {isConnected && !isMuted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-20 flex items-center gap-4 bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10"
            >
              <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }} 
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} 
                    className="w-2 h-2 bg-primary rounded-full" 
                  />
                ))}
              </div>
              <span className="text-white font-black text-xs uppercase tracking-[0.2em]">Live Analysis</span>
            </motion.div>
          )}
        </div>

        {/* Transcription Area - Immersive Chat Style */}
        <div className="w-full max-w-3xl bg-white/5 backdrop-blur-2xl rounded-[3.5rem] p-12 border border-white/10 shadow-2xl min-h-[240px] flex flex-col justify-center gap-10 relative group">
          <div className="absolute top-6 left-12 flex items-center gap-2 opacity-30 group-hover:opacity-60 transition-opacity">
            <div className="w-1.5 h-1.5 bg-primary rounded-full" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Neural Stream</span>
          </div>

          <AnimatePresence mode="wait">
            {transcription && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                  <UserCircle className="w-7 h-7 text-primary" />
                </div>
                <p className="text-2xl font-medium text-white/70 leading-relaxed italic">
                  "{transcription}"
                </p>
              </motion.div>
            )}
            
            {(aiResponse || isAiThinking) ? (
              <motion.div
                key="response"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-start gap-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center shrink-0 border border-accent/30">
                  <Sparkles className="w-7 h-7 text-accent" />
                </div>
                <div className="space-y-4 w-full">
                  {isAiThinking && !aiResponse && (
                    <div className="flex gap-2 pt-4">
                      {[0, 1, 2].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} 
                          className="w-3 h-3 bg-accent rounded-full" 
                        />
                      ))}
                    </div>
                  )}
                  <p className="text-4xl font-black leading-[1.1] text-white tracking-tight">
                    {aiResponse}
                  </p>
                </div>
              </motion.div>
            ) : !transcription && (
              <motion.p
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-white/20 font-bold text-3xl text-center tracking-tight"
              >
                Neural link established. <br/>
                <span className="text-lg font-medium tracking-normal opacity-50">Speak naturally to begin your consultation.</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Controls - Premium Hardware Style */}
        <div className="flex items-center gap-16">
          <button
            onClick={toggleMute}
            className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl border-2",
              isMuted 
                ? "bg-error border-error/50 text-white" 
                : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:scale-110"
            )}
          >
            {isMuted ? <VolumeX className="w-10 h-10" /> : <Volume2 className="w-10 h-10" />}
          </button>

          <button
            onClick={endCall}
            className="w-32 h-32 bg-error rounded-full flex items-center justify-center text-white shadow-[0_0_50px_rgba(239,68,68,0.4)] hover:scale-110 active:scale-90 transition-all border-4 border-white/10"
          >
            <PhoneOff className="w-14 h-14" />
          </button>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl border-2",
              showHistory 
                ? "bg-primary border-primary/50 text-white" 
                : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:scale-110"
            )}
          >
            <History className="w-10 h-10" />
          </button>
        </div>
      </div>
    </div>
  );
}
