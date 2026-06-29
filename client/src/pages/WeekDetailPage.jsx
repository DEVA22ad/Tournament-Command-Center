import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Crosshair, ArrowLeft, Swords, Medal } from 'lucide-react';
import { api } from '../utils/api';

export default function WeekDetailPage() {
  const { id } = useParams();
  const [week, setWeek] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    api.getWeek(id).then(setWeek).catch(() => {});
    api.getLeaderboard(id).then(setLeaderboard).catch(() => setLeaderboard([]));
  }, [id]);

  if (!week) return <div className="pt-24 text-center text-text-muted min-h-screen">Loading...</div>;

  const typeLabel = (t) => t === 'chicken_dinner' ? 'Chicken Dinner' : t === 'chicken_dinner_kills' ? 'CD + Kills' : 'Placement';
  const getRank = (r) => r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : r;

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5">
        <Link to={`/seasons/${week.seasonId?._id || ''}`} className="inline-flex items-center gap-2 text-text-secondary hover:text-neon-cyan mb-6 text-sm no-underline"><ArrowLeft size={16} /> Back</Link>

        {/* Header */}
        <div className="glass-card rounded-2xl p-8 mb-8">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className="w-14 h-14 flex items-center justify-center bg-linear-to-br from-neon-cyan to-neon-purple rounded-xl font-heading text-lg font-extrabold text-black">W{week.weekNumber}</div>
            <div>
              <h1 className="font-heading text-3xl gradient-text">{week.trophyName}</h1>
              <p className="text-text-secondary text-sm">{week.sponsorName} • ₹{week.prizeAmount?.toLocaleString()} • {typeLabel(week.matchType)}</p>
            </div>
          </div>
          {week.winnerTeamId && (
            <div className="flex items-center gap-3 mt-4 p-4 bg-gold/5 rounded-xl border border-gold/20">
              <Trophy size={24} className="text-gold" />
              <div>
                <span className="text-xs text-text-muted uppercase tracking-wider">Trophy Winner</span>
                <p className="font-heading text-xl font-bold" style={{ color: week.winnerTeamId.color }}>{week.winnerTeamId.name}</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <div>
            <h2 className="font-heading text-xl mb-4 flex items-center gap-2"><Medal size={20} className="text-gold" /> Leaderboard</h2>
            <div className="glass-card rounded-2xl p-5 overflow-x-auto">
              <table className="w-full border-collapse">
                <thead><tr>{['#', 'Team', 'W', 'K', 'Pts'].map(h => <th key={h} className="p-2 text-left font-heading text-[0.7rem] uppercase text-text-muted border-b border-glass-border">{h}</th>)}</tr></thead>
                <tbody>
                  {leaderboard.map(e => (
                    <tr key={e.team._id} className="border-b border-white/[0.03]">
                      <td className="p-2 text-lg">{getRank(e.rank)}</td>
                      <td className="p-2"><div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: e.team.color }} /><span className="font-medium text-sm">{e.team.name}</span></div></td>
                      <td className="p-2 text-neon-green font-semibold text-sm">{e.wins}</td>
                      <td className="p-2 text-neon-orange font-semibold text-sm">{e.kills}</td>
                      <td className="p-2 text-gold font-bold font-heading">{e.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Match Results */}
          <div>
            <h2 className="font-heading text-xl mb-4 flex items-center gap-2"><Swords size={20} className="text-neon-cyan" /> Match Results</h2>
            <div className="space-y-3">
              {week.matches?.map(match => (
                <div key={match._id} className="glass-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-heading text-xs text-text-muted uppercase">Match {match.matchNumber}</span>
                    <span className="text-[0.65rem] px-2 py-0.5 rounded-full bg-neon-purple/10 text-neon-purple font-heading uppercase">{typeLabel(match.matchType)}</span>
                  </div>
                  {match.matchType === 'placement' ? (
                    <div className="space-y-1">{match.placements?.map((p, i) => (
                      <div key={i} className="flex justify-between text-sm"><span className="flex items-center gap-2"><span className={`font-heading text-xs w-5 ${i===0?'text-gold':i===1?'text-silver':i===2?'text-bronze':'text-text-muted'}`}>#{p.position}</span><span>{p.teamId?.name}</span></span><span className="text-gold text-xs font-heading">+{p.points}</span></div>
                    ))}</div>
                  ) : (
                    <div className="flex items-center gap-2"><Trophy size={14} className="text-gold" /><span className="font-bold" style={{ color: match.winnerTeamId?.color }}>{match.winnerTeamId?.name}</span>{match.winnerKills > 0 && <span className="text-xs text-text-secondary ml-1"><Crosshair size={12} className="inline text-neon-orange" /> {match.winnerKills} kills</span>}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
