import { useState, useEffect } from 'react';
import { Plus, Trash2, X, Trophy, Crosshair, Swords, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';
import CustomSelect from '../../components/admin/CustomSelect';
import DeleteConfirm from '../../components/admin/DeleteConfirm';
import { telemetry } from '../../components/admin/TelemetryToast';

const MATCH_TYPE_OPTIONS = [
  { value: 'chicken_dinner',       label: 'Chicken Dinner' },
  { value: 'chicken_dinner_kills', label: 'CD + Kills' },
  { value: 'placement',            label: 'Placement' },
];

export default function ManageMatches() {
  const [seasons, setSeasons] = useState([]);
  const [weeks, setWeeks] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [modal, setModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [weekMatchType, setWeekMatchType] = useState('chicken_dinner');
  const [form, setForm] = useState({ matchNumber: 1, matchType: 'chicken_dinner', winnerTeamId: '', winnerKills: 0, placements: [] });

  useEffect(() => {
    api.getTeams().then(setTeams).catch(() => {});
    api.getSeasons().then(d => { setSeasons(d); if (d.length > 0) setSelectedSeason(d[0]._id); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedSeason) {
      api.getWeeks(selectedSeason).then(d => { setWeeks(d); if (d.length > 0) { setSelectedWeek(d[0]._id); setWeekMatchType(d[0].matchType); } }).catch(() => setWeeks([]));
    }
  }, [selectedSeason]);

  useEffect(() => {
    if (selectedWeek) {
      api.getMatches(selectedWeek).then(setMatches).catch(() => setMatches([]));
      const w = weeks.find(w => w._id === selectedWeek);
      if (w) setWeekMatchType(w.matchType);
    }
  }, [selectedWeek, weeks]);

  const openCreate = () => {
    const placements = weekMatchType === 'placement' ? [1,2,3,4,5].map(pos => ({ teamId: '', position: pos })) : [];
    setForm({ matchNumber: matches.length + 1, matchType: weekMatchType, winnerTeamId: '', winnerKills: 0, placements });
    setModal(true);
  };

  const save = async () => {
    const data = { weekId: selectedWeek, ...form };
    if (form.matchType === 'placement') {
      data.placements = form.placements.filter(p => p.teamId);
      data.winnerTeamId = data.placements[0]?.teamId || '';
    }
    try {
      await api.createMatch(data);
      setModal(false);
      api.getMatches(selectedWeek).then(setMatches);
      telemetry.ok('Match logged.', `Match #${form.matchNumber} · ${form.matchType.replace(/_/g, ' ')}`);
    } catch { telemetry.error('Match save failed.', 'Check network or server'); }
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.deleteMatch(itemToDelete._id);
      telemetry.warn('Match removed.', `Match #${itemToDelete.matchNumber}`);
    } catch { telemetry.error('Delete failed.'); }
    setItemToDelete(null);
    api.getMatches(selectedWeek).then(setMatches);
  };

  const updatePlacement = (idx, field, value) => {
    const p = [...form.placements];
    p[idx] = { ...p[idx], [field]: value };
    setForm({ ...form, placements: p });
  };

  const placementColor = (i) => ['#fbbf24', '#d4d4d8', '#b45309', '#6b7280', '#6b7280'][i] || '#6b7280';

  return (
    <div className="flex flex-col gap-0">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 pb-12">
        <div>
          <p className="text-[11px] font-mono text-gray-500 uppercase tracking-[0.4em] mb-3 flex items-center gap-3">
            <Swords size={14} className="text-[#7B61FF]" /> Match Records
          </p>
          <h1 className="font-heading text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 tracking-tight uppercase">
            Matches
          </h1>
        </div>
        <div className="flex items-end gap-8 flex-wrap">
          <CustomSelect
            label="Season"
            value={selectedSeason}
            onChange={setSelectedSeason}
            options={seasons.map(s => ({ value: s._id, label: s.name }))}
            accentColor="#7B61FF"
          />
          <CustomSelect
            label="Week"
            value={selectedWeek}
            onChange={setSelectedWeek}
            options={weeks.map(w => ({ value: w._id, label: `W${w.weekNumber} — ${w.trophyName}` }))}
            accentColor="#7B61FF"
          />
          <button
            onClick={openCreate}
            className="group flex items-center gap-4 text-[13px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-[#7B61FF] transition-colors duration-300 pb-2 border-b border-transparent hover:border-[#7B61FF]/50 cursor-pointer bg-transparent outline-none border-none"
          >
            <Plus size={20} className="text-gray-600 group-hover:text-[#7B61FF] transition-colors" />
            Add Match
          </button>
        </div>
      </div>

      {/* Matches List */}
      <div className="border-y border-white/10 bg-[#020202]">
        <AnimatePresence>
          {matches.length === 0 ? (
            <div className="relative py-40 flex flex-col items-center justify-center gap-6 overflow-hidden">
              {/* Giant watermark */}
              <Swords
                size={280}
                className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                strokeWidth={0.5}
              />
              {/* Accent scan lines */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/10 to-transparent" />

              <div className="flex flex-col items-center gap-3 relative z-10">
                <p className="text-[10px] font-mono text-[#7B61FF] uppercase tracking-[0.5em] mb-2">No Data Found</p>
                <h2 className="font-heading text-6xl font-black text-white/10 uppercase tracking-tight">
                  No Matches
                </h2>
                <p className="text-gray-600 text-[14px] font-mono uppercase tracking-[0.3em] max-w-xs text-center leading-relaxed">
                  {selectedWeek
                    ? 'No matches recorded for this week. Log the first result.'
                    : 'Select a season and week above to view or record matches.'}
                </p>
              </div>

              {selectedWeek && (
                <button
                  onClick={openCreate}
                  className="relative z-10 mt-4 group/add flex items-center gap-4 px-8 py-4 text-[12px] font-heading font-black uppercase tracking-[0.3em] text-white bg-[#7B61FF] hover:bg-[#FF6B00] transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  <div className="bg-white/10 group-hover/add:bg-white/20 p-1.5 rounded-sm transition-colors">
                    <Plus size={16} className="group-hover/add:rotate-90 group-hover/add:scale-125 transition-transform duration-500" />
                  </div>
                  Log First Match
                </button>
              )}
            </div>
          ) : matches.map((m, i) => (
            <motion.div
              key={m._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.05 }}
              className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 px-8 py-8 border-b border-white/5 hover:bg-white/[0.015] transition-colors duration-300 overflow-hidden"
            >
              {/* Accent left line with team color */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[3px] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500 z-10"
                style={{ backgroundColor: m.winnerTeamId?.color || '#7B61FF', boxShadow: `0 0 15px ${m.winnerTeamId?.color || '#7B61FF'}` }}
              />
              <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-[#7B61FF]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />
              {/* Cinematic sweeping highlight */}
              <div
                className="absolute top-0 -left-[100%] w-1/2 h-full opacity-0 group-hover:opacity-100 group-hover:left-[150%] transition-all duration-[1s] ease-out pointer-events-none z-0"
                style={{ background: `linear-gradient(90deg, transparent, ${m.winnerTeamId?.color || '#7B61FF'}15, transparent)`, transform: 'skewX(-20deg)' }}
              />

              <div className="flex items-center gap-8 pl-4">
                {/* Match number */}
                <span className="font-heading text-5xl font-black text-white/5 group-hover:text-white/10 transition-colors duration-300 w-16 shrink-0 select-none">
                  M{m.matchNumber}
                </span>

                <div className="flex flex-col gap-2 w-full">
                  {m.matchType === 'placement' ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="px-3 py-1 bg-[#7B61FF]/10 border border-[#7B61FF]/30 text-[#7B61FF] font-heading font-black text-[10px] uppercase tracking-[0.3em]">
                          Full Placement
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        {m.placements?.slice(0, 3).map((p, idx) => (
                          <div key={idx} className="flex flex-col bg-[#050505] border border-white/5 p-4 min-w-[160px] relative overflow-hidden group/card hover:border-[#7B61FF]/30 transition-colors">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-[#7B61FF]/5 blur-xl rounded-full -translate-y-1/2 translate-x-1/2" />
                            <div className="flex items-center justify-between mb-3 relative z-10">
                              <span className="font-heading font-black text-4xl drop-shadow-md" style={{ color: placementColor(idx) }}>
                                #{p.position}
                              </span>
                              <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300 group/input w-32 shrink-0">
                                <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                                <input
                                  type="number"
                                  placeholder="> PTS_"
                                  value={p.points || ''}
                                  onChange={e => {
                                    const newPlacements = [...form.placements];
                                    newPlacements[idx].points = parseInt(e.target.value) || 0;
                                    setForm({ ...form, placements: newPlacements });
                                  }}
                                  className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#7B61FF]"
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-2 relative z-10">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: p.teamId?.color || '#fff', boxShadow: `0 0 8px ${p.teamId?.color || '#fff'}80` }}
                              />
                              <span className="text-white font-bold uppercase tracking-wide text-[15px] truncate">{p.teamId?.name || 'Unknown'}</span>
                            </div>
                          </div>
                        ))}
                        {m.placements?.length > 3 && (
                          <div className="flex items-center justify-center bg-transparent border border-dashed border-white/10 px-6 py-4 h-[100px]">
                            <span className="text-gray-500 text-[11px] font-mono uppercase tracking-widest text-center">
                              +{m.placements.length - 3}<br/>more
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-[#FF6B00]/10 border border-[#FF6B00]/30 text-[#FF6B00] font-heading font-black text-[10px] uppercase tracking-[0.3em]">
                          Chicken Dinner
                        </span>
                        {m.matchType === 'chicken_dinner_kills' && (
                          <span className="px-3 py-1 bg-white/5 border border-white/10 text-white font-heading font-black text-[10px] uppercase tracking-[0.3em]">
                            + Kills
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-[#FF6B00]/10 border border-[#FF6B00]/20 flex items-center justify-center shrink-0">
                          <Trophy size={32} className="text-[#FF6B00] drop-shadow-[0_0_15px_rgba(255,107,0,0.5)]" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1">Match Winner</span>
                           <span
                             className="font-heading text-4xl font-black uppercase tracking-wide drop-shadow-md"
                             style={{ color: m.winnerTeamId?.color || '#fff' }}
                           >
                             {m.winnerTeamId?.name || 'Unknown'}
                           </span>
                        </div>
                        {m.winnerKills > 0 && (
                          <div className="flex flex-col items-center ml-8 px-6 py-3 bg-[#050505] border border-white/5">
                            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.2em] mb-1">Total Kills</span>
                            <div className="flex items-center gap-2 text-white">
                              <Crosshair size={20} className="text-[#FF6B00]"/>
                              <span className="font-heading font-black text-3xl">{m.winnerKills}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center shrink-0 pl-4 md:pl-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => setItemToDelete(m)}
                  className="group/btn flex items-center gap-3 text-[11px] font-heading font-black text-gray-600 hover:text-[#ff4444] uppercase tracking-[0.3em] transition-all duration-300 cursor-pointer bg-transparent outline-none border-none"
                >
                  <div className="bg-[#ff4444]/5 group-hover/btn:bg-[#ff4444]/20 p-2 rounded-sm transition-colors">
                    <Trash2 size={14} className="group-hover/btn:scale-110 group-hover/btn:rotate-12 transition-transform duration-300" />
                  </div>
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="bg-[#020202] border-t-2 border-[#7B61FF] w-full max-w-[520px] p-10 max-h-[90vh] overflow-y-auto shadow-[0_0_80px_rgba(123,97,255,0.15)]"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <p className="text-[11px] font-mono text-[#7B61FF] uppercase tracking-[0.4em] mb-2">Record Match</p>
                  <h3 className="font-heading text-4xl font-black text-white uppercase tracking-wide">Add Match Result</h3>
                </div>
                <button onClick={() => setModal(false)} className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none outline-none mt-1">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col gap-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#7B61FF] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> MATCH_ID <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        type="number"
                        value={form.matchNumber}
                        onChange={e => setForm({ ...form, matchNumber: parseInt(e.target.value) })}
                        className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#7B61FF]"
                        placeholder="> _"
                      />
                    </div>
                  </div>
                  <div>
                    <CustomSelect
                      label="Type"
                      value={form.matchType}
                      onChange={v => {
                        setForm({ ...form, matchType: v, placements: v === 'placement' ? [1,2,3,4,5].map(p => ({ teamId: '', position: p })) : [] });
                      }}
                      options={MATCH_TYPE_OPTIONS}
                      accentColor="#7B61FF"
                    />
                  </div>
                </div>

                {form.matchType !== 'placement' && (
                  <>
                    <div>
                      <CustomSelect
                        label="Winner Team"
                        value={form.winnerTeamId}
                        onChange={v => setForm({ ...form, winnerTeamId: v })}
                        options={[{ value: '', label: 'Select a team' }, ...teams.map(t => ({ value: t._id, label: `${t.name} [${t.tag}]` }))]}
                        accentColor="#7B61FF"
                        placeholder="Select a team"
                      />
                    </div>
                    {form.matchType === 'chicken_dinner_kills' && (
                      <div className="flex flex-col gap-2 group/input mt-4">
                        <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#7B61FF] transition-colors flex items-center gap-2">
                          <span className="text-gray-800">[</span> TOTAL_KILLS <span className="text-gray-800">]</span>
                        </label>
                        <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300">
                          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                          <input
                            type="number"
                            value={form.winnerKills}
                            onChange={e => setForm({ ...form, winnerKills: parseInt(e.target.value) || 0 })}
                            className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#7B61FF]"
                            placeholder="> _"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}

                {form.matchType === 'placement' && (
                  <div className="flex flex-col gap-4">
                    <label className="text-[11px] font-mono text-gray-500 uppercase tracking-[0.3em]">Top 5 Placements</label>
                    <div className="border-t border-white/5 flex flex-col">
                      {form.placements.map((p, idx) => (
                        <div key={idx} className="flex items-center gap-5 py-4 border-b border-white/5">
                          <span className="font-heading text-2xl font-black w-10 shrink-0 text-center" style={{ color: placementColor(idx) }}>
                            #{p.position}
                          </span>
                          <div className="flex-1">
                            <CustomSelect
                              value={p.teamId}
                              onChange={v => updatePlacement(idx, 'teamId', v)}
                              options={[{ value: '', label: 'Select team' }, ...teams.map(t => ({ value: t._id, label: t.name }))]}
                              accentColor={placementColor(idx)}
                              placeholder="Select team"
                            />
                          </div>
                          <span className="text-[#FF6B00] font-heading font-black text-[14px] shrink-0">
                            +{[10,9,8,7,6][idx]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={save}
                  className="mt-4 w-full py-5 text-[14px] font-heading font-black uppercase tracking-[0.3em] text-white bg-[#7B61FF] hover:bg-[#FF6B00] transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  Save Result →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <DeleteConfirm
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={executeDelete}
        title="Delete Match"
        message="Are you sure you want to delete this match record? This will affect the leaderboard."
        itemName={`Match M${itemToDelete?.matchNumber}`}
        accentColor="#ff4444"
      />
    </div>
  );
}
