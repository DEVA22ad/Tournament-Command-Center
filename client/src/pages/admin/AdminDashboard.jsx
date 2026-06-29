import { useState, useEffect, useRef } from 'react';
import { Trophy, Calendar, Users, Swords, TrendingUp, Terminal, Zap, ShieldCheck, Radio } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ seasons: 0, teams: 0, weeks: 0 });
  const [activeAdId, setActiveAdId] = useState(null);
  const [customSponsor, setCustomSponsor] = useState("");
  const [customWeek, setCustomWeek] = useState("");

  const triggerAd = (type, message, customName = null, customWeek = null) => {
    setActiveAdId(type === 'custom' ? 'custom' : type);
    localStorage.setItem('botsquad_broadcast_ad', JSON.stringify({
      type,
      message,
      customName,
      customWeek,
      timestamp: Date.now()
    }));
    setTimeout(() => setActiveAdId(null), 2000);
  };

  const triggerCustomAd = () => {
    if (!customSponsor.trim()) return;
    triggerAd('custom', 'OFFICIAL TOURNAMENT PARTNER', customSponsor.trim(), customWeek.trim());
    setCustomSponsor("");
    setCustomWeek("");
  };

  useEffect(() => {
    Promise.all([api.getSeasons(), api.getTeams()]).then(([seasons, teams]) => {
      const weeks = seasons.reduce((s, se) => s + (se.weeks?.length || 0), 0);
      setStats({ seasons: seasons.length, teams: teams.length, weeks });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Active Seasons', value: stats.seasons, icon: Calendar, color: 'text-[#FF6B00]', borderFocus: 'group-hover:border-[#FF6B00]', glow: 'group-hover:shadow-[0_0_20px_rgba(255,107,0,0.15)]' },
    { label: 'Total Weeks', value: stats.weeks, icon: Trophy, color: 'text-[#00E5FF]', borderFocus: 'group-hover:border-[#00E5FF]', glow: 'group-hover:shadow-[0_0_20px_rgba(0,229,255,0.15)]' },
    { label: 'Registered Squads', value: stats.teams, icon: Users, color: 'text-[#7B61FF]', borderFocus: 'group-hover:border-[#7B61FF]', glow: 'group-hover:shadow-[0_0_20px_rgba(123,97,255,0.15)]' },
  ];

  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="flex flex-col gap-10">
      
      {/* Header */}
      <motion.div variants={fadeUp} className="flex flex-col gap-2">
        <h1 className="font-heading text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 tracking-tight uppercase">System Overview</h1>
        <div className="flex items-center gap-3 mt-1">
          <div className="h-[1px] w-12 bg-gradient-to-r from-[#FF6B00] to-transparent"></div>
          <p className="text-gray-400 text-[11px] font-bold tracking-[0.3em] uppercase">Botsquad War Command Center</p>
        </div>
      </motion.div>

      {/* Telemetry Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 border-y border-white/10 bg-[#020202]">
        {cards.map((c, i) => (
          <div key={c.label} className={`relative p-8 md:p-10 transition-all duration-500 group overflow-hidden ${c.glow}`}>
            
            {/* Persistent Ambient Glow */}
            <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/2 blur-[60px] opacity-[0.03] transition-opacity duration-500 group-hover:opacity-0 ${c.color.replace('text-', 'bg-')}`} />

            {/* Background glow orb on hover */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-[80px] opacity-0 group-hover:opacity-[0.15] transition-opacity duration-700 ${c.color.replace('text-', 'bg-')}`}></div>

            <div className="relative z-10 flex items-start justify-between mb-12">
              <div className="flex flex-col gap-1">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                  <span className={`w-1 h-1 rounded-full ${c.color.replace('text-', 'bg-')}`} /> Telemetry 0{i+1}
                </span>
                <span className={`text-[14px] font-bold uppercase tracking-widest transition-colors duration-500 text-white group-hover:${c.color}`}>{c.label}</span>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-white/[0.02] border border-white/5 group-hover:scale-110 transition-all duration-500 group-hover:bg-transparent group-hover:border-transparent`}>
                <c.icon size={24} className={`text-gray-500 group-hover:${c.color} transition-colors duration-500`} />
              </div>
            </div>
            
            <div className="relative z-10 flex items-end justify-between">
              <p className={`font-heading text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 drop-shadow-md group-hover:from-white group-hover:to-white transition-all duration-500`}>
                {c.value}
              </p>
              <div className="flex items-center gap-1.5 text-[#00D084]">
                <TrendingUp size={14} className="animate-pulse" />
                <span className="text-[10px] font-bold tracking-wider">LIVE</span>
              </div>
            </div>
            
            {/* Animated Bottom Line */}
            <div className={`absolute bottom-0 left-0 w-0 h-[2px] group-hover:w-full transition-all duration-700 ease-out opacity-100 ${c.color.replace('text-', 'bg-')}`} />
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/10 border-b border-white/10 bg-[#020202]">
        
        {/* Tactical Actions Panel */}
        <motion.div variants={fadeUp} className="lg:col-span-2 relative p-8 md:p-12 overflow-hidden flex flex-col justify-between group/panel">
          {/* Persistent subtle glow */}
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-[#FF6B00]/[0.02] to-transparent pointer-events-none" />
          
          <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] bg-[#FF6B00]/10 rounded-full blur-[120px] pointer-events-none opacity-0 group-hover/panel:opacity-100 transition-opacity duration-700" />
          
          <div className="relative z-10 mb-16">
            <h3 className="font-heading text-2xl md:text-3xl font-black mb-4 flex items-center gap-4 text-white uppercase tracking-widest drop-shadow-md">
              <Zap size={32} className="text-[#FF6B00]" /> Tactical Ops
            </h3>
            <p className="text-gray-400 text-[15px] tracking-wide max-w-lg leading-relaxed border-l-[3px] border-[#FF6B00]/30 pl-5">
              Deploy structural changes to the tournament. Manage active season data, record match telemetry, or update team credentials.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-8 relative z-10 w-full">
            <a href="/admin/seasons" className="flex-1 group relative flex items-center gap-5 no-underline hover:-translate-y-1 transition-transform duration-300 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
              <div className="w-14 h-14 rounded-full flex items-center justify-center bg-white/[0.02] border border-white/10 group-hover:bg-[#FF6B00]/10 group-hover:border-[#FF6B00]/30 transition-all duration-300">
                <Calendar size={22} className="text-gray-500 group-hover:text-[#FF6B00] transition-colors" />
              </div>
              <span className="font-heading text-[15px] font-black uppercase tracking-[0.2em] text-gray-300 group-hover:text-[#FF6B00] transition-colors">Deploy<br/>Season</span>
            </a>
            
            <a href="/admin/matches" className="flex-1 group relative flex items-center gap-5 no-underline hover:-translate-y-1 transition-transform duration-300 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
              <div className="w-14 h-14 rounded-full flex items-center justify-center bg-white/[0.02] border border-white/10 group-hover:bg-[#00E5FF]/10 group-hover:border-[#00E5FF]/30 transition-all duration-300">
                <Swords size={22} className="text-gray-500 group-hover:text-[#00E5FF] transition-colors" />
              </div>
              <span className="font-heading text-[15px] font-black uppercase tracking-[0.2em] text-gray-300 group-hover:text-[#00E5FF] transition-colors">Enter<br/>Results</span>
            </a>

            <a href="/admin/teams" className="flex-1 group relative flex items-center gap-5 no-underline hover:-translate-y-1 transition-transform duration-300 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
              <div className="w-14 h-14 rounded-full flex items-center justify-center bg-white/[0.02] border border-white/10 group-hover:bg-[#7B61FF]/10 group-hover:border-[#7B61FF]/30 transition-all duration-300">
                <Users size={22} className="text-gray-500 group-hover:text-[#7B61FF] transition-colors" />
              </div>
              <span className="font-heading text-[15px] font-black uppercase tracking-[0.2em] text-gray-300 group-hover:text-[#7B61FF] transition-colors">Manage<br/>Roster</span>
            </a>
          </div>
        </motion.div>

        {/* Ad-Injection Control Panel */}
        <motion.div variants={fadeUp} className="relative p-6 flex flex-col h-[300px] lg:h-auto overflow-hidden group/ad">
          <div className="absolute top-[-50%] right-[-20%] w-[250px] h-[250px] bg-[#FF6B00]/5 rounded-full blur-[80px] pointer-events-none group-hover/ad:bg-[#FF6B00]/10 transition-colors" />

          <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4 relative z-10">
            <h3 className="font-mono text-[12px] font-bold flex items-center gap-3 text-[#FF6B00] uppercase tracking-widest drop-shadow-[0_0_10px_rgba(255,107,0,0.5)]">
              <Radio size={16} className="animate-pulse" /> Live Broadcast Injection
            </h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse shadow-[0_0_10px_#FF6B00]"></div>
              <span className="text-[9px] font-bold text-[#FF6B00] uppercase tracking-widest">Connected</span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col gap-5 relative z-10 justify-center">
            
            {/* RedBull Button */}
            <button 
              onClick={() => triggerAd('redbull', 'FUELLING THE CHAMPIONS')}
              className={`group flex items-center justify-between transition-all cursor-pointer border-b border-transparent hover:border-[#ff0033]/50 pb-2 ${activeAdId === 'redbull' ? 'border-[#ff0033]' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="font-heading font-black text-white/50 group-hover:text-white transition-colors italic text-[16px] tracking-wider">RED<span className="text-[#ff0033]">BULL</span></span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-[#ff0033] transition-colors">{activeAdId === 'redbull' ? 'DEPLOYED' : 'DEPLOY AD'}</span>
            </button>

            {/* Monster Button */}
            <button 
              onClick={() => triggerAd('monster', 'UNLEASH THE BEAST')}
              className={`group flex items-center justify-between transition-all cursor-pointer border-b border-transparent hover:border-[#00ff00]/50 pb-2 ${activeAdId === 'monster' ? 'border-[#00ff00]' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="font-heading font-black text-[#00ff00]/50 group-hover:text-[#00ff00] transition-colors text-[16px] uppercase tracking-widest" style={{fontFamily: 'impact, sans-serif'}}>MONSTER</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-[#00ff00] transition-colors">{activeAdId === 'monster' ? 'DEPLOYED' : 'DEPLOY AD'}</span>
            </button>

            {/* BOTSQUAD Button */}
            <button 
              onClick={() => triggerAd('botsquad', 'DOMINATE THE BATTLEFIELD')}
              className={`group flex items-center justify-between transition-all cursor-pointer border-b border-transparent hover:border-[#FF6B00]/50 pb-2 ${activeAdId === 'botsquad' ? 'border-[#FF6B00]' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="font-heading font-black text-white/50 group-hover:text-white transition-colors text-[16px] uppercase tracking-widest">BOT<span className="text-[#FF6B00]">SQUAD</span></span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-[#FF6B00] transition-colors">{activeAdId === 'botsquad' ? 'DEPLOYED' : 'DEPLOY AD'}</span>
            </button>

            {/* Custom Sponsor Form */}
            <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-white/5">
              <div className="flex gap-4">
                <input 
                  type="text" 
                  value={customWeek}
                  onChange={(e) => setCustomWeek(e.target.value)}
                  placeholder="Week / Phase" 
                  className="w-1/3 bg-transparent border-b border-white/10 px-0 py-2 text-[12px] font-mono text-white focus:outline-none focus:border-[#00E5FF] transition-colors placeholder:text-gray-700"
                />
                <input 
                  type="text" 
                  value={customSponsor}
                  onChange={(e) => setCustomSponsor(e.target.value)}
                  placeholder="Custom Sponsor Name..." 
                  className="flex-1 bg-transparent border-b border-white/10 px-0 py-2 text-[12px] font-mono text-white focus:outline-none focus:border-[#00E5FF] transition-colors placeholder:text-gray-700"
                  onKeyDown={(e) => e.key === 'Enter' && triggerCustomAd()}
                />
              </div>
              <button 
                onClick={triggerCustomAd}
                className={`w-full font-mono text-[10px] font-bold uppercase tracking-[0.2em] py-2 transition-all text-left ${activeAdId === 'custom' ? 'text-[#00E5FF]' : 'text-gray-500 hover:text-white'}`}
              >
                {activeAdId === 'custom' ? 'Deployed Custom Ad \u2713' : 'Deploy Custom Ad \u2192'}
              </button>
            </div>

          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
