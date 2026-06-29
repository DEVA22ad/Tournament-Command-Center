import { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Search, Users, Image as ImageIcon, TrendingUp, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api';
import DeleteConfirm from '../../components/admin/DeleteConfirm';
import { telemetry } from '../../components/admin/TelemetryToast';

export default function ManageTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', tag: '', color: '#FF6B00' });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const dropRef = useRef(null);

  const load = () => {
    setLoading(true);
    api.getTeams().then(d => { setTeams(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm({ name: '', tag: '', color: '#FF6B00' }); setLogoFile(null); setLogoPreview(null); setModal('create'); };
  const openEdit = (t) => { setForm({ name: t.name, tag: t.tag, color: t.color }); setLogoFile(null); setLogoPreview(null); setModal(t._id); };

  const handleFileDrop = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = e => setLogoPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('tag', form.tag);
    fd.append('color', form.color);
    if (logoFile) fd.append('logo', logoFile);
    try {
      if (modal === 'create') await api.createTeam(fd);
      else await api.updateTeam(modal, fd);
      setModal(null); load();
      telemetry.ok(`Team ${modal === 'create' ? 'deployed' : 'updated'}.`, `[${form.tag}] ${form.name}`);
    } catch { telemetry.error('Save failed.', 'Check network or server'); }
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.deleteTeam(itemToDelete._id);
      telemetry.warn(`Team removed.`, `[${itemToDelete.tag}] ${itemToDelete.name}`);
    } catch { telemetry.error('Delete failed.'); }
    setItemToDelete(null);
    load();
  };

  const filteredTeams = useMemo(() => {
    return teams.filter(t =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tag.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [teams, searchQuery]);

  const stats = {
    total: teams.length,
    withLogo: teams.filter(t => t.logo).length,
    missingLogo: teams.filter(t => !t.logo).length,
  };

  return (
    <div className="flex flex-col gap-0">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 pb-12">
        <div>
          <p className="text-[11px] font-mono text-gray-500 uppercase tracking-[0.4em] mb-3 flex items-center gap-3">
            <Users size={14} className="text-[#7B61FF]" /> Team Roster
          </p>
          <h1 className="font-heading text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30 tracking-tight uppercase">
            Teams
          </h1>
        </div>
        <button
          onClick={openCreate}
          className="group flex items-center gap-4 text-[13px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-[#7B61FF] transition-colors duration-300 pb-2 border-b border-transparent hover:border-[#7B61FF]/50 cursor-pointer bg-transparent outline-none border-none"
        >
          <Plus size={20} className="text-gray-600 group-hover:text-[#7B61FF] transition-colors" />
          Add Team
        </button>
      </div>

      {/* Stat Row */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 bg-[#020202] mb-0">
        {[
          { label: 'Total Teams', value: stats.total, icon: Users, color: '#7B61FF' },
          { label: 'Fully Branded', value: stats.withLogo, icon: ImageIcon, color: '#00D084' },
          { label: 'Missing Logos', value: stats.missingLogo, icon: TrendingUp, color: '#ff4444' },
        ].map((s) => (
          <div key={s.label} className="group relative px-8 py-8 overflow-hidden">
            <div className="absolute bottom-0 left-0 w-0 h-[2px] group-hover:w-full transition-all duration-700" style={{ backgroundColor: s.color }} />
            <div className="flex items-start justify-between mb-6">
              <div className="flex flex-col gap-1">
                <span className="text-gray-600 text-[10px] font-bold uppercase tracking-[0.3em]">{s.label}</span>
              </div>
              <s.icon size={20} className="text-gray-700 group-hover:transition-colors duration-300" style={{ color: s.color + '40' }} />
            </div>
            <p className="font-heading text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/30">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-4 px-8 py-5 border-b border-white/10 bg-[#020202]">
        <Search size={18} className="text-gray-600 shrink-0" />
        <input
          type="text"
          placeholder="Search teams by name or tag..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent border-none text-[14px] font-medium text-white outline-none placeholder:text-gray-700 font-mono"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Teams List */}
      <div className="border-b border-white/10 bg-[#020202]">
        {loading ? (
          /* ── Cinematic Loading ── */
          <div className="flex flex-col gap-0">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="relative flex items-center gap-8 px-8 py-8 border-b border-white/5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#7B61FF]/[0.015] to-transparent animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF]/20 animate-pulse" />
                <div className="w-14 h-14 bg-white/[0.03] border border-white/5 shrink-0 animate-pulse" />
                <div className="flex flex-col gap-2 flex-1">
                  <div className="h-3 w-40 bg-white/[0.04] animate-pulse" />
                  <div className="h-2 w-24 bg-white/[0.02] animate-pulse" />
                </div>
                <div className="font-mono text-[10px] text-[#7B61FF]/40 uppercase tracking-[0.4em] animate-pulse">
                  {['SYNCING...', 'LOADING...', 'FETCHING...'][i]}
                </div>
              </div>
            ))}
          </div>
        ) : (
        <AnimatePresence>
          {filteredTeams.length === 0 ? (
            <div className="relative py-40 flex flex-col items-center justify-center gap-6 overflow-hidden">
              {/* Giant watermark */}
              <Users
                size={280}
                className="absolute text-white/[0.02] -rotate-12 pointer-events-none select-none"
                strokeWidth={0.5}
              />
              {/* Accent scan lines */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#7B61FF]/10 to-transparent" />

              <div className="flex flex-col items-center gap-3 relative z-10">
                <p className="text-[10px] font-mono text-[#7B61FF] uppercase tracking-[0.5em] mb-2">
                  {searchQuery ? 'Search Result' : 'No Data Found'}
                </p>
                <h2 className="font-heading text-6xl font-black text-white/10 uppercase tracking-tight">
                  {searchQuery ? '0 Results' : 'No Teams'}
                </h2>
                <p className="text-gray-600 text-[14px] font-mono uppercase tracking-[0.3em] max-w-xs text-center leading-relaxed">
                  {searchQuery
                    ? `No teams match "${searchQuery}". Try a different name or tag.`
                    : 'The roster is empty. Register the first competing team.'}
                </p>
              </div>

              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="relative z-10 mt-4 flex items-center gap-3 px-8 py-4 text-[12px] font-heading font-black uppercase tracking-[0.3em] text-white border border-white/10 hover:border-[#7B61FF] hover:text-[#7B61FF] transition-colors duration-300 cursor-pointer bg-transparent outline-none"
                >
                  <X size={18} /> Clear Search
                </button>
              ) : (
                <button
                  onClick={openCreate}
                  className="relative z-10 mt-4 group/add flex items-center gap-4 px-8 py-4 text-[12px] font-heading font-black uppercase tracking-[0.3em] text-white bg-[#7B61FF] hover:bg-[#FF6B00] transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  <div className="bg-white/10 group-hover/add:bg-white/20 p-1.5 rounded-sm transition-colors">
                    <Plus size={16} className="group-hover/add:rotate-90 group-hover/add:scale-125 transition-transform duration-500" />
                  </div>
                  Register First Team
                </button>
              )}
            </div>
          ) : filteredTeams.map((t, i) => (
            <motion.div
              key={t._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.04 }}
              className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 px-8 py-7 border-b border-white/5 hover:bg-white/[0.015] transition-colors duration-300 overflow-hidden"
            >
              {/* Team brand color accent bar */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[3px] scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-500 z-10"
                style={{ backgroundColor: t.color, boxShadow: `0 0 15px ${t.color}80` }}
              />
              <div
                className="absolute top-0 right-0 w-[30%] h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
                style={{ background: `linear-gradient(to left, ${t.color}08, transparent)` }}
              />
              {/* Cinematic sweeping highlight */}
              <div
                className="absolute top-0 -left-[100%] w-1/2 h-full opacity-0 group-hover:opacity-100 group-hover:left-[150%] transition-all duration-[1s] ease-out pointer-events-none z-0"
                style={{ background: `linear-gradient(90deg, transparent, ${t.color}15, transparent)`, transform: 'skewX(-20deg)' }}
              />

              <div className="flex items-center gap-6 pl-4">
                {/* Logo / Initials */}
                {t.logo ? (
                  <img
                    src={`http://localhost:5000${t.logo}`}
                    alt={t.name}
                    className="w-14 h-14 object-cover shrink-0"
                    style={{ border: `2px solid ${t.color}40` }}
                  />
                ) : (
                  <div
                    className="w-14 h-14 flex items-center justify-center font-heading text-lg font-black shrink-0"
                    style={{ backgroundColor: t.color + '15', color: t.color, border: `1px solid ${t.color}30` }}
                  >
                    {t.tag.substring(0, 2)}
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-4">
                    <h3 className="font-heading text-3xl font-black text-white uppercase tracking-wide">
                      {t.name}
                    </h3>
                    <span
                      className="text-[11px] font-mono font-black uppercase tracking-[0.3em] px-2 py-0.5"
                      style={{ color: t.color, backgroundColor: t.color + '15' }}
                    >
                      {t.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: t.color, boxShadow: `0 0 6px ${t.color}` }}
                    />
                    <span className="text-gray-500 text-[13px] font-mono uppercase tracking-widest">{t.color}</span>
                    {!t.logo && (
                      <span className="text-[#ff4444] text-[12px] font-mono uppercase tracking-widest">· No logo</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 shrink-0 pl-4 md:pl-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => openEdit(t)}
                  className="group/btn flex items-center gap-3 text-[11px] font-heading font-black text-gray-500 hover:text-white uppercase tracking-[0.3em] transition-all duration-300 cursor-pointer bg-transparent outline-none border-none"
                >
                  <div className="bg-white/5 group-hover/btn:bg-white/10 p-2 rounded-sm transition-colors">
                    <Pencil size={14} className="group-hover/btn:scale-110 group-hover/btn:-rotate-12 transition-transform duration-300" />
                  </div>
                  Edit
                </button>
                <button
                  onClick={() => setItemToDelete(t)}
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
        )}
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
                  <p className="text-[11px] font-mono text-[#7B61FF] uppercase tracking-[0.4em] mb-2">
                    {modal === 'create' ? 'Register' : 'Modify'} Team
                  </p>
                  <h3 className="font-heading text-4xl font-black text-white uppercase tracking-wide">
                    {modal === 'create' ? 'New Team' : 'Edit Team'}
                  </h3>
                </div>
                <button onClick={() => setModal(null)} className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none outline-none mt-1">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-2 group/input">
                  <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#7B61FF] transition-colors flex items-center gap-2">
                    <span className="text-gray-800">[</span> TEAM_NAME <span className="text-gray-800">]</span>
                  </label>
                  <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                    <input
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#7B61FF] uppercase"
                      placeholder="> ENTER_NAME_"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#7B61FF] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> TAG <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        value={form.tag}
                        onChange={e => setForm({ ...form, tag: e.target.value })}
                        className="w-full bg-transparent p-4 pl-5 text-white text-[15px] font-mono outline-none placeholder:text-white/10 caret-[#7B61FF] uppercase"
                        placeholder="> _"
                        maxLength={4}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 group/input">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] group-focus-within/input:text-[#7B61FF] transition-colors flex items-center gap-2">
                      <span className="text-gray-800">[</span> BRAND_HEX <span className="text-gray-800">]</span>
                    </label>
                    <div className="relative flex items-center gap-4 bg-[#050505] border border-white/5 focus-within:border-[#7B61FF]/40 focus-within:shadow-[0_0_20px_rgba(123,97,255,0.15)] transition-all duration-300 p-3 pl-5">
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#7B61FF] scale-y-0 group-focus-within/input:scale-y-100 transition-transform origin-bottom duration-300 z-10" />
                      <input
                        type="color"
                        value={form.color}
                        onChange={e => setForm({ ...form, color: e.target.value })}
                        className="w-8 h-8 p-0 border-0 bg-transparent rounded-full cursor-pointer shrink-0"
                      />
                      <input
                        value={form.color}
                        onChange={e => setForm({ ...form, color: e.target.value })}
                        className="flex-1 bg-transparent border-none text-white text-[15px] outline-none font-mono uppercase font-bold caret-[#7B61FF]"
                        placeholder="> #HEX_"
                      />
                    </div>
                  </div>
                </div>

                  {/* ── Data Uplink Zone ── */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-mono text-gray-600 uppercase tracking-[0.3em] flex items-center gap-2">
                      <span className="text-gray-800">[</span> VISUAL_UPLINK <span className="text-gray-800">]</span>
                    </label>
                    <label
                      className={`relative block cursor-pointer overflow-hidden transition-all duration-300 ${dragOver ? 'border-[#7B61FF]' : 'border-white/10 hover:border-[#7B61FF]/40'} border bg-[#050505]`}
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={e => { e.preventDefault(); setDragOver(false); handleFileDrop(e.dataTransfer.files[0]); }}
                    >
                      {/* Grid overlay */}
                      <div className="absolute inset-0 pointer-events-none opacity-20"
                        style={{ backgroundImage: 'linear-gradient(rgba(123,97,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(123,97,255,0.15) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

                      {/* Scanning laser */}
                      <motion.div
                        className="absolute left-0 right-0 h-[1px] pointer-events-none"
                        style={{ background: 'linear-gradient(90deg, transparent, #7B61FF, transparent)' }}
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 3, ease: 'linear', repeat: Infinity }}
                      />
                      {/* Corner accents */}
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#7B61FF]/60" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#7B61FF]/60" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#7B61FF]/60" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#7B61FF]/60" />

                      <div className="relative z-10 flex flex-col items-center justify-center py-8 gap-3">
                        {logoPreview ? (
                          <div className="flex flex-col items-center gap-3">
                            <img src={logoPreview} alt="preview" className="w-20 h-20 object-contain border border-[#7B61FF]/30" style={{ filter: `drop-shadow(0 0 12px ${form.color}80)` }} />
                            <span className="font-mono text-[10px] text-[#7B61FF] uppercase tracking-widest">UPLINK_SUCCESS — {logoFile?.name}</span>
                          </div>
                        ) : (
                          <>
                            <div className={`w-12 h-12 border flex items-center justify-center transition-colors duration-300 ${dragOver ? 'border-[#7B61FF] bg-[#7B61FF]/10' : 'border-white/10 bg-white/[0.02]'}`}>
                              <Zap size={22} className={`transition-colors duration-300 ${dragOver ? 'text-[#7B61FF]' : 'text-gray-600'}`} />
                            </div>
                            <div className="text-center">
                              <p className="font-mono text-[11px] text-white font-bold uppercase tracking-[0.2em]">
                                {dragOver ? 'RELEASE TO UPLINK' : 'DRAG & DROP ASSET'}
                              </p>
                              <p className="font-mono text-[9px] text-gray-600 uppercase tracking-widest mt-1">PNG / JPG · MAX 2MB</p>
                            </div>
                          </>
                        )}
                      </div>
                      <input type="file" accept="image/*" onChange={e => handleFileDrop(e.target.files[0])} className="hidden" />
                    </label>
                    {logoPreview && (
                      <button onClick={() => { setLogoFile(null); setLogoPreview(null); }} className="font-mono text-[9px] text-gray-600 hover:text-[#ff4444] uppercase tracking-widest text-left transition-colors cursor-pointer bg-transparent border-none outline-none">
                        × CLEAR UPLINK
                      </button>
                    )}
                  </div>

                <button
                  onClick={save}
                  className="mt-4 w-full py-5 text-[14px] font-heading font-black uppercase tracking-[0.3em] text-white bg-[#7B61FF] hover:bg-[#FF6B00] transition-colors duration-300 cursor-pointer border-none outline-none"
                >
                  Save Team →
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
        title="Delete Team"
        message="Are you sure you want to delete this team? All their placement records will be orphaned."
        itemName={itemToDelete?.name}
        accentColor="#ff4444"
      />
    </div>
  );
}
