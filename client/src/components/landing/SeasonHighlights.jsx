import { useState, useEffect } from 'react';
import { ChevronDown, Trophy, Gift, CalendarDays, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';

export default function SeasonHighlights() {
  const [seasons, setSeasons] = useState([]);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { api.getSeasons().then(setSeasons).catch(() => {}); }, []);

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariant = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section className="relative bg-bg-primary overflow-hidden" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="seasons">
      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-glass-border opacity-50" />
      <div className="absolute top-0 right-[10%] w-[600px] h-[600px] bg-secondary/5 rounded-[100%] blur-[150px] pointer-events-none" />

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col items-center justify-center mb-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-secondary/20 bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-widest mb-6 shadow-[0_0_15px_rgba(123,97,255,0.15)]"
          >
            <CalendarDays size={16} /> Season Directory
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-5xl md:text-7xl font-black text-center text-white tracking-tighter uppercase drop-shadow-2xl"
          >
            Tournament <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-primary">Seasons</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-center text-text-secondary mt-6 max-w-2xl text-base tracking-wide"
          >
            Explore our tournament history—each season packed with intense competition, exclusive trophies, and premium sponsors.
          </motion.p>
        </div>

        <motion.div 
          className="flex flex-col gap-0 w-full mx-auto group/list"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {seasons.map((season) => {
            const seasonColor = season.status === 'ongoing' ? '#00D084' : season.status === 'completed' ? '#7B61FF' : '#FF6B00';

            return (
            <motion.div 
              variants={itemVariant}
              key={season._id} 
              className={`relative group overflow-hidden transition-all duration-700 hover:!opacity-100 group-hover/list:opacity-30 border-b ${expanded === season._id ? 'border-primary/50' : 'border-glass-border hover:border-white/20'}`}
            >
              {/* Massive background glow based on Season Status */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 blur-[80px] pointer-events-none"
                style={{ backgroundColor: seasonColor }}
              />

              <div 
                className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-8 cursor-pointer transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4" 
                onClick={() => setExpanded(expanded === season._id ? null : season._id)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${season.status === 'ongoing' ? 'bg-success/10 text-success border-success/20' : season.status === 'completed' ? 'bg-bg-tertiary text-text-secondary border-glass-border' : 'bg-primary/10 text-primary border-primary/20'}`}>
                      {season.status}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-text-muted font-bold tracking-widest uppercase">
                      <Trophy size={14} className="text-secondary" /> {season.weeks?.length || 0}/{season.totalWeeks} Weeks
                    </span>
                  </div>
                  <h3 className="font-heading text-3xl font-black text-white tracking-tight uppercase mb-2">{season.name}</h3>
                  <p className="text-text-secondary text-sm md:text-base">{season.description}</p>
                </div>
                <div className={`p-3 rounded-full transition-all duration-300 ${expanded === season._id ? 'bg-primary text-white rotate-180 shadow-[0_0_15px_rgba(255,107,0,0.5)]' : 'bg-bg-tertiary border border-glass-border text-text-muted hover:text-white'}`}>
                  <ChevronDown size={24} />
                </div>
              </div>

              {/* Expandable Content */}
              <AnimatePresence>
                {expanded === season._id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="py-8 pt-0">
                      <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-6 mt-6">Weekly Schedule</h4>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {season.weeks?.length > 0 ? season.weeks.map((week) => (
                          <div key={week._id} className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 bg-bg-secondary/50 rounded-2xl border border-glass-border hover:border-primary/30 transition-colors group">
                            <div className="w-14 h-14 flex items-center justify-center bg-bg-primary rounded-xl font-heading text-lg font-black text-white shrink-0 border border-glass-border shadow-inner group-hover:border-primary/50 transition-colors">
                              W{week.weekNumber}
                            </div>
                            
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h4 className="font-heading text-lg font-bold text-white flex items-center gap-2 mb-1.5 uppercase tracking-wide truncate">
                                {week.trophyName}
                              </h4>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary font-medium tracking-wide">
                                <span className="flex items-center gap-1.5"><Gift size={14} className="text-secondary" /> {week.sponsorName}</span>
                                {week.prizeAmount > 0 && <span className="text-primary font-bold">₹{week.prizeAmount.toLocaleString()}</span>}
                              </div>
                            </div>
                            
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span className={`inline-flex items-center px-2 py-1 rounded text-[9px] font-bold uppercase tracking-[0.2em] border ${week.status === 'ongoing' ? 'bg-success/10 text-success border-success/20' : week.status === 'completed' ? 'bg-bg-tertiary text-text-muted border-glass-border' : 'bg-primary/10 text-primary border-primary/20'}`}>
                                {week.status}
                              </span>
                              {week.winnerTeamId && (
                                <div className="flex items-center gap-2 bg-bg-primary px-3 py-1.5 rounded-lg border border-glass-border shadow-inner">
                                  <Trophy size={12} className="text-primary" />
                                  <span className="font-bold text-[11px] font-mono uppercase tracking-widest" style={{ color: week.winnerTeamId.color }}>{week.winnerTeamId.tag}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )) : (
                          <div className="col-span-2 relative overflow-hidden rounded-2xl py-24 text-center border-y border-glass-border w-full flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-transparent via-bg-secondary/30 to-transparent">
                            {/* Giant watermark */}
                            <Trophy
                              size={200}
                              className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                              strokeWidth={0.5}
                            />
                            
                            {/* Neon scanlines */}
                            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent" />

                            <div className="relative z-10 flex flex-col items-center gap-3">
                              <h4 className="font-heading text-4xl font-black text-white/10 uppercase tracking-tighter">
                                No Highlights
                              </h4>
                              <p className="text-sm font-mono text-text-muted uppercase tracking-[0.2em] max-w-sm mt-1">
                                No weeks scheduled for this season yet.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            );
          })}
          
          {seasons.length === 0 && (
            <div className="relative overflow-hidden rounded-[24px] py-32 text-center border-y border-glass-border w-full flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-transparent via-bg-secondary/30 to-transparent">
              {/* Giant watermark */}
              <Calendar
                size={280}
                className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                strokeWidth={0.5}
              />
              
              {/* Neon scanlines */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent" />

              <div className="relative z-10 flex flex-col items-center gap-4">
                <p className="text-[10px] font-mono text-primary uppercase tracking-[0.5em] animate-pulse">Initializing Data</p>
                <h3 className="font-heading text-5xl md:text-6xl font-black text-white/10 uppercase tracking-tighter">
                  Loading Seasons
                </h3>
                <p className="text-sm font-mono text-text-muted uppercase tracking-[0.3em] max-w-md mt-2">
                  Retrieving tournament highlight data from the mainframe...
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
