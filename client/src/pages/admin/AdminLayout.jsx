import { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { Trophy, Calendar, Swords, Users, LayoutDashboard, LogOut, Home, ShieldAlert, Activity, Clock, TerminalSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import { TelemetryToastContainer } from '../../components/admin/TelemetryToast';

const navItems = [
  { label: 'Command Center', icon: LayoutDashboard, path: '/admin/dashboard' },
  { label: 'Season Intel', icon: Calendar, path: '/admin/seasons' },
  { label: 'Weekly Ops', icon: Trophy, path: '/admin/weeks' },
  { label: 'Match Records', icon: Swords, path: '/admin/matches' },
  { label: 'Team Roster', icon: Users, path: '/admin/teams' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-US', { hour12: false }));

  useEffect(() => {
    if (!localStorage.getItem('botsquad_admin')) navigate('/admin/login');
    
    // Live HUD Clock
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  const logout = () => { localStorage.removeItem('botsquad_admin'); navigate('/admin/login'); };

  // Helper to format breadcrumbs
  const getBreadcrumbs = () => {
    const path = location.pathname.replace('/admin', '');
    if (!path || path === '/') return 'SYSTEM / DASHBOARD';
    return `SYSTEM / ${path.replace('/', '').toUpperCase()}`;
  };

  return (
    <div className="min-h-screen flex bg-[#030406] text-white font-sans selection:bg-[#FF6B00]/30 overflow-hidden relative">
      
      {/* Abstract Background Orbs for Global Ambience */}
      <div className="fixed top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#FF6B00]/5 blur-[150px] pointer-events-none mix-blend-screen animate-pulse"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#7B61FF]/5 blur-[150px] pointer-events-none mix-blend-screen" style={{ animation: 'pulse 5s infinite alternate-reverse' }}></div>

      {/* TACTICAL SIDEBAR */}
      <aside className="w-[320px] shrink-0 bg-[#020202] border-r border-white/5 flex flex-col sticky top-0 h-screen z-40 hidden md:flex">
        
        {/* Brand Block */}
        <div className="p-8 h-32 flex flex-col justify-center border-b border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF6B00]/10 rounded-full blur-[60px] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
          <Link to="/" className="flex items-center gap-5 no-underline w-full relative z-10">
            <div className="relative w-14 h-14 bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B00]/20 to-[#7B61FF]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <ShieldAlert size={28} className="text-[#FF6B00] drop-shadow-[0_0_15px_rgba(255,107,0,0.8)] group-hover:scale-110 transition-transform duration-500" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-black text-2xl tracking-[0.2em] text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r from-[#FF6B00] to-[#7B61FF] transition-all">BOTSQUAD</span>
              <span className="text-[11px] font-mono text-[#00E5FF] uppercase tracking-[0.4em] font-bold mt-1">Admin Level 9</span>
            </div>
          </Link>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 py-10 overflow-y-auto flex flex-col gap-2">
          <div className="flex items-center gap-4 mb-6 px-8">
            <TerminalSquare size={16} className="text-gray-500" />
            <h4 className="text-[12px] font-bold text-gray-500 uppercase tracking-[0.4em]">System Modules</h4>
          </div>

          {navItems.map(item => {
            const isActive = location.pathname.startsWith(item.path) || (location.pathname === '/admin' && item.path === '/admin/dashboard');
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`relative flex items-center gap-6 px-8 py-5 text-[15px] font-black uppercase tracking-[0.2em] transition-all duration-500 no-underline group overflow-hidden ${
                  isActive 
                    ? 'text-white' 
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {/* Active Gradient Mask */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B00]/[0.08] to-transparent pointer-events-none" />
                )}

                {/* Active Left Border */}
                {isActive && (
                  <motion.div 
                    layoutId="active-sidebar-nav"
                    className="absolute left-0 top-0 bottom-0 w-[4px] bg-[#FF6B00] shadow-[0_0_20px_#FF6B00]"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                
                {/* Hover Left Border for inactive */}
                {!isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-white/20 scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-300" />
                )}

                <item.icon size={22} className={`${isActive ? 'text-[#FF6B00]' : 'text-gray-600 group-hover:text-gray-400'} transition-colors duration-500 relative z-10`} /> 
                <span className="relative z-10 drop-shadow-md">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        {/* User Block */}
        <div className="border-t border-white/5 bg-black/40 mt-auto relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-[#00E5FF]/5 rounded-full blur-[80px] pointer-events-none transition-opacity duration-700" />
          
          <div className="p-8 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-black flex items-center justify-center text-lg font-black text-white border border-white/10 shadow-[0_0_20px_rgba(0,0,0,1)] relative group-hover:border-[#00E5FF]/30 transition-colors duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00E5FF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                AD
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-bold text-white tracking-[0.2em] uppercase">Commander</span>
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.3em] text-[#00E5FF]">Sys_Owner</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col border-t border-white/5 relative z-10">
            <Link to="/" className="flex items-center gap-5 px-8 py-5 text-[12px] font-bold text-gray-500 hover:text-white hover:bg-white/[0.02] no-underline transition-all duration-300 uppercase tracking-[0.3em] group/btn">
              <Home size={18} className="text-gray-600 group-hover/btn:text-[#00E5FF] transition-colors" /> Live Front-End
            </Link>
            <button onClick={logout} className="flex items-center gap-5 px-8 py-5 text-[12px] font-bold text-gray-500 hover:text-[#ff4444] hover:bg-[#ff4444]/10 border-t border-white/5 bg-transparent cursor-pointer transition-all duration-300 uppercase tracking-[0.3em] text-left outline-none group/btn">
              <LogOut size={18} className="text-gray-600 group-hover/btn:text-[#ff4444] transition-colors" /> Disconnect
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE NAV */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0A0D14]/95 backdrop-blur-xl border-t border-white/10 flex justify-around py-3 z-50 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
        {navItems.map(item => {
          const isActive = location.pathname.startsWith(item.path) || (location.pathname === '/admin' && item.path === '/admin/dashboard');
          return (
            <Link key={item.path} to={item.path} className={`flex flex-col items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest p-2 no-underline transition-colors ${isActive ? 'text-[#FF6B00]' : 'text-gray-500'}`}>
              <item.icon size={20} />{item.label}
            </Link>
          );
        })}
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-h-screen relative z-10 overflow-x-hidden">
        
        {/* TACTICAL HUD TOP BAR */}
        <header className="h-20 border-b border-white/5 bg-white/[0.01] backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#00D084]/10 border border-[#00D084]/20 px-3 py-1.5 rounded-md">
              <div className="w-2 h-2 rounded-full bg-[#00D084] animate-pulse shadow-[0_0_8px_#00D084]"></div>
              <span className="text-[10px] font-bold text-[#00D084] uppercase tracking-[0.2em]">Sys: Online</span>
            </div>
            <div className="w-[1px] h-6 bg-white/10 mx-2"></div>
            <span className="font-mono text-[11px] text-gray-400 font-bold tracking-[0.2em]">
              {getBreadcrumbs()}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Local Time</span>
              <span className="font-mono text-[14px] text-[#00E5FF] font-bold tracking-widest drop-shadow-[0_0_5px_rgba(0,229,255,0.5)]">
                {time}
              </span>
            </div>
            <Activity size={24} className="text-gray-600" />
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="w-full h-full max-w-[1400px] mx-auto p-6 md:p-10">
          <Outlet />
        </div>

      </main>

      {/* Global Telemetry Toast Stack */}
      <TelemetryToastContainer />
    </div>
  );
}
