import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Trophy, Shield, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [menuOpen]);

  const navLinks = isLanding
    ? [
      { label: 'Seasons', href: '#seasons' },
      { label: 'Champions', href: '#champions' },
      { label: 'Leaderboard', href: '#leaderboard' },
      { label: 'Timeline', href: '#timeline' },
      { label: 'Sponsors', href: '#sponsors' },
    ]
    : [
      { label: 'Home', href: '/' },
      { label: 'Seasons', href: '/seasons' },
      { label: 'Leaderboard', href: '/leaderboard' },
    ];

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
          scrolled 
            ? 'bg-black/90 backdrop-blur-md border-primary/30 shadow-[0_4px_30px_rgba(255,107,0,0.15)] py-4' 
            : 'bg-transparent border-transparent py-6'
        }`} 
        id="main-nav"
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-linear-to-r from-transparent via-primary to-transparent opacity-50" />

        <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-4 no-underline group z-50" onClick={() => setMenuOpen(false)}>
            <div className="relative w-12 h-12 flex items-center justify-center border-2 border-primary/40 bg-black/50 text-primary shadow-[0_0_15px_rgba(255,107,0,0.2)] group-hover:border-primary group-hover:shadow-[0_0_25px_rgba(255,107,0,0.6)] group-hover:bg-primary/10 transition-all duration-300 skew-x-[-10deg]">
              <div className="skew-x-[10deg] flex items-center justify-center">
                <Shield size={26} />
                <Trophy size={14} className="absolute -bottom-1 -right-1 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
              </div>
            </div>
            <span className="font-heading text-2xl font-black tracking-widest text-white uppercase italic">
              BOTSQUAD<span className="text-primary ml-1 drop-shadow-[0_0_8px_rgba(255,107,0,0.6)]">WAR</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isHash = link.href.startsWith('#');
              const LinkComponent = isHash ? 'a' : Link;
              const linkProps = isHash ? { href: link.href } : { to: link.href };
              
              return (
                <LinkComponent 
                  key={link.label} 
                  {...linkProps}
                  className="group relative text-gray-400 text-sm font-black uppercase tracking-[0.2em] hover:text-white transition-colors duration-300 no-underline italic"
                >
                  {link.label}
                  {/* Cyberpunk glowing underline */}
                  <span className="absolute -bottom-2 left-0 w-0 h-[2px] bg-primary group-hover:w-full transition-all duration-300 shadow-[0_0_10px_rgba(255,107,0,0.8)]"></span>
                </LinkComponent>
              );
            })}
            
            <Link 
              to="/admin/login" 
              className="group relative inline-flex items-center gap-2 px-8 py-3 bg-transparent text-white font-heading text-sm font-black uppercase tracking-[0.2em] italic border border-primary/50 hover:border-primary overflow-hidden transition-all duration-300 skew-x-[-15deg] no-underline ml-4" 
              onClick={() => setMenuOpen(false)}
            >
              {/* Background glowing fill on hover */}
              <div className="absolute inset-0 bg-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-in-out"></div>
              <div className="relative flex items-center gap-2 skew-x-[15deg]">
                <span className="group-hover:text-black transition-colors duration-300">Admin</span>
                <ChevronRight size={18} className="text-primary group-hover:text-black group-hover:translate-x-1 transition-all duration-300" />
              </div>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden relative z-50 bg-transparent border-none text-white cursor-pointer hover:text-primary transition-colors" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            {menuOpen ? <X size={32} /> : <Menu size={32} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100vh' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="md:hidden fixed top-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-b-2 border-primary overflow-hidden shadow-[0_10px_40px_rgba(255,107,0,0.2)]"
          >
            <div className="flex flex-col items-center justify-center h-full gap-8 p-8 pt-24">
              {navLinks.map((link, i) => {
                const isHash = link.href.startsWith('#');
                const LinkComponent = isHash ? 'a' : Link;
                const linkProps = isHash ? { href: link.href } : { to: link.href };
                
                return (
                  <motion.div
                    key={link.label}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 + 0.2 }}
                    className="w-full text-center"
                  >
                    <LinkComponent 
                      {...linkProps}
                      className="inline-block text-gray-400 text-2xl font-black uppercase tracking-[0.2em] italic hover:text-primary transition-colors duration-300 no-underline relative group" 
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-primary group-hover:w-full transition-all duration-300"></span>
                    </LinkComponent>
                  </motion.div>
                );
              })}
              
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: navLinks.length * 0.1 + 0.2 }}
                className="w-full flex justify-center mt-8"
              >
                <Link 
                  to="/admin/login" 
                  className="group relative inline-flex items-center justify-center gap-2 w-full max-w-xs py-4 bg-primary/10 text-primary font-heading text-lg font-black uppercase tracking-widest italic border-2 border-primary hover:bg-primary hover:text-black transition-all duration-300 skew-x-[-10deg] no-underline shadow-[0_0_15px_rgba(255,107,0,0.3)]" 
                  onClick={() => setMenuOpen(false)}
                >
                  <div className="flex items-center gap-2 skew-x-[10deg]">
                    Admin Panel
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
