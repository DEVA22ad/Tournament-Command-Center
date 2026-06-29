import { useState, useEffect } from 'react';
import { Clock, Crosshair, Trophy, Swords, Calendar, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';

export default function MatchTimeline() {
  const [matches, setMatches] = useState([]);
  const [weeks, setWeeks] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState('');

  useEffect(() => {
    api.getSeasons().then(data => {
      if (data.length > 0 && data[0].weeks) {
        const cw = data[0].weeks; // Show all weeks
        setWeeks(cw);
        if (cw.length > 0) {
          // Default to the first ongoing or completed week, otherwise the first week
          const activeWeek = cw.find(w => w.status === 'ongoing') || cw.find(w => w.status === 'completed') || cw[0];
          setSelectedWeek(activeWeek._id);
        }
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedWeek) api.getMatches(selectedWeek).then(setMatches).catch(() => setMatches([]));
  }, [selectedWeek]);

  const typeLabel = (t) => t === 'chicken_dinner' ? 'WWCD Only' : t === 'chicken_dinner_kills' ? 'WWCD + Kills' : 'Placement';

  return (
    <section className="relative bg-bg-primary overflow-hidden" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="timeline">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">
        
        {/* Header section */}
        <div className="flex flex-col items-center justify-center mb-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-6 shadow-[0_0_15px_rgba(255,107,0,0.15)]"
          >
            <Clock size={16} /> Match History
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl md:text-7xl font-black text-center text-white tracking-tighter uppercase drop-shadow-lg"
          >
            Tournament <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">Journey</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-center text-text-secondary mt-6 max-w-2xl text-base tracking-wide"
          >
            Follow the match-by-match progression. Witness the turning points, clutches, and epic victories of each week.
          </motion.p>
        </div>

        {/* Segmented Controls (Week Selector) */}
        {weeks.length > 0 && (
          <div className="flex justify-center my-12 relative z-30">
            <div className="inline-flex flex-wrap justify-center gap-2 p-2 bg-glass-border/30 backdrop-blur-xl rounded-2xl border border-glass-border shadow-inner">
              {weeks.map(w => (
                <button 
                  key={w._id} 
                  onClick={() => setSelectedWeek(w._id)}
                  className={`px-4 md:px-8 py-2 md:py-3 rounded-xl font-heading text-[10px] md:text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-300 ${
                    selectedWeek === w._id 
                      ? 'bg-white text-bg-primary shadow-[0_4px_20px_rgba(255,255,255,0.2)] scale-[1.05]' 
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  Week {w.weekNumber}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* The Central Spine Journey */}
        <div className="relative max-w-6xl mx-auto mt-16 group/list">
          {/* Central Line */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-linear-to-b from-primary via-secondary to-transparent opacity-30" />

          {matches.map((match) => {
            const teamColor = match.winnerTeamId?.color || '#FF6B00';
            
            return (
              <motion.div 
                key={match._id} 
                className="relative flex flex-col items-center gap-6 md:gap-8 w-full mb-16 md:mb-24 group transition-all duration-700 hover:!opacity-100 group-hover/list:opacity-30 hover:translate-x-4" 
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Central Node Container */}
                <div className="relative flex justify-center w-16 md:w-24 shrink-0 mx-auto z-20">
                  {/* Central Progression Node */}
                  <div className="relative w-12 h-12 rounded-full bg-bg-primary border-[3px] md:border-4 border-primary flex items-center justify-center shadow-[0_0_20px_rgba(255,107,0,0.4)] z-20">
                    <span className="font-heading font-black text-white text-base">{match.matchNumber}</span>
                  </div>
                </div>

                {/* Match Card */}
                <div className="relative w-[calc(100%-2rem)] md:w-full max-w-2xl mx-auto z-10">
                    {match.matchType !== 'placement' && (
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-0 pointer-events-none transition-opacity duration-700 group-hover:opacity-15 blur-[80px] rounded-[100%]" style={{ backgroundColor: teamColor }} />
                    )}

                    <div className="py-5 border-b border-glass-border flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Swords size={18} className="text-primary" />
                        <span className="font-heading text-base font-bold text-white uppercase tracking-wider">
                          Match {match.matchNumber}
                        </span>
                      </div>
                      <span className="px-3 py-1.5 rounded-full text-[10px] bg-black/50 text-text-muted font-mono font-bold uppercase tracking-[0.2em] border border-white/5">
                        {typeLabel(match.matchType)}
                      </span>
                    </div>

                    <div className="py-6 md:py-8">
                      {match.matchType === 'placement' ? (
                        <div className="space-y-3">
                          {match.placements?.slice(0, 3).map((p, idx) => {
                            const isFirst = idx === 0;
                            const isSecond = idx === 1;
                            const isThird = idx === 2;
                            const posColor = isFirst ? '#fbbf24' : isSecond ? '#d4d4d8' : isThird ? '#b45309' : '#6E768A';
                            
                            return (
                              <div key={idx} className="group relative overflow-hidden flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.015] transition-colors border border-transparent hover:border-white/5">
                                {/* Cinematic left glow */}
                                <div 
                                  className="absolute left-0 top-0 bottom-0 w-[3px] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500" 
                                  style={{ backgroundColor: p.teamId?.color || posColor, boxShadow: `0 0 15px ${p.teamId?.color || posColor}80` }} 
                                />
                                {/* Ambient background sweep */}
                                <div 
                                  className="absolute top-0 right-0 w-[60%] h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" 
                                  style={{ background: `linear-gradient(to left, ${p.teamId?.color || posColor}15, transparent)` }} 
                                />

                                <div className="flex items-center gap-4 relative z-10">
                                  <span className="font-heading text-lg w-6 text-center font-black drop-shadow-md" style={{ color: posColor }}>
                                    {p.position}
                                  </span>
                                  <span className="w-1.5 h-6 sm:h-8 rounded-full shadow-sm shrink-0" style={{ background: p.teamId?.color || '#fff' }} />
                                  <span className="font-bold text-sm sm:text-base text-white uppercase tracking-tight truncate max-w-[100px] sm:max-w-[200px] md:max-w-[300px]">{p.teamId?.name || 'Unknown'}</span>
                                </div>
                                <span className="text-white font-heading text-lg sm:text-xl font-black bg-white/[0.05] px-3 sm:px-4 py-1.5 rounded-lg shadow-inner shrink-0 relative z-10">+{p.points}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-6 md:gap-8 relative">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center shrink-0 border-[3px] shadow-lg bg-bg-primary overflow-hidden" style={{ borderColor: teamColor }}>
                            {match.winnerTeamId?.logo ? (
                               <img src={`http://localhost:5000${match.winnerTeamId.logo}`} className="w-full h-full object-cover" alt="logo" />
                            ) : (
                               <Trophy size={36} style={{ color: teamColor }} className="drop-shadow-md scale-75 sm:scale-100" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 w-full flex flex-col justify-center sm:pt-2">
                            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1 sm:mb-2 md:mb-3">
                               <Zap size={14} className="text-primary" />
                               <span className="text-xs md:text-sm text-text-muted uppercase tracking-[0.2em] font-mono">Winner</span>
                            </div>
                            <div className="font-heading font-black text-2xl sm:text-3xl md:text-5xl truncate uppercase tracking-tighter drop-shadow-sm text-white px-2 sm:px-0">
                                {match.winnerTeamId?.name || 'Unknown'}
                            </div>
                          </div>
                          {match.winnerKills > 0 && (
                            <div className="flex flex-col items-center sm:items-end shrink-0 pt-4 sm:pt-0 pl-0 sm:pl-6 md:pl-8 border-t sm:border-t-0 sm:border-l border-glass-border w-full sm:w-auto mt-2 sm:mt-0 sm:h-full sm:min-h-[80px] sm:justify-center">
                              <span className="text-[10px] md:text-xs text-text-muted uppercase tracking-[0.2em] font-mono mb-1 md:mb-2">Kills</span>
                              <span className="text-primary font-black font-heading text-3xl sm:text-4xl md:text-5xl flex items-center gap-2 drop-shadow-md">
                                <Crosshair size={24} className="text-primary/70 sm:w-6 sm:h-6 md:w-8 md:h-8" /> {match.winnerKills}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                </div>
              </motion.div>
            );
          })}

          {matches.length === 0 && (
            <div className="relative flex flex-col items-center justify-center py-12 md:py-20 px-4 md:px-0">
               <div className="relative w-12 h-12 rounded-full bg-bg-primary border-[2px] border-glass-border flex items-center justify-center z-20 mb-6 md:mb-8">
                  <span className="font-heading font-black text-text-muted text-base">?</span>
                </div>
              <div className="relative overflow-hidden rounded-3xl py-24 text-center border-y border-glass-border w-full max-w-4xl mx-auto z-10 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-transparent via-bg-secondary/30 to-transparent">
                {/* Giant watermark */}
                <Calendar
                  size={320}
                  className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                  strokeWidth={0.5}
                />
                
                {/* Neon scanlines */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent" />

                <div className="relative z-10 flex flex-col items-center gap-4">
                  <p className="text-[10px] font-mono text-primary uppercase tracking-[0.5em]">No Data Found</p>
                  <h4 className="font-heading text-5xl md:text-7xl font-black text-white/10 uppercase tracking-tighter">
                    No Matches
                  </h4>
                  <p className="text-sm font-mono text-text-muted uppercase tracking-[0.3em] max-w-sm mt-2">
                    Combat data will be synchronized here once official matches conclude.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
