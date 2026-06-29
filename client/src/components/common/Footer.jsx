import { Trophy, Globe, MessageCircle, Video, Heart, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-bg-secondary border-t border-glass-border pt-24 pb-12 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          <div className="md:col-span-5 pr-0 md:pr-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-10 h-10 flex items-center justify-center bg-linear-to-br from-primary to-secondary rounded-xl text-white shadow-lg">
                <Shield size={24} />
              </div>
              <span className="font-heading text-2xl font-black tracking-widest text-white">BOTSQUAD<span className="text-primary ml-1">WAR</span></span>
            </div>
            <p className="text-text-secondary text-lg leading-relaxed mb-8 max-w-md">The ultimate premium tournament management platform built for modern esports communities and professional gaming orgs.</p>
            <div className="flex gap-4">
              <a href="#" className="w-12 h-12 rounded-full bg-bg-tertiary flex items-center justify-center text-text-secondary hover:text-white hover:bg-primary transition-all duration-300 no-underline shadow-lg"><MessageCircle size={20} /></a>
              <a href="#" className="w-12 h-12 rounded-full bg-bg-tertiary flex items-center justify-center text-text-secondary hover:text-white hover:bg-primary transition-all duration-300 no-underline shadow-lg"><Video size={20} /></a>
              <a href="#" className="w-12 h-12 rounded-full bg-bg-tertiary flex items-center justify-center text-text-secondary hover:text-white hover:bg-primary transition-all duration-300 no-underline shadow-lg"><Globe size={20} /></a>
            </div>
          </div>
          
          <div className="md:col-span-2 md:col-start-8">
            <h4 className="font-heading text-sm uppercase tracking-widest text-white mb-6 font-bold">Platform</h4>
            <div className="flex flex-col gap-4">
              <a href="#seasons" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Seasons</a>
              <a href="#leaderboard" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Leaderboard</a>
              <a href="#timeline" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Match Timeline</a>
              <Link to="/seasons" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">All Tournaments</Link>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-heading text-sm uppercase tracking-widest text-white mb-6 font-bold">Community</h4>
            <div className="flex flex-col gap-4">
              <a href="#" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Discord Server</a>
              <a href="#" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">YouTube Channel</a>
              <a href="#" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Instagram</a>
              <a href="#" className="text-text-secondary text-base hover:text-primary no-underline transition-colors">Twitter / X</a>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-glass-border/50">
          <p className="text-text-muted text-sm flex items-center gap-2">© {new Date().getFullYear()} BOTSQUAD WAR. All rights reserved.</p>
          <p className="text-text-muted text-sm flex items-center gap-2">Built with <Heart size={16} className="text-primary" /> for the esports community.</p>
        </div>
      </div>
    </footer>
  );
}
