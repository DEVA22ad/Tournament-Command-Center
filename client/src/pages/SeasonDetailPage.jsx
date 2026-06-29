import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Gift, ChevronRight, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';

export default function SeasonDetailPage() {
  const { id } = useParams();
  const [season, setSeason] = useState(null);
  useEffect(() => { api.getSeason(id).then(setSeason).catch(() => {}); }, [id]);

  if (!season) return <div className="pt-24 text-center text-text-muted min-h-screen">Loading...</div>;

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5">
        <Link to="/seasons" className="inline-flex items-center gap-2 text-text-secondary hover:text-neon-cyan mb-6 text-sm no-underline"><ArrowLeft size={16} /> Back to Seasons</Link>
        <h1 className="font-heading text-4xl gradient-text mb-2">{season.name}</h1>
        <p className="text-text-secondary mb-10">{season.description}</p>

        <div className="grid gap-4 max-w-[800px]">
          {season.weeks?.map(week => (
            <Link key={week._id} to={`/weeks/${week._id}`} className="glass-card rounded-xl p-5 flex items-center gap-4 no-underline group">
              <div className="w-12 h-12 flex items-center justify-center bg-linear-to-br from-neon-cyan to-neon-purple rounded-lg font-heading text-sm font-extrabold text-black shrink-0">
                W{week.weekNumber}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading text-base text-white flex items-center gap-2"><Trophy size={14} className="text-gold" />{week.trophyName}</h3>
                <div className="flex gap-4 text-xs text-text-secondary mt-1">
                  <span className="flex items-center gap-1 text-neon-purple"><Gift size={12} />{week.sponsorName}</span>
                  {week.prizeAmount > 0 && <span className="text-gold font-semibold">₹{week.prizeAmount.toLocaleString()}</span>}
                </div>
                {week.winnerTeamId && <p className="text-xs mt-1"><span className="text-text-muted">Winner:</span> <span className="font-bold" style={{ color: week.winnerTeamId.color }}>{week.winnerTeamId.name}</span></p>}
              </div>
              <span className={`inline-flex px-3 py-1 rounded-full text-[0.65rem] font-heading uppercase ${week.status === 'completed' ? 'bg-neon-cyan/15 text-neon-cyan' : week.status === 'ongoing' ? 'bg-neon-green/15 text-neon-green' : 'bg-neon-orange/15 text-neon-orange'}`}>{week.status}</span>
              <ChevronRight size={20} className="text-text-muted group-hover:text-neon-cyan shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
