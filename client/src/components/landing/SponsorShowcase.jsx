import { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, TrendingUp, Zap, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WEEK_COLORS = [
  '#FF6B00', '#7B61FF', '#00D084', '#00f0ff',
  '#ff8c00', '#ff2d55', '#ffd700', '#76b900',
];

export default function SponsorShowcase() {
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [sponsors, setSponsors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredSponsor, setHoveredSponsor] = useState(null);

  useEffect(() => {
    async function loadSeasons() {
      try {
        const seasonsRes = await fetch('http://localhost:5000/api/seasons');
        const seasonsData = await seasonsRes.json();
        setSeasons(seasonsData);
        
        const activeSeason = seasonsData.find((s) => s.status === 'ongoing') || seasonsData[0];
        if (activeSeason) {
          setSelectedSeason(activeSeason);
        }
      } catch (err) {
        console.error('Failed to load seasons:', err);
      }
    }
    loadSeasons();
  }, []);

  useEffect(() => {
    if (!selectedSeason) return;

    async function loadSponsors() {
      setLoading(true);
      try {
        const weeksRes = await fetch(`http://localhost:5000/api/weeks?seasonId=${selectedSeason._id}`);
        const weeks = await weeksRes.json();

        const mapped = weeks
          .filter((w) => w.sponsorName && w.sponsorName.trim() !== '')
          .map((w) => ({
            name: w.sponsorName,
            week: w.weekNumber,
            amount: w.prizeAmount || 0,
            color: WEEK_COLORS[(w.weekNumber - 1) % WEEK_COLORS.length],
          }));
        setSponsors(mapped);
      } catch (err) {
        console.error('Failed to load sponsors:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSponsors();
  }, [selectedSeason]);

  const totalPrizePool = sponsors.reduce((s, x) => s + x.amount, 0);
  const sortedSponsors = [...sponsors].sort((a, b) => b.amount - a.amount);

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <section className="relative overflow-hidden bg-bg-primary" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="sponsors">
      {/* Massive Ambient Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-primary/5 rounded-[100%] blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-secondary/10 rounded-[100%] blur-[150px] pointer-events-none mix-blend-screen" />

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">

        {/* Prestige Header */}
        <div className="flex flex-col items-center justify-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-8 shadow-[0_0_25px_rgba(255,107,0,0.15)]"
          >
            <ShieldCheck size={16} className="drop-shadow-md" /> Official Partners
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl md:text-7xl font-black text-center text-white tracking-tighter uppercase drop-shadow-2xl"
          >
            Powered <span className="text-transparent bg-clip-text bg-linear-to-r from-primary via-white to-secondary">By</span>
          </motion.h2>
        </div>

        {/* Season Tabs Navigation */}
        {seasons.length > 0 && (
          <motion.div 
            className="flex justify-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="inline-flex items-center p-1.5 bg-bg-secondary/80 backdrop-blur-xl border border-glass-border rounded-xl overflow-x-auto max-w-full no-scrollbar shadow-inner">
              {seasons.map((season) => (
                <button
                  key={season._id}
                  onClick={() => setSelectedSeason(season)}
                  className={`px-8 py-3 rounded-lg font-heading text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all duration-300 flex items-center gap-3 ${
                    selectedSeason?._id === season._id
                      ? 'bg-white text-bg-primary shadow-[0_0_20px_rgba(255,255,255,0.4)]'
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  {season.name}
                  {season.status === 'ongoing' && (
                    <span className={`w-2 h-2 rounded-full ${selectedSeason?._id === season._id ? 'bg-bg-primary' : 'bg-success animate-pulse'}`} />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Kinetic Wall & Dynamic Data Panel Design */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : sponsors.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl py-32 text-center border-y border-glass-border w-full max-w-5xl mx-auto z-10 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-transparent via-bg-secondary/30 to-transparent">
            {/* Giant watermark */}
            <Target
              size={320}
              className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
              strokeWidth={0.5}
            />
            
            {/* Neon scanlines */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent" />

            <div className="relative z-10 flex flex-col items-center gap-4">
              <p className="text-[10px] font-mono text-primary uppercase tracking-[0.5em]">No Data Found</p>
              <h3 className="font-heading text-5xl md:text-7xl font-black text-white/10 uppercase tracking-tighter">
                No Sponsors
              </h3>
              <p className="text-sm font-mono text-text-muted uppercase tracking-[0.3em] max-w-md mt-2">
                No sponsors announced for {selectedSeason?.name} yet.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative w-[100vw] left-1/2 -translate-x-1/2 mt-16 min-h-[600px] overflow-hidden flex flex-col justify-center border-y border-glass-border">
            
            {/* Central Sticky Data Panel */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none w-full max-w-4xl px-6 transition-all duration-500 flex flex-col items-center">
              {hoveredSponsor ? (
                <motion.div 
                  key="hovered"
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className="inline-flex items-center gap-2 mb-4 px-6 py-2 rounded-full border bg-black/80 backdrop-blur-xl shadow-2xl" style={{ borderColor: hoveredSponsor.color }}>
                    <TrendingUp size={16} style={{ color: hoveredSponsor.color }} />
                    <span className="font-heading text-sm font-bold uppercase tracking-[0.2em]" style={{ color: hoveredSponsor.color }}>
                      Week 0{hoveredSponsor.week} Partner
                    </span>
                  </div>
                  <h3 className="font-heading font-black text-6xl md:text-8xl text-white uppercase tracking-tighter drop-shadow-2xl text-center mb-2">
                    {hoveredSponsor.name}
                  </h3>
                  <div className="font-heading font-black text-5xl md:text-7xl flex items-center gap-2 drop-shadow-[0_0_40px_rgba(255,255,255,0.3)] text-white">
                    <Zap size={32} style={{ color: hoveredSponsor.color }} /> ₹{hoveredSponsor.amount.toLocaleString()}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="total"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="inline-flex items-center gap-2 mb-4 bg-black/60 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-full shadow-2xl">
                    <Sparkles size={16} className="text-primary" />
                    <span className="font-heading text-sm font-bold uppercase tracking-[0.2em] text-primary">
                      {selectedSeason?.name} Prize Pool
                    </span>
                  </div>
                  <div className="flex items-start drop-shadow-[0_0_40px_rgba(255,107,0,0.3)]">
                    <span className="text-primary text-5xl md:text-7xl font-black font-heading mt-2 mr-2">₹</span>
                    <span className="font-heading text-[6rem] md:text-[10rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 tracking-tighter leading-none">
                      {totalPrizePool.toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Kinetic Marquee Rows */}
            <div className="relative z-10 flex flex-col gap-0 opacity-40 hover:opacity-100 transition-opacity duration-700 py-10" onMouseLeave={() => setHoveredSponsor(null)}>
              
              {/* Custom CSS for Outline Effect */}
              <style dangerouslySetInnerHTML={{__html: `
                .sponsor-outline { -webkit-text-stroke: 2px rgba(255,255,255,0.15); color: transparent; transition: all 0.4s ease; cursor: crosshair; }
                .sponsor-outline:hover { -webkit-text-stroke: 0px; color: var(--brand-color); text-shadow: 0 0 80px var(--brand-color); transform: scale(1.05); z-index: 50; }
              `}} />

              {/* Row 1 (Left) */}
              <div className="flex whitespace-nowrap overflow-hidden">
                <motion.div className="flex items-center gap-12 md:gap-24 w-max" animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 50, ease: "linear" }}>
                  {[...sortedSponsors, ...sortedSponsors].map((s, i) => (
                    <div key={`r1-${i}`} className="relative group shrink-0" onMouseEnter={() => setHoveredSponsor(s)}>
                      <h3 className="sponsor-outline font-heading font-black uppercase tracking-tighter text-[6rem] md:text-[12rem] leading-[0.8]" style={{ '--brand-color': s.color }}>
                        {s.name}
                      </h3>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Row 2 (Right) */}
              <div className="flex whitespace-nowrap overflow-hidden mt-[-1rem] md:mt-[-3rem]">
                <motion.div className="flex items-center gap-12 md:gap-24 w-max" animate={{ x: ["-50%", "0%"] }} transition={{ repeat: Infinity, duration: 65, ease: "linear" }}>
                  {[...[...sortedSponsors].reverse(), ...[...sortedSponsors].reverse()].map((s, i) => (
                    <div key={`r2-${i}`} className="relative group shrink-0" onMouseEnter={() => setHoveredSponsor(s)}>
                      <h3 className="sponsor-outline font-heading font-black uppercase tracking-tighter text-[6rem] md:text-[12rem] leading-[0.8]" style={{ '--brand-color': s.color }}>
                        {s.name}
                      </h3>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Row 3 (Left) */}
              <div className="flex whitespace-nowrap overflow-hidden mt-[-1rem] md:mt-[-3rem]">
                <motion.div className="flex items-center gap-12 md:gap-24 w-max" animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 45, ease: "linear" }}>
                  {[...sortedSponsors, ...sortedSponsors].map((s, i) => (
                    <div key={`r3-${i}`} className="relative group shrink-0" onMouseEnter={() => setHoveredSponsor(s)}>
                      <h3 className="sponsor-outline font-heading font-black uppercase tracking-tighter text-[6rem] md:text-[12rem] leading-[0.8]" style={{ '--brand-color': s.color }}>
                        {s.name}
                      </h3>
                    </div>
                  ))}
                </motion.div>
              </div>

            </div>

            {/* Vignette fade to hide hard edges of the wall */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,black_100%)] pointer-events-none z-20" />
          </div>
        )}
      </div>
    </section>
  );
}
