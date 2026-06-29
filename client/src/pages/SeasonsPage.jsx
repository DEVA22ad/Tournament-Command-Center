import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Calendar, Sparkles, ChevronRight } from 'lucide-react';
import { api } from '../utils/api';

export default function SeasonsPage() {
  const [seasons, setSeasons] = useState([]);
  useEffect(() => { api.getSeasons().then(setSeasons).catch(() => {}); }, []);

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5">
        <h1 className="font-heading text-4xl text-center mb-4 gradient-text">All Seasons</h1>
        <p className="text-center text-text-secondary mb-12">Browse all tournament seasons</p>
        <div className="grid gap-6 max-w-[800px] mx-auto">
          {seasons.map(season => (
            <Link key={season._id} to={`/seasons/${season._id}`} className="glass-card rounded-2xl p-6 flex items-center justify-between no-underline group">
              <div>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[0.7rem] font-heading uppercase tracking-[0.08em] mb-2 ${season.status === 'ongoing' ? 'bg-neon-green/15 text-neon-green border border-neon-green/30' : 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30'}`}>{season.status}</span>
                <h2 className="font-heading text-2xl text-white mb-2">{season.name}</h2>
                <p className="text-text-secondary text-sm mb-3">{season.description}</p>
                <div className="flex gap-5 text-text-muted text-xs">
                  <span className="flex items-center gap-1"><Trophy size={14} /> {season.weeks?.length || 0} Weeks</span>
                  <span className="flex items-center gap-1"><Calendar size={14} /> {season.totalWeeks} Total Weeks</span>
                </div>
              </div>
              <ChevronRight size={24} className="text-text-muted group-hover:text-neon-cyan transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
