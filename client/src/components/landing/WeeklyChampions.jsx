import { useState, useEffect } from 'react';
import { Trophy, Crown, Star, Target, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';

export default function WeeklyChampions() {
  const [weeks, setWeeks] = useState([]);

  useEffect(() => {
    api.getSeasons().then(data => {
      if (data.length > 0 && data[0].weeks) setWeeks(data[0].weeks.filter(w => w.winnerTeamId));
    }).catch(() => { });
  }, []);

  if (weeks.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-bg-primary" style={{ paddingTop: '150px', paddingBottom: '150px' }} id="champions">
      {/* Ambient Background Glows */}
      <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />

      <div className="max-w-[1600px] mx-auto px-8 md:px-16 lg:px-24 relative z-10">

        {/* Header section */}
        <div className="flex flex-col items-center justify-center mb-32 md:mb-40">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-6 shadow-[0_0_15px_rgba(255,107,0,0.15)]"
          >
            <Crown size={16} className="drop-shadow-md" /> Hall of Fame
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-5xl md:text-7xl font-black text-center text-white tracking-tighter uppercase drop-shadow-lg"
          >
            Weekly <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">Champions</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-center text-text-secondary mt-6 max-w-2xl text-base tracking-wide"
          >
            The elite squads that dominated each week, proving their superiority and claiming the prestigious BOTSQUAD trophies.
          </motion.p>
        </div>

        {/* Grid - NO Horizontal Scroll */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-y-16 gap-x-12 xl:gap-x-16 mt-16 md:mt-32 pt-8 md:pt-16">
          {weeks.map((week, index) => {
            const teamColor = week.winnerTeamId?.color || '#FF6B00';
            const mvpName = week.winnerTeamId?.tag ? `${week.winnerTeamId.tag}_IGL` : 'TBD';

            return (
              <motion.div
                key={week._id}
                className="relative group h-full min-w-0 transition-all duration-700"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                style={{ filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.5))' }}
              >
                {/* Subtle Vertical Separators (Hidden on the first item of a row) */}
                {index % 4 !== 0 && (
                  <div className="hidden xl:block absolute -left-6 xl:-left-8 top-[5%] bottom-[5%] w-px bg-gradient-to-b from-transparent via-white/10 to-transparent pointer-events-none" />
                )}
                {index % 2 !== 0 && (
                  <div className="hidden md:block xl:hidden absolute -left-6 top-[5%] bottom-[5%] w-px bg-gradient-to-b from-transparent via-white/10 to-transparent pointer-events-none" />
                )}

                {/* Massive behind-card glow based on Team Color */}
                <div
                  className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-700 blur-[80px] rounded-[100%]"
                  style={{ backgroundColor: teamColor }}
                />

                {/* Floating Content Wrapper */}
                <div className="relative h-full flex flex-col group-hover:-translate-y-4 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] w-full box-border">
                  <div className="h-full w-full flex flex-col relative box-border">

                    {/* Poster Header with Structural Roof Line */}
                    <div className="p-6 md:p-8 pb-4 flex flex-col gap-2 z-10 relative box-border w-full">
                      <div className="flex items-center gap-3 w-full">
                        <span className="font-mono text-[11px] text-primary uppercase tracking-[0.25em] font-bold">Week 0{week.weekNumber}</span>
                        <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                      </div>
                      <h3 className="font-heading text-base md:text-lg font-black text-white uppercase tracking-wider">{week.trophyName}</h3>
                    </div>

                    {/* Poster Centerpiece */}
                    <div className="flex-1 flex flex-col items-center justify-center py-12 px-8 relative z-10">
                      <Shield size={200} className="absolute text-white/[0.02] transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-1000 pointer-events-none" />

                      <div className="relative mb-6 flex justify-center w-full">
                        <div className="relative">
                          {week.winnerTeamId?.logo ? (
                            <img
                              src={`http://localhost:5000${week.winnerTeamId.logo}`}
                              alt={week.winnerTeamId.name}
                              className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover shadow-[0_0_40px_rgba(0,0,0,0.6)] border-[3px]"
                              style={{ borderColor: teamColor }}
                            />
                          ) : (
                            <div
                              className="w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center font-heading text-2xl font-black shadow-[0_0_40px_rgba(0,0,0,0.6)] border-[3px] bg-bg-tertiary/80 backdrop-blur-md relative overflow-hidden"
                              style={{ borderColor: teamColor, color: teamColor }}
                            >
                              <div className="absolute inset-0 opacity-20" style={{ backgroundColor: teamColor }} />
                              <span className="relative z-10 drop-shadow-md">{week.winnerTeamId?.tag || '??'}</span>
                            </div>
                          )}

                          {/* Floating Crown */}
                          <div className="absolute -top-3 -right-3 bg-bg-primary p-2 rounded-full border border-primary/50 shadow-lg z-20">
                            <Crown size={16} className="text-primary drop-shadow-md" />
                          </div>
                        </div>
                      </div>

                      <div className="text-center w-full">
                        <div className="font-heading text-2xl md:text-[26px] font-black text-white uppercase tracking-tighter truncate px-2 drop-shadow-md">
                          {week.winnerTeamId?.name || 'TBD'}
                        </div>
                        <div className="inline-flex items-center gap-2 mt-4 bg-bg-tertiary border border-glass-border px-4 py-1.5 rounded-full">
                          <div className="w-2.5 h-2.5 rounded-full shadow-inner" style={{ backgroundColor: teamColor }} />
                          <span className="font-mono text-xs font-bold text-text-secondary uppercase tracking-widest">{week.winnerTeamId?.tag}</span>
                        </div>
                      </div>
                    </div>

                    {/* Poster Footer */}
                    <div className="p-6 md:p-8 relative z-10 box-border w-full">
                      <div className="grid grid-cols-2 gap-y-6">
                        {/* Prize Pool */}
                        <div className="flex flex-col border-r border-glass-border/30 pr-4">
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-[0.2em] mb-1.5 font-bold">Prize Pool</span>
                          <span className="font-heading text-xl font-black text-white drop-shadow-sm">
                            {week.prizeAmount > 0 ? `₹${week.prizeAmount.toLocaleString()}` : 'TBD'}
                          </span>
                        </div>

                        {/* Week MVP */}
                        <div className="flex flex-col pl-4">
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-[0.2em] mb-1.5 font-bold">Week MVP</span>
                          <div className="flex items-center gap-1.5">
                            <Star size={14} className="text-primary shrink-0" />
                            <span className="font-heading text-sm font-bold text-white tracking-wide">
                              {mvpName}
                            </span>
                          </div>
                        </div>

                        {/* Mode */}
                        <div className="flex flex-col border-r border-glass-border/30 pr-4">
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-[0.2em] mb-1.5 font-bold">Mode</span>
                          <span className="font-heading text-sm font-bold text-white tracking-wide">
                            {week.matchType === 'chicken_dinner' ? 'WWCD Only' : week.matchType === 'chicken_dinner_kills' ? 'WWCD + Kills' : 'Placement'}
                          </span>
                        </div>

                        {/* Sponsor */}
                        <div className="flex flex-col pl-4">
                          <span className="text-[10px] text-text-muted font-mono uppercase tracking-[0.2em] mb-1.5 font-bold">Powered By</span>
                          <span className="font-heading text-sm font-black text-primary tracking-wide">
                            {week.sponsorName}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
