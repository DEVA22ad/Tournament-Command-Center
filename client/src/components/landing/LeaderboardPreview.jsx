import { useState, useEffect } from 'react';
import { TrendingUp, Crosshair, Trophy, Award, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';

export default function LeaderboardPreview() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [weekInfo, setWeekInfo] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState('');

  useEffect(() => {
    api.getSeasons().then(data => {
      if (data.length > 0 && data[0].weeks) {
        const cw = data[0].weeks; // Show all weeks
        setWeeks(cw);
        if (cw.length > 0) {
          // Default to ongoing or latest completed week
          const activeWeek = cw.find(w => w.status === 'ongoing') || [...cw].reverse().find(w => w.status === 'completed') || cw[0];
          setSelectedWeek(activeWeek._id);
        }
      }
    }).catch(() => { });
  }, []);

  useEffect(() => {
    if (selectedWeek) {
      api.getLeaderboard(selectedWeek).then(setLeaderboard).catch(() => setLeaderboard([]));
      setWeekInfo(weeks.find(w => w._id === selectedWeek));
    }
  }, [selectedWeek, weeks]);

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3, 10); // Show only top 10 on landing page

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariant = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
  };

  return (
    <section className="relative overflow-hidden bg-bg-primary" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="leaderboard">
      {/* Background accents */}
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-secondary/10 rounded-[100%] blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-[100%] blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5 mix-blend-overlay pointer-events-none" />

      <div className="w-full max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">

        {/* Header & Controls Container */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
          <div className="flex flex-col items-start w-full md:w-auto shrink-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-secondary/20 bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-widest mb-6 font-mono"
            >
              <TrendingUp size={16} /> Global Standings
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="font-heading text-4xl sm:text-5xl md:text-7xl font-black text-white tracking-tighter uppercase"
            >
              Official <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">Rankings</span>
            </motion.h2>
          </div>

          {/* Segmented Controls (Week Selector) */}
          {weeks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-20 w-full md:w-auto overflow-x-auto pb-4 md:pb-0 scrollbar-hide"
            >
              <div className="inline-flex flex-nowrap gap-2 p-1.5 bg-bg-secondary/80 backdrop-blur-xl rounded-xl border border-glass-border shadow-inner">
                {weeks.map(w => (
                  <button
                    key={w._id}
                    onClick={() => setSelectedWeek(w._id)}
                    className={`shrink-0 px-6 sm:px-8 py-3 rounded-lg font-heading text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-300 whitespace-nowrap ${selectedWeek === w._id
                      ? 'bg-white text-bg-primary shadow-[0_4px_20px_rgba(255,255,255,0.2)]'
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                      }`}
                  >
                    Week {w.weekNumber}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {leaderboard.length > 0 ? (
          <div className="flex flex-col xl:flex-row gap-12 xl:gap-20">

            {/* LEFT COLUMN: Top 3 Featured Teams */}
            <motion.div
              className="w-full xl:w-[45%] flex flex-col gap-6"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedWeek}
                  className="flex flex-col gap-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Rank 1 Highlight */}
                  {top3[0] && (
                    <div className="relative overflow-hidden group border-b border-glass-border pb-8">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[80px] rounded-full group-hover:bg-primary/30 transition-colors duration-500 pointer-events-none" />
                      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
                        <div className="flex items-center gap-6">
                          <span className="font-heading font-black text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/20 text-[80px] leading-none drop-shadow-lg">
                            1
                          </span>
                          <div className="flex flex-col">
                            <span className="text-xs text-primary font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                              <Award size={14} /> Grand Champion
                            </span>
                            <span className="font-heading text-3xl xl:text-4xl font-black text-white uppercase tracking-tighter drop-shadow-md">
                              {top3[0].team.name}
                            </span>
                            <span className="text-sm text-text-muted font-mono uppercase tracking-widest mt-2 bg-white/5 w-fit px-3 py-1 rounded">[{top3[0].team.tag}]</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-start sm:items-end w-full sm:w-auto bg-black/30 p-4 rounded-xl border border-white/5">
                          <span className="text-xs text-text-muted uppercase tracking-widest font-semibold mb-1">Total Points</span>
                          <span className="font-heading text-5xl font-black text-white text-shadow-sm">{top3[0].points}</span>
                          <div className="flex gap-4 mt-3">
                            <span className="text-success text-xs font-bold flex items-center gap-1 font-mono"><Trophy size={12} /> {top3[0].wins} WWCD</span>
                            <span className="text-primary text-xs font-bold flex items-center gap-1 font-mono"><Crosshair size={12} /> {top3[0].kills} KILLS</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rank 2 & 3 side by side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                    {top3[1] && (
                      <div className="relative overflow-hidden group border-b md:border-b-0 md:border-r border-glass-border pb-6 md:pb-0 md:pr-6">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-[50px] rounded-full pointer-events-none" />
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-4">
                            <span className="font-heading font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/10 text-6xl leading-none drop-shadow-md">
                              2
                            </span>
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] text-text-muted uppercase tracking-widest font-semibold">Points</span>
                              <span className="font-heading text-3xl font-black text-white">{top3[1].points}</span>
                            </div>
                          </div>
                          <span className="font-heading text-xl font-bold text-white uppercase tracking-tighter truncate block w-full">{top3[1].team.name}</span>
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-widest">[{top3[1].team.tag}]</span>
                        </div>
                      </div>
                    )}
                    {top3[2] && (
                      <div className="relative overflow-hidden group md:pl-2">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 blur-[50px] rounded-full pointer-events-none" />
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-4">
                            <span className="font-heading font-black text-transparent bg-clip-text bg-gradient-to-b from-secondary to-secondary/10 text-6xl leading-none drop-shadow-md">
                              3
                            </span>
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] text-text-muted uppercase tracking-widest font-semibold">Points</span>
                              <span className="font-heading text-3xl font-black text-white">{top3[2].points}</span>
                            </div>
                          </div>
                          <span className="font-heading text-xl font-bold text-white uppercase tracking-tighter truncate block w-full">{top3[2].team.name}</span>
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-widest">[{top3[2].team.tag}]</span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* RIGHT COLUMN: Leaderboard Table */}
            <motion.div
              className="w-full xl:w-[55%] flex flex-col"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="w-full flex flex-col h-full xl:border-l border-glass-border xl:pl-10">
                {/* Table Header */}
                <div className="border-b border-glass-border pb-6 flex justify-between items-center">
                  <h3 className="font-heading text-xl font-bold text-white tracking-wide uppercase">Contenders</h3>
                  {weekInfo && (
                    <div className="flex items-center gap-3 text-xs bg-bg-primary py-2 px-4 rounded-full border border-glass-border">
                      <Trophy size={14} className="text-primary" />
                      <span className="text-text-secondary uppercase tracking-widest font-semibold truncate max-w-[150px] sm:max-w-xs">{weekInfo.trophyName}</span>
                    </div>
                  )}
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto py-4 flex-1">
                  {rest.length > 0 ? (
                    <AnimatePresence mode="wait">
                      <motion.table
                        key={selectedWeek}
                        className="w-full border-collapse text-left whitespace-nowrap"
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        variants={staggerContainer}
                      >
                        <thead className="border-b border-white/5">
                          <tr>
                            <th className="py-4 px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted font-semibold w-16">Rank</th>
                            <th className="py-4 px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted font-semibold">Team</th>
                            <th className="py-4 px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted font-semibold text-center">WWCD</th>
                            <th className="py-4 px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted font-semibold text-center">Kills</th>
                            <th className="py-4 px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted font-semibold text-right">Points</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.02]">
                          {rest.map((entry) => (
                            <motion.tr variants={itemVariant} key={entry.team._id} className="transition-colors group relative border-b border-transparent hover:border-white/5">
                              {/* Cinematic left glow */}
                              <td className="absolute left-0 top-0 bottom-0 w-[3px] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500 z-20" style={{ backgroundColor: entry.team.color || '#fff', boxShadow: `0 0 15px ${entry.team.color || '#fff'}80` }} />
                              {/* Ambient background sweep */}
                              <td className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: `linear-gradient(to left, ${entry.team.color || '#ffffff'}15, transparent)` }} />
                              
                              <td className="py-4 px-6 relative z-10">
                                <span className="font-heading font-black text-text-muted text-lg group-hover:text-white transition-colors">
                                  {entry.rank < 10 ? `0${entry.rank}` : entry.rank}
                                </span>
                              </td>
                              <td className="py-4 px-6 relative z-10">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-white/5 overflow-hidden bg-bg-primary" style={{ borderColor: `${entry.team.color || '#fff'}40` }}>
                                    <div className="w-4 h-4 rounded-full" style={{ background: entry.team.color || '#fff' }} />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-heading font-bold text-sm text-white uppercase tracking-widest">{entry.team.name}</span>
                                    <span className="font-mono text-[10px] text-text-muted tracking-widest mt-0.5">[{entry.team.tag}]</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-6 text-center font-mono text-xs font-bold relative z-10">
                                {entry.wins > 0 ? (
                                  <span className="text-success">{entry.wins}</span>
                                ) : (
                                  <span className="text-text-muted/50">-</span>
                                )}
                              </td>
                              <td className="py-4 px-6 text-center font-mono text-xs font-bold relative z-10">
                                {entry.kills > 0 ? (
                                  <span className="text-primary">{entry.kills}</span>
                                ) : (
                                  <span className="text-text-muted/50">-</span>
                                )}
                              </td>
                              <td className="py-4 px-6 text-right font-heading text-xl font-black text-white relative z-10">
                                {entry.points}
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </motion.table>
                    </AnimatePresence>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-12 text-text-muted">
                      <p className="text-sm uppercase tracking-widest font-semibold">No additional teams</p>
                    </div>
                  )}
                </div>

                <div className="py-6 border-t border-glass-border flex justify-center mt-2">
                  <a href="/leaderboard" className="text-xs text-text-secondary hover:text-white uppercase tracking-widest font-bold font-mono transition-colors flex items-center gap-2 no-underline">
                    View Full Standings <TrendingUp size={14} />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-3xl py-32 text-center border-y border-glass-border w-full max-w-5xl mx-auto z-10 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-transparent via-bg-secondary/30 to-transparent">
            {/* Giant watermark */}
            <Shield
              size={340}
              className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
              strokeWidth={0.5}
            />

            {/* Neon scanlines (purple for leaderboard) */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/10 to-transparent" />

            <div className="relative z-10 flex flex-col items-center gap-4">
              <p className="text-[10px] font-mono text-[#7B61FF] uppercase tracking-[0.5em]">System Standby</p>
              <h3 className="font-heading text-5xl md:text-7xl font-black text-white/10 uppercase tracking-tighter">
                No Rankings
              </h3>
              <p className="text-sm font-mono text-text-muted uppercase tracking-[0.3em] max-w-md mt-2">
                The leaderboard will populate once officials authorize and record match data.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
