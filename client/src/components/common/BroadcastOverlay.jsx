import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BroadcastOverlay() {
  const [activeAd, setActiveAd] = useState(null);

  useEffect(() => {
    // Listen for cross-tab local storage events
    const handleStorage = (e) => {
      if (e.key === 'botsquad_broadcast_ad') {
        const data = JSON.parse(e.newValue);
        if (data && data.timestamp) {
          setActiveAd(data);
          
          // Auto-hide the ad after 8 seconds
          setTimeout(() => {
            setActiveAd(null);
          }, 8000);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <AnimatePresence>
      {activeAd && (
        <motion.div
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className="fixed top-0 left-0 w-full z-[9999] pointer-events-none flex justify-center"
        >
          {/* Cinematic top gradient shadow */}
          <div className="bg-gradient-to-b from-[#030406] via-[#030406]/80 to-transparent w-full h-[400px] absolute top-0 left-0 -z-10" />
          
          <div className={`relative mt-8 px-32 py-16 rounded-[40px] border border-t-2 backdrop-blur-xl overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] ${
            activeAd.type === 'redbull' ? 'border-t-[#ff0033] border-white/10 bg-[#001133]/90' : 
            activeAd.type === 'monster' ? 'border-t-[#00ff00] border-white/10 bg-[#000000]/90' :
            activeAd.type === 'custom' ? 'border-t-[#00E5FF] border-white/10 bg-[#030406]/90' :
            'border-t-[#FF6B00] border-white/10 bg-[#030406]/90'
          }`}>
            <div className="flex flex-col items-center justify-center gap-6 relative z-10">
              <div className="flex flex-col items-center gap-2">
                {activeAd.customWeek && (
                  <span className="text-[#00E5FF] text-[13px] font-black tracking-[0.5em] uppercase border border-[#00E5FF]/30 px-6 py-1.5 rounded-full mb-1 bg-[#00E5FF]/10 backdrop-blur-md drop-shadow-[0_0_10px_rgba(0,229,255,0.5)]">
                    {activeAd.customWeek}
                  </span>
                )}
                <span className="text-white/50 text-[11px] font-bold tracking-[0.4em] uppercase">Official Live Broadcast Sponsor</span>
              </div>
              
              {/* Dynamic Sponsor Branding */}
              {activeAd.type === 'redbull' && (
                <div className="flex items-center gap-3">
                   <h1 className="text-7xl font-black text-white italic tracking-tighter">RED</h1>
                   <h1 className="text-7xl font-black text-[#ff0033] italic tracking-tighter drop-shadow-[0_0_20px_rgba(255,0,51,0.5)]">BULL</h1>
                </div>
              )}
              {activeAd.type === 'monster' && (
                <h1 className="text-7xl font-black text-[#00ff00] uppercase tracking-widest drop-shadow-[0_0_20px_rgba(0,255,0,0.5)]" style={{fontFamily: 'impact, sans-serif'}}>MONSTER</h1>
              )}
              {activeAd.type === 'botsquad' && (
                <h1 className="text-7xl font-black text-white uppercase tracking-widest">
                  BOT<span className="text-[#FF6B00] drop-shadow-[0_0_20px_rgba(255,107,0,0.5)]">SQUAD</span>
                </h1>
              )}
              {activeAd.type === 'custom' && (
                <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[#00E5FF] uppercase tracking-widest drop-shadow-[0_0_30px_rgba(0,229,255,0.4)]">
                  {activeAd.customName}
                </h1>
              )}
              
              <span className="text-white/80 text-xl font-medium mt-2 tracking-wide font-mono">
                {activeAd.message || 'FUELLING THE CHAMPIONS'}
              </span>
            </div>
            
            {/* Ambient internal glows */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[150%] blur-[100px] -z-10 ${
              activeAd.type === 'redbull' ? 'bg-[#ff0033]/20' : 
              activeAd.type === 'monster' ? 'bg-[#00ff00]/15' :
              activeAd.type === 'custom' ? 'bg-[#00E5FF]/20' :
              'bg-[#FF6B00]/20'
            }`} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
