import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';

/* ─────── Singleton Event Bus ─────── */
const listeners = new Set();

export function telemetry(type, message, sub = '') {
  const evt = {
    id: Math.random().toString(36).slice(2),
    type,  // 'success' | 'warn' | 'error'
    message,
    sub,
    ts: new Date(),
  };
  listeners.forEach(fn => fn(evt));
}
telemetry.ok    = (msg, sub) => telemetry('success', msg, sub);
telemetry.warn  = (msg, sub) => telemetry('warn',    msg, sub);
telemetry.error = (msg, sub) => telemetry('error',   msg, sub);

/* ─────── Config per type ─────── */
const cfg = {
  success: { color: '#00D084', icon: CheckCircle2, label: 'SYS_OK' },
  warn:    { color: '#FF6B00', icon: AlertTriangle, label: 'SYS_WARN' },
  error:   { color: '#ff4444', icon: XCircle,       label: 'SYS_ERR' },
};

/* ─────── Single Toast ─────── */
function Toast({ item, onDismiss }) {
  const { color, icon: Icon, label } = cfg[item.type];
  const hex = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0').toUpperCase();
  const tsStr = item.ts.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // auto-dismiss after 4 s
  useEffect(() => {
    const t = setTimeout(() => onDismiss(item.id), 4000);
    return () => clearTimeout(t);
  }, [item.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0,  opacity: 1 }}
      exit={{    x: 60, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="relative w-[340px] overflow-hidden bg-[#020202] border border-white/5 shadow-2xl"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
    >
      {/* Scanline shimmer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: `linear-gradient(180deg, ${color}08 0%, transparent 60%)` }}
      />

      {/* Header row */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-white/[0.04]">
        <div className="flex items-center gap-2">
          <Icon size={12} style={{ color }} />
          <span className="font-mono text-[10px] font-black uppercase tracking-[0.3em]" style={{ color }}>
            {label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[9px] text-gray-700 tracking-widest">{hex}</span>
          <span className="font-mono text-[9px] text-gray-600">{tsStr}</span>
          <button
            onClick={() => onDismiss(item.id)}
            className="text-gray-700 hover:text-white transition-colors bg-transparent border-none cursor-pointer p-0 outline-none"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <p className="font-mono text-[13px] text-white font-bold leading-snug">{item.message}</p>
        {item.sub && (
          <p className="font-mono text-[10px] text-gray-500 mt-1 uppercase tracking-widest">{item.sub}</p>
        )}
      </div>

      {/* Progress bar */}
      <motion.div
        className="h-[2px]"
        style={{ backgroundColor: color }}
        initial={{ scaleX: 1, originX: 0 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 4, ease: 'linear' }}
      />
    </motion.div>
  );
}

/* ─────── Stack Portal ─────── */
export function TelemetryToastContainer() {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    const handler = (evt) => setToasts(prev => [evt, ...prev].slice(0, 5));
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col-reverse gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <Toast item={t} onDismiss={dismiss} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
