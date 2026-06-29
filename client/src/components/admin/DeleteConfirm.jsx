import { X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * DeleteConfirm — a brutalist, custom confirmation modal for destructive actions.
 * Replaces native browser confirm() dialogs.
 */
export default function DeleteConfirm({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  accentColor = '#ff4444',
  itemName = ''
}) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="bg-[#020202] border-t-2 w-full max-w-[480px] p-10 shadow-2xl overflow-hidden relative"
          style={{ borderColor: accentColor, boxShadow: `0 0 80px ${accentColor}20` }}
        >
          {/* Background alert watermark */}
          <AlertTriangle
            size={240}
            className="absolute -right-10 -bottom-10 opacity-5 pointer-events-none select-none -rotate-12"
            style={{ color: accentColor }}
          />

          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 flex items-center justify-center shrink-0 border"
                  style={{ backgroundColor: `${accentColor}10`, borderColor: `${accentColor}30`, color: accentColor }}
                >
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.4em] mb-1" style={{ color: accentColor }}>
                    Destructive Action
                  </p>
                  <h3 className="font-heading text-3xl font-black text-white uppercase tracking-wide">
                    {title}
                  </h3>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="text-gray-600 hover:text-white transition-colors cursor-pointer bg-transparent border-none outline-none mt-1"
              >
                <X size={24} />
              </button>
            </div>

            <div className="py-4 border-y border-white/10">
              <p className="text-gray-400 text-[15px] leading-relaxed">
                {message}
                {itemName && (
                  <span className="block mt-3 text-white font-bold text-[16px]">
                    "{itemName}"
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={onClose}
                className="flex-1 py-4 text-[13px] font-heading font-black uppercase tracking-[0.3em] text-white bg-transparent border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors duration-300 cursor-pointer outline-none"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="flex-1 py-4 text-[13px] font-heading font-black uppercase tracking-[0.3em] text-black transition-colors duration-300 cursor-pointer border-none outline-none"
                style={{ backgroundColor: accentColor, boxShadow: `0 0 20px ${accentColor}40` }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#ffffff'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = accentColor}
              >
                Confirm →
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
