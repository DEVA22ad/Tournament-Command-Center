import { useEffect, useState } from 'react';
import { Target, Users, Trophy, ChevronRight, Shield, Gift, Crosshair, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HeroSection() {
  const [counts, setCounts] = useState({ seasonNum: 0, matches: 0, teams: 0, prize: 0 });
  const [totalPrize, setTotalPrize] = useState(0);
  const [latestMatches, setLatestMatches] = useState([]);
  const [seasonProgress, setSeasonProgress] = useState({ current: 0, total: 8, percent: 0 });
  const [weekPrize, setWeekPrize] = useState(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const seasonsRes = await fetch('http://localhost:5000/api/seasons');
        const seasons = await seasonsRes.json();
        const activeSeason = seasons.find((s) => s.status === 'ongoing') || seasons[0];

        const seasonNum = activeSeason
          ? parseInt(activeSeason.name.replace(/\D/g, ''), 10) || 1
          : 1;

        const weeksRes = await fetch(
          `http://localhost:5000/api/weeks?seasonId=${activeSeason?._id}`
        );
        const weeks = await weeksRes.json();

        const prize = weeks.reduce((sum, w) => sum + (w.prizeAmount || 0), 0);
        setTotalPrize(prize);

        let matchCount = 0;
        let latestMatchesFound = [];
        const activeWeek = weeks.find(week => week.status === 'ongoing') || [...weeks].reverse().find(week => week.status === 'completed') || weeks[0];
        
        const totalWeeks = activeSeason?.totalWeeks || weeks.length || 8;
        const currentWeekNum = activeWeek ? activeWeek.weekNumber : 0;
        setSeasonProgress({
          current: currentWeekNum,
          total: totalWeeks,
          percent: totalWeeks > 0 ? Math.min(100, (currentWeekNum / totalWeeks) * 100) : 0
        });
        
        setWeekPrize(activeWeek ? (activeWeek.prizeAmount || 0) : 0);
        
        await Promise.all(
          weeks.map(async (w) => {
            const mRes = await fetch(`http://localhost:5000/api/matches?weekId=${w._id}`);
            const ms = await mRes.json();
            matchCount += ms.length;
            
            // If this is the active week, grab the latest matches (up to 5, newest first)
            if (activeWeek && w._id === activeWeek._id && ms.length > 0) {
               latestMatchesFound = [...ms].reverse().slice(0, 5); 
            }
          })
        );
        
        if (latestMatchesFound.length > 0) setLatestMatches(latestMatchesFound);

        const teamsRes = await fetch('http://localhost:5000/api/teams');
        const teams = await teamsRes.json();
        const teamCount = teams.length;

        const targets = { seasonNum, matches: matchCount, teams: teamCount, prize };
        const duration = 2000, start = Date.now();
        const timer = setInterval(() => {
          const progress = Math.min((Date.now() - start) / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          setCounts({
            seasonNum: Math.floor(targets.seasonNum * ease),
            matches: Math.floor(targets.matches * ease),
            teams: Math.floor(targets.teams * ease),
            prize: Math.floor(targets.prize * ease),
          });
          if (progress >= 1) clearInterval(timer);
        }, 30);

        return () => clearInterval(timer);
      } catch (err) {
        console.error('Failed to load hero stats:', err);
      }
    }

    loadStats();
  }, []);

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-bg-primary lg:pt-24" id="hero">
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-secondary/10 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5 mix-blend-overlay pointer-events-none" />
      </div>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-16 xl:gap-24 min-h-screen pb-12">
        {/* EXACT SPACER FOR MOBILE CLEARANCE */}
        <div className="w-full h-[88px] lg:hidden shrink-0 block" aria-hidden="true"></div>
        
        {/* LEFT COLUMN: Content & Typography */}
        <motion.div 
          className="w-full lg:w-[55%] flex flex-col items-start text-left"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeUpVariant} className="flex items-center gap-3 mb-8">
            <span className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-heading text-xs md:text-sm font-bold uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,107,0,0.2)]">
              Season {counts.seasonNum}
            </span>
            <span className="text-text-muted text-sm font-semibold tracking-wider uppercase">Ongoing</span>
          </motion.div>

          <motion.h1 variants={fadeUpVariant} className="flex flex-col mb-6">
            <span className="font-heading text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black italic text-white uppercase tracking-tighter leading-[0.9]">
              BOTSQUAD
            </span>
            <span className="font-heading text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black italic text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary uppercase tracking-tighter leading-[0.9]">
              WAR
            </span>
          </motion.h1>

          <motion.p variants={fadeUpVariant} className="text-lg md:text-xl text-text-secondary max-w-2xl mb-10 leading-relaxed font-medium">
            The battleground where elite champions rise. Compete against the best, conquer the leaderboards, and etch your legacy in Tamil Nadu's premium BGMI tournament.
          </motion.p>

          <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row gap-5 mb-16 w-full sm:w-auto">
            <a href="#seasons" className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-heading text-sm font-bold uppercase tracking-widest bg-primary text-white shadow-[0_0_30px_rgba(255,107,0,0.3)] hover:shadow-[0_0_50px_rgba(255,107,0,0.5)] hover:-translate-y-1 transition-all duration-300 no-underline group">
              Explore Seasons
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="#leaderboard" className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-heading text-sm font-bold uppercase tracking-widest text-white border border-glass-border bg-glass-bg hover:bg-white/5 hover:-translate-y-1 transition-all duration-300 no-underline">
              <Target size={20} /> View Leaderboard
            </a>
          </motion.div>

          <motion.div variants={fadeUpVariant} className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full pt-10 border-t border-white/10 mt-4">
            <div className="flex flex-col gap-2">
              <div className="text-primary"><Zap size={24} /></div>
              <span className="font-heading text-3xl font-black text-white">{counts.matches}+</span>
              <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Matches</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-secondary"><Users size={24} /></div>
              <span className="font-heading text-3xl font-black text-white">{counts.teams}</span>
              <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Teams</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-success"><Trophy size={24} /></div>
              <span className="font-heading text-3xl font-black text-white">{counts.seasonNum}</span>
              <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Seasons</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-gold"><Gift size={24} /></div>
              <span className="font-heading text-3xl font-black text-white">{(counts.prize / 1000).toFixed(0)}K</span>
              <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Prize Pool</span>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Visuals & Championship Card */}
        <motion.div 
          className="w-full lg:w-[45%] relative mt-12 lg:mt-0"
          initial={{ opacity: 0, scale: 0.9, x: 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Main Hero Card */}
          <div className="relative z-20 glass-card p-1 rounded-[32px] overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-700 w-full max-w-lg mx-auto lg:ml-auto shadow-2xl">
            <div className="bg-bg-tertiary rounded-[28px] overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 flex gap-2 z-20">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">Live Server</span>
              </div>
              
              <div className="h-64 bg-linear-to-b from-bg-secondary to-bg-primary relative overflow-hidden flex items-center justify-center p-8">
                {/* Simulated game map or abstract graphic */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent"></div>
                <Crosshair size={120} strokeWidth={0.5} className="text-white/10 absolute animate-[spin_60s_linear_infinite]" />
                <img src="/hero-bg.png" alt="Tournament Graphic" className="w-full h-full object-cover mix-blend-overlay opacity-60 absolute inset-0" onError={(e) => e.target.style.display='none'} />
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1, duration: 0.8 }}
                  className="z-10 bg-black/60 backdrop-blur-md px-4 sm:px-6 py-4 rounded-2xl border border-white/10 shadow-2xl flex flex-col items-center gap-2 max-w-[300px] sm:max-w-[320px] w-full"
                >
                  {latestMatches && latestMatches.length > 0 ? (
                    <div className="w-full flex flex-col max-h-[160px] overflow-y-auto pr-1">
                      <div className="flex items-center justify-between w-full border-b border-white/10 pb-2 mb-2 sticky top-0 bg-black/90 backdrop-blur-xl z-20">
                        <span className="text-[10px] text-primary font-bold tracking-widest uppercase flex items-center gap-1.5">
                          <Zap size={10} /> Recent Matches
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 w-full pb-1">
                        {latestMatches.map(match => (
                          <div key={match._id} className="flex items-center justify-between gap-2 text-xs w-full bg-white/5 border border-white/5 rounded-lg p-2.5 hover:bg-white/10 transition-colors">
                            <span className="font-mono text-text-muted font-bold text-[10px] shrink-0 w-6">M{match.matchNumber}</span>
                            {match.matchType === 'placement' ? (
                               <span className="font-heading font-black text-white truncate flex-1 uppercase tracking-tight text-left pl-1">
                                 {match.placements?.[0]?.teamId?.name || 'Unknown'}
                               </span>
                            ) : (
                               <span className="font-heading font-black truncate flex-1 uppercase tracking-tight text-left pl-1" style={{color: match.winnerTeamId?.color || '#fff'}}>
                                 {match.winnerTeamId?.name || 'Unknown'}
                               </span>
                            )}
                            <span className="text-primary font-mono font-bold text-[10px] shrink-0 text-right whitespace-nowrap">
                              {match.matchType === 'placement' ? `+${match.placements?.[0]?.points || 0} pts` : `${match.winnerKills} Kills`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <Trophy size={48} className="text-primary drop-shadow-[0_0_15px_rgba(255,107,0,0.8)]" />
                      <span className="font-heading text-xl font-black text-white">CHAMPIONSHIP</span>
                      <span className="text-xs text-primary font-bold tracking-widest uppercase">Ongoing Battle</span>
                    </>
                  )}
                </motion.div>
              </div>

              <div className="p-8 bg-bg-secondary">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex flex-col">
                    <span className="text-text-muted text-xs uppercase tracking-wider font-semibold mb-1">Week {seasonProgress.current} Prize Pool</span>
                    <span className="font-heading text-2xl font-bold text-white">₹{weekPrize.toLocaleString()}</span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Gift size={24} />
                  </div>
                </div>
                
                <div className="w-full h-2 bg-bg-tertiary rounded-full overflow-hidden mb-4">
                  <motion.div 
                    className="h-full bg-linear-to-r from-primary to-secondary" 
                    initial={{ width: 0 }} 
                    animate={{ width: `${seasonProgress.percent}%` }} 
                    transition={{ duration: 1.5, delay: 0.8 }}
                  />
                </div>
                <div className="flex justify-between text-xs text-text-muted font-semibold uppercase tracking-wider">
                  <span>Season Progress</span>
                  <span className="text-white">Week {seasonProgress.current} / {seasonProgress.total}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative floating elements */}
          <motion.div 
            className="absolute -top-10 -left-10 z-30 glass-card p-4 rounded-2xl hidden md:flex items-center gap-4"
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Shield size={24} className="text-secondary" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white font-heading">Fair Play</span>
              <span className="text-xs text-text-muted">100% Transparent</span>
            </div>
          </motion.div>

          <motion.div 
            className="absolute -bottom-10 right-0 z-30 glass-card p-4 rounded-2xl hidden md:flex items-center gap-4"
            animate={{ y: [0, 15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            <Target size={24} className="text-primary" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white font-heading">High Octane</span>
              <span className="text-xs text-text-muted">Elite Lobbies</span>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
