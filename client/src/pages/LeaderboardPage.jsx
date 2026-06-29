import { useState, useEffect } from 'react';
import { TrendingUp, Trophy, Crosshair, Medal } from 'lucide-react';
import { api } from '../utils/api';

export default function LeaderboardPage() {
  const [seasons, setSeasons] = useState([]);
  const [weeks, setWeeks] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [weekInfo, setWeekInfo] = useState(null);

  useEffect(() => {
    api.getSeasons().then(data => {
      setSeasons(data);
      if (data.length > 0) setSelectedSeason(data[0]._id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedSeason) {
      const s = seasons.find(s => s._id === selectedSeason);
      const w = s?.weeks?.filter(w => w.status === 'completed' || w.status === 'ongoing') || [];
      setWeeks(w);
      if (w.length > 0) setSelectedWeek(w[w.length - 1]._id);
    }
  }, [selectedSeason, seasons]);

  useEffect(() => {
    if (selectedWeek) {
      api.getLeaderboard(selectedWeek).then(setLeaderboard).catch(() => setLeaderboard([]));
      setWeekInfo(weeks.find(w => w._id === selectedWeek));
    }
  }, [selectedWeek, weeks]);

  const getRank = (r) => r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : <span className="font-heading text-sm text-text-muted">{r}</span>;

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5">
        <h1 className="font-heading text-4xl text-center mb-4 gradient-text flex items-center justify-center gap-3">
          <TrendingUp size={32} /> Full Leaderboard
        </h1>
        <p className="text-center text-text-secondary mb-10">Complete rankings for every week of competition.</p>

        {/* Season & Week filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-center mb-8">
          <div className="flex items-center gap-2">
            <label className="text-text-secondary text-sm font-medium">Season:</label>
            <select value={selectedSeason} onChange={e => setSelectedSeason(e.target.value)} className="form-input w-auto">
              {seasons.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {weeks.map(w => (
              <button key={w._id} onClick={() => setSelectedWeek(w._id)}
                className={`px-4 py-2 rounded-lg border font-heading text-[0.7rem] font-semibold uppercase tracking-wider cursor-pointer transition-all ${selectedWeek === w._id ? 'bg-linear-to-br from-neon-cyan to-neon-purple text-black border-transparent shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-transparent text-text-secondary border-glass-border hover:border-neon-cyan hover:text-neon-cyan'}`}>
                W{w.weekNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Week info banner */}
        {weekInfo && (
          <div className="glass-card rounded-2xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 max-w-[800px] mx-auto">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 flex items-center justify-center bg-linear-to-br from-neon-cyan to-neon-purple rounded-xl font-heading text-lg font-extrabold text-black">
                W{weekInfo.weekNumber}
              </div>
              <div>
                <h2 className="font-heading text-xl flex items-center gap-2">
                  <Trophy size={18} className="text-gold" /> {weekInfo.trophyName}
                </h2>
                <p className="text-text-secondary text-sm">
                  {weekInfo.sponsorName} • ₹{weekInfo.prizeAmount?.toLocaleString()} • {weekInfo.matchType === 'chicken_dinner' ? 'Chicken Dinner' : weekInfo.matchType === 'chicken_dinner_kills' ? 'CD + Kills' : 'Placement'}
                </p>
              </div>
            </div>
            {weekInfo.winnerTeamId && (
              <div className="flex items-center gap-2 px-4 py-2 bg-gold/5 rounded-xl border border-gold/20">
                <Trophy size={16} className="text-gold" />
                <div>
                  <span className="text-[0.65rem] text-text-muted uppercase tracking-wider block">Winner</span>
                  <span className="font-heading text-sm font-bold" style={{ color: weekInfo.winnerTeamId.color }}>{weekInfo.winnerTeamId.name}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="glass-card rounded-2xl p-6 overflow-x-auto max-w-[900px] mx-auto">
          <table className="w-full border-collapse min-w-[600px]">
            <thead>
              <tr>
                {['Rank', 'Slot', 'Team', 'Wins', 'Kills', 'Points'].map(h => (
                  <th key={h} className="p-3 px-4 text-left font-heading text-[0.7rem] uppercase tracking-[0.1em] text-text-muted border-b border-glass-border">
                    {h === 'Wins' && <Trophy size={12} className="inline mr-1" />}
                    {h === 'Kills' && <Crosshair size={12} className="inline mr-1" />}
                    {h === 'Points' && <Medal size={12} className="inline mr-1" />}
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry) => (
                <tr key={entry.team._id} className={`border-b border-white/[0.03] hover:bg-neon-cyan/[0.02] transition-colors ${entry.rank === 1 ? 'bg-gold/5' : entry.rank === 2 ? 'bg-silver/[0.03]' : entry.rank === 3 ? 'bg-bronze/[0.03]' : ''}`}>
                  <td className="p-3 px-4 text-xl">{getRank(entry.rank)}</td>
                  <td className="p-3 px-4">
                    <span className="px-2.5 py-1 rounded-md bg-neon-cyan/10 text-neon-cyan font-heading text-[0.7rem] font-semibold">S{entry.slot}</span>
                  </td>
                  <td className="p-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center font-heading text-[0.6rem] font-bold text-black shrink-0" style={{ background: entry.team.color }}>
                        {entry.team.tag}
                      </div>
                      <div>
                        <span className="font-semibold block">{entry.team.name}</span>
                        <span className="text-text-muted text-xs">[{entry.team.tag}]</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 px-4 text-neon-green font-semibold text-lg">{entry.wins}</td>
                  <td className="p-3 px-4 text-neon-orange font-semibold text-lg">{entry.kills}</td>
                  <td className="p-3 px-4 text-gold font-bold font-heading text-xl">{entry.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {leaderboard.length === 0 && <p className="text-center text-text-muted py-10">No match data available for this week.</p>}
        </div>
      </div>
    </div>
  );
}
