import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Calendar } from 'lucide-react';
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

export default function ManageSeasons() {
  const [seasons, setSeasons] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', totalWeeks: 8, status: 'upcoming' });
  const [itemToDelete, setItemToDelete] = useState(null);

  const load = () => api.getSeasons().then(setSeasons).catch(() => {});
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm({ name: '', description: '', totalWeeks: 8, status: 'upcoming' }); setModal('create'); };
  const openEdit = (s) => { setForm({ name: s.name, description: s.description, totalWeeks: s.totalWeeks, status: s.status }); setModal(s._id); };

  const save = async () => {
    try {
      if (modal === 'create') await api.createSeason(form);
      else await api.updateSeason(modal, form);
      setModal(null); load();
      telemetry.ok(`Season ${modal === 'create' ? 'deployed' : 'updated'}.`, form.name);
    } catch { telemetry.error('Save failed.', 'Check network or server'); }
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.deleteSeason(itemToDelete._id);
      telemetry.warn('Season removed.', itemToDelete.name);
    } catch { telemetry.error('Delete failed.'); }
    setItemToDelete(null);
    load();
  };

  const statusColor = (s) => s === 'ongoing' ? '#00D084' : s === 'completed' ? '#555' : '#FF6B00';

  return (
    <div className="flex flex-col gap-0">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 pb-12">
        <div>
          <p className="text-[11px] font-mono text-gray-500 uppercase tracking-[0.4em] mb-3 flex items-center gap-3">
            <Calendar size={14} className="text-[#FF6B00]" /> Season Intel
          </p>
          <h1 className="font-heading text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 tracking-tight uppercase">
            Seasons
          </h1>
        </div>
        <button
          onClick={openCreate}
          className="group flex items-center gap-4 text-[13px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-[#FF6B00] transition-colors duration-300 pb-2 border-b border-transparent hover:border-[#FF6B00]/50 cursor-pointer bg-transparent outline-none"
        >
          <Plus size={20} className="text-gray-600 group-hover:text-[#FF6B00] transition-colors" />
          New Season
        </button>
      </div>

      {/* Seasons List */}
      <div className="border-y border-white/10 bg-[#020202]">
        <AnimatePresence>
          {seasons.length === 0 ? (
            <div className="relative py-40 flex flex-col items-center justify-center gap-6 overflow-hidden">
              {/* Giant watermark */}
              <Calendar
                size={280}
                className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                strokeWidth={0.5}
              />
              {/* Accent scan line */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF6B00]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF6B00]/10 to-transparent" />

              <div className="flex flex-col items-center gap-3 relative z-10">
                <p className="text-[10px] font-mono text-[#FF6B00] uppercase tracking-[0.5em] mb-2">No Data Found</p>
                <h2 className="font-heading text-6xl font-black text-white/10 uppercase tracking-tight">
                  No Seasons
                </h2>
                <p className="text-gray-600 text-[14px] font-mono uppercase tracking-[0.3em] max-w-xs text-center leading-relaxed">
                  The competition hasn&apos;t started yet. Deploy the first season to begin.
                </p>
              </div>

              <button
                onClick={openCreate}
                className="relative z-10 mt-4 group/add flex items-center gap-4 px-8 py-4 text-[12px] font-heading font-black uppercase tracking-[0.3em] text-black bg-[#FF6B00] hover:bg-white transition-colors duration-300 cursor-pointer border-none outline-none"
              >
                <div className="bg-black/10 group-hover/add:bg-black/20 p-1.5 rounded-sm transition-colors">
                  <Plus size={16} className="group-hover/add:rotate-90 group-hover/add:scale-125 transition-transform duration-500" />
                </div>
                Deploy First Season
              </button>
            </div>
          ) : seasons.map((s, i) => (
            <motion.div
              key={s._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.05 }}
              className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 px-8 py-8 border-b border-white/5 hover:bg-white/[0.015] transition-colors duration-300 overflow-hidden"
            >
              {/* Hover glow */}
              <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF6B00] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500 shadow-[0_0_15px_#FF6B00] z-10" />
              <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-[#FF6B00]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />
              {/* Cinematic sweeping highlight */}
              <div
                className="absolute top-0 -left-[100%] w-1/2 h-full opacity-0 group-hover:opacity-100 group-hover:left-[150%] transition-all duration-[1s] ease-out pointer-events-none z-0"
                style={{ background: `linear-gradient(90deg, transparent, #FF6B0015, transparent)`, transform: 'skewX(-20deg)' }}
              />

              <div className="flex items-center gap-8 pl-4">
                {/* Index number */}
                <span className="font-heading text-5xl font-black text-white/5 group-hover:text-white/10 transition-colors duration-300 w-12 shrink-0 select-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-5 flex-wrap">
                    <h3 className="font-heading text-3xl font-black text-white uppercase tracking-wide">
                      {s.name}
                    </h3>
                    <span
                      className="text-[11px] font-mono font-black uppercase tracking-[0.3em] px-3 py-1"
                      style={{ color: statusColor(s.status), borderBottom: `1px solid ${statusColor(s.status)}40` }}
                    >
                      {s.status}
                    </span>
                  </div>
                  {s.description && (
                    <p className="text-gray-500 text-[15px] tracking-wide leading-relaxed max-w-lg">{s.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[#00E5FF] text-[14px] font-mono font-black tracking-widest">
                      {s.weeks?.length || 0}
                    </span>
                    <span className="text-gray-600 text-[13px] font-mono uppercase tracking-widest">
                      / {s.totalWeeks} weeks configured
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 shrink-0 pl-4 md:pl-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => openEdit(s)}
                  className="group/btn flex items-center gap-3 text-[11px] font-heading font-black text-gray-500 hover:text-white uppercase tracking-[0.3em] transition-all duration-300 cursor-pointer bg-transparent outline-none border-none"
                >
                  <div className="bg-white/5 group-hover/btn:bg-white/10 p-2 rounded-sm transition-colors">
                    <Pencil size={14} className="group-hover/btn:scale-110 group-hover/btn:-rotate-12 transition-transform duration-300" />
                  </div>
                  Edit
                </button>
                <button
                  onClick={() => setItemToDelete(s)}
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
              className="bg-[#020202] border-t-2 border-[#FF6B00] w-full max-w-[520px] p-10 shadow-[0_0_80px_rgba(255,107,0,0.15)]"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <p className="text-[11px] font-mono text-[#FF6B00] uppercase tracking-[0.4em] mb-2">
                    {modal === 'create' ? 'Deploy' : 'Modify'} Season
                  </p>
                  <h3 className="font-heading text-4xl font-black text-white uppercase tracking-wide">
                    {modal === 'create' ? 'New Season' : 'Edit Season'}
                  </h3>
                </div>
                <button onClick={() => setModal(null)} className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none outline-none mt-1">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-2 group/input">
                  <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#FF6B00] transition-colors flex items-center gap-2">
                    <span className="text-gray-800">[</span> SEASON_NAME <span className="text-gray-800">]</span>
                  </label>
                  <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#FF6B00]/40 focus-within:shadow-[0_0_20px_rgba(255,107,0,0.15)] transition-all duration-300">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#FF6B00] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                    <input
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#FF6B00] uppercase"
                      placeholder="> ENTER_SEASON_NAME_"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 group/input">
                  <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#FF6B00] transition-colors flex items-center gap-2">
                    <span className="text-gray-800">[</span> DESCRIPTION <span className="text-gray-800">]</span>
                  </label>
                  <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#FF6B00]/40 focus-within:shadow-[0_0_20px_rgba(255,107,0,0.15)] transition-all duration-300">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#FF6B00] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                    <textarea
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}
                      className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#FF6B00] resize-none min-h-[80px]"
                      placeholder="> ENTER_DESCRIPTION_"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#FF6B00] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> TOTAL_WEEKS <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#FF6B00]/40 focus-within:shadow-[0_0_20px_rgba(255,107,0,0.15)] transition-all duration-300">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#FF6B00] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        type="number"
                        value={form.totalWeeks}
                        onChange={e => setForm({ ...form, totalWeeks: parseInt(e.target.value) })}
                        className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#FF6B00]"
                        placeholder="> 0_"
                      />
                    </div>
                  </div>
                  <div>
                    <CustomSelect
                      label="Status"
                      value={form.status}
                      onChange={v => setForm({ ...form, status: v })}
                      options={STATUS_OPTIONS}
                      accentColor="#FF6B00"
                    />
                  </div>
                </div>

                <button
                  onClick={save}
                  className="mt-4 w-full py-5 text-[14px] font-heading font-black uppercase tracking-[0.3em] text-black bg-[#FF6B00] hover:bg-white transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  Save Season →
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
        title="Delete Season"
        message="Are you sure you want to delete this season and all its data?"
        itemName={itemToDelete?.name}
        accentColor="#ff4444"
      />
    </div>
  );
}
