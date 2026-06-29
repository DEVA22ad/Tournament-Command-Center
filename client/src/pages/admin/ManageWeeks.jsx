import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Trophy, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';
import CustomSelect from '../../components/admin/CustomSelect';
import DeleteConfirm from '../../components/admin/DeleteConfirm';
import { telemetry } from '../../components/admin/TelemetryToast';

const STATUS_OPTIONS = [
  { value: 'upcoming',  label: 'Upcoming' },
  { value: 'ongoing',   label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
];

const MATCH_TYPE_OPTIONS = [
  { value: 'chicken_dinner',       label: 'Chicken Dinner' },
  { value: 'chicken_dinner_kills', label: 'CD + Kills' },
  { value: 'placement',            label: 'Placement' },
];

export default function ManageWeeks() {
  const [weeks, setWeeks] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ seasonId: '', weekNumber: 1, trophyName: '', sponsorName: '', prizeAmount: 0, matchType: 'chicken_dinner', status: 'upcoming' });
  const [itemToDelete, setItemToDelete] = useState(null);

  const load = () => { if (selectedSeason) api.getWeeks(selectedSeason).then(setWeeks).catch(() => setWeeks([])); };
  useEffect(() => { api.getSeasons().then(d => { setSeasons(d); if (d.length > 0) setSelectedSeason(d[0]._id); }).catch(() => {}); }, []);
  useEffect(() => { load(); }, [selectedSeason]);

  const openCreate = () => { setForm({ seasonId: selectedSeason, weekNumber: weeks.length + 1, trophyName: '', sponsorName: '', prizeAmount: 0, matchType: 'chicken_dinner', status: 'upcoming' }); setModal('create'); };
  const openEdit = (w) => { setForm({ seasonId: w.seasonId?._id || selectedSeason, weekNumber: w.weekNumber, trophyName: w.trophyName, sponsorName: w.sponsorName, prizeAmount: w.prizeAmount, matchType: w.matchType, status: w.status }); setModal(w._id); };

  const save = async () => {
    try {
      if (modal === 'create') await api.createWeek(form);
      else await api.updateWeek(modal, form);
      setModal(null); load();
      telemetry.ok(`Week ${modal === 'create' ? 'deployed' : 'updated'}.`, form.trophyName || `Week ${form.weekNumber}`);
    } catch { telemetry.error('Save failed.', 'Check network or server'); }
  };
  const executeDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.deleteWeek(itemToDelete._id);
      telemetry.warn('Week removed.', itemToDelete.trophyName || `Week ${itemToDelete.weekNumber}`);
    } catch { telemetry.error('Delete failed.'); }
    setItemToDelete(null);
    load();
  };

  const statusColor = (s) => s === 'ongoing' ? '#00D084' : s === 'completed' ? '#555' : '#00E5FF';

  const matchTypeLabel = (mt) => ({ chicken_dinner: 'Chicken Dinner', chicken_dinner_kills: 'CD + Kills', placement: 'Placement' })[mt] || mt;

  return (
    <div className="flex flex-col gap-0">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 pb-12">
        <div>
          <p className="text-[11px] font-mono text-gray-500 uppercase tracking-[0.4em] mb-3 flex items-center gap-3">
            <Trophy size={14} className="text-[#00E5FF]" /> Weekly Ops
          </p>
          <h1 className="font-heading text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 tracking-tight uppercase">
            Weeks
          </h1>
        </div>
        <div className="flex items-end gap-8">
          <CustomSelect
            label="Season"
            value={selectedSeason}
            onChange={setSelectedSeason}
            options={seasons.map(s => ({ value: s._id, label: s.name }))}
            accentColor="#00E5FF"
          />
          <button
            onClick={openCreate}
            className="group flex items-center gap-4 text-[13px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-[#00E5FF] transition-colors duration-300 pb-2 border-b border-transparent hover:border-[#00E5FF]/50 cursor-pointer bg-transparent outline-none border-none"
          >
            <Plus size={20} className="text-gray-600 group-hover:text-[#00E5FF] transition-colors" />
            Add Week
          </button>
        </div>
      </div>

      {/* Weeks List */}
      <div className="border-y border-white/10 bg-[#020202]">
        <AnimatePresence>
          {weeks.length === 0 ? (
            <div className="relative py-40 flex flex-col items-center justify-center gap-6 overflow-hidden">
              {/* Giant watermark */}
              <Trophy
                size={280}
                className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                strokeWidth={0.5}
              />
              {/* Accent scan lines */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00E5FF]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00E5FF]/10 to-transparent" />

              <div className="flex flex-col items-center gap-3 relative z-10">
                <p className="text-[10px] font-mono text-[#00E5FF] uppercase tracking-[0.5em] mb-2">No Data Found</p>
                <h2 className="font-heading text-6xl font-black text-white/10 uppercase tracking-tight">
                  No Weeks
                </h2>
                <p className="text-gray-600 text-[14px] font-mono uppercase tracking-[0.3em] max-w-xs text-center leading-relaxed">
                  No weeks scheduled for this season. Add the first match week.
                </p>
              </div>

              <button
                onClick={openCreate}
                className="relative z-10 mt-4 group/add flex items-center gap-4 px-8 py-4 text-[12px] font-heading font-black uppercase tracking-[0.3em] text-black bg-[#00E5FF] hover:bg-white transition-colors duration-300 cursor-pointer border-none outline-none"
              >
                <div className="bg-black/10 group-hover/add:bg-black/20 p-1.5 rounded-sm transition-colors">
                  <Plus size={16} className="group-hover/add:rotate-90 group-hover/add:scale-125 transition-transform duration-500" />
                </div>
                Add First Week
              </button>
            </div>
          ) : weeks.map((w, i) => (
            <motion.div
              key={w._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.05 }}
              className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 px-8 py-8 border-b border-white/5 hover:bg-white/[0.015] transition-colors duration-300 overflow-hidden"
            >
              {/* Hover accent */}
              <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#00E5FF] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500 shadow-[0_0_15px_#00E5FF] z-10" />
              <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-[#00E5FF]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />
              {/* Cinematic sweeping highlight */}
              <div
                className="absolute top-0 -left-[100%] w-1/2 h-full opacity-0 group-hover:opacity-100 group-hover:left-[150%] transition-all duration-[1s] ease-out pointer-events-none z-0"
                style={{ background: `linear-gradient(90deg, transparent, #00E5FF15, transparent)`, transform: 'skewX(-20deg)' }}
              />

              <div className="flex items-center gap-8 pl-4">
                {/* Week number badge */}
                <div className="flex flex-col items-center shrink-0 w-12">
                  <span className="font-heading text-4xl font-black text-white/5 group-hover:text-[#00E5FF]/20 transition-colors duration-300">
                    {String(w.weekNumber).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-5 flex-wrap">
                    <h3 className="font-heading text-3xl font-black text-white uppercase tracking-wide">
                      {w.trophyName || `Week ${w.weekNumber}`}
                    </h3>
                    <span
                      className="text-[11px] font-mono font-black uppercase tracking-[0.3em] px-3 py-1"
                      style={{ color: statusColor(w.status), borderBottom: `1px solid ${statusColor(w.status)}40` }}
                    >
                      {w.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap text-[14px] font-mono uppercase tracking-widest">
                    <span className="text-gray-500">{w.sponsorName || 'No Sponsor'}</span>
                    <span className="text-white/10">·</span>
                    <span className="text-[#FF6B00] font-black">₹{w.prizeAmount?.toLocaleString()}</span>
                    <span className="text-white/10">·</span>
                    <span className="text-gray-500">{matchTypeLabel(w.matchType)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 shrink-0 pl-4 md:pl-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => openEdit(w)}
                  className="group/btn flex items-center gap-3 text-[11px] font-heading font-black text-gray-500 hover:text-white uppercase tracking-[0.3em] transition-all duration-300 cursor-pointer bg-transparent outline-none border-none"
                >
                  <div className="bg-white/5 group-hover/btn:bg-white/10 p-2 rounded-sm transition-colors">
                    <Pencil size={14} className="group-hover/btn:scale-110 group-hover/btn:-rotate-12 transition-transform duration-300" />
                  </div>
                  Edit
                </button>
                <button
                  onClick={() => setItemToDelete(w)}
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
              className="bg-[#020202] border-t-2 border-[#00E5FF] w-full max-w-[540px] p-10 max-h-[90vh] overflow-y-auto shadow-[0_0_80px_rgba(0,229,255,0.1)]"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <p className="text-[11px] font-mono text-[#00E5FF] uppercase tracking-[0.4em] mb-2">
                    {modal === 'create' ? 'Deploy' : 'Modify'} Week
                  </p>
                  <h3 className="font-heading text-4xl font-black text-white uppercase tracking-wide">
                    {modal === 'create' ? 'New Week' : 'Edit Week'}
                  </h3>
                </div>
                <button onClick={() => setModal(null)} className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none outline-none mt-1">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col gap-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#00E5FF] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> WEEK_ID <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#00E5FF]/40 focus-within:shadow-[0_0_20px_rgba(0,229,255,0.15)] transition-all duration-300">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00E5FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        type="number"
                        value={form.weekNumber}
                        onChange={e => setForm({ ...form, weekNumber: parseInt(e.target.value) })}
                        className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#00E5FF]"
                        placeholder="> _"
                      />
                    </div>
                  </div>
                  <div>
                    <CustomSelect
                      label="Status"
                      value={form.status}
                      onChange={v => setForm({ ...form, status: v })}
                      options={STATUS_OPTIONS}
                      accentColor="#00E5FF"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 group/input">
                  <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#00E5FF] transition-colors flex items-center gap-2">
                    <span className="text-gray-800">[</span> TROPHY_NAME <span className="text-gray-800">]</span>
                  </label>
                  <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#00E5FF]/40 focus-within:shadow-[0_0_20px_rgba(0,229,255,0.15)] transition-all duration-300">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00E5FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                    <input
                      value={form.trophyName}
                      onChange={e => setForm({ ...form, trophyName: e.target.value })}
                      className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#00E5FF] uppercase"
                      placeholder="> ENTER_TROPHY_NAME_"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 group/input">
                  <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#00E5FF] transition-colors flex items-center gap-2">
                    <span className="text-gray-800">[</span> SPONSOR_ID <span className="text-gray-800">]</span>
                  </label>
                  <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#00E5FF]/40 focus-within:shadow-[0_0_20px_rgba(0,229,255,0.15)] transition-all duration-300">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00E5FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                    <input
                      value={form.sponsorName}
                      onChange={e => setForm({ ...form, sponsorName: e.target.value })}
                      className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#00E5FF] uppercase"
                      placeholder="> ENTER_SPONSOR_"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#00E5FF] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> PRIZE_POOL_INR <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#00E5FF]/40 focus-within:shadow-[0_0_20px_rgba(0,229,255,0.15)] transition-all duration-300">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00E5FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        type="number"
                        value={form.prizeAmount}
                        onChange={e => setForm({ ...form, prizeAmount: parseInt(e.target.value) || 0 })}
                        className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#00E5FF]"
                        placeholder="> 0_"
                      />
                    </div>
                  </div>
                  <div>
                    <CustomSelect
                      label="Match Type"
                      value={form.matchType}
                      onChange={v => setForm({ ...form, matchType: v })}
                      options={MATCH_TYPE_OPTIONS}
                      accentColor="#00E5FF"
                    />
                  </div>
                </div>

                <button
                  onClick={save}
                  className="mt-4 w-full py-5 text-[14px] font-heading font-black uppercase tracking-[0.3em] text-black bg-[#00E5FF] hover:bg-white transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  Save Week →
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
        title="Delete Week"
        message="Are you sure you want to delete this week? Matches under this week will also be deleted."
        itemName={itemToDelete?.trophyName || `Week ${itemToDelete?.weekNumber}`}
        accentColor="#ff4444"
      />
    </div>
  );
}
