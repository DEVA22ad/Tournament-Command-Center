import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * CustomSelect — replaces native <select> elements in the Admin Panel.
 *
 * Props:
 *  value       — the currently selected value (string)
 *  onChange    — callback(value: string) when a new option is selected
 *  options     — array of { value: string, label: string }
 *  accentColor — hex string for the neon accent (default '#FF6B00')
 *  placeholder — string shown when value is '' (optional)
 *  label       — optional label above the trigger
 *  className   — extra class on the root wrapper
 */
export default function CustomSelect({
  value,
  onChange,
  options = [],
  accentColor = '#FF6B00',
  placeholder = 'Select…',
  label,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const selected = options.find(o => o.value === value);
  const displayLabel = selected ? selected.label : placeholder;

  return (
    <div ref={ref} className={`relative flex flex-col gap-2 ${className}`}>
      {label && (
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.3em]">{label}</span>
      )}

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between gap-4 py-3 text-left outline-none cursor-pointer bg-transparent border-none border-b group transition-colors duration-300"
        style={{ borderBottom: `1px solid ${open ? accentColor + '80' : 'rgba(255,255,255,0.1)'}` }}
      >
        <span
          className="text-[14px] font-bold uppercase tracking-widest truncate transition-colors duration-300"
          style={{ color: open || selected ? '#ffffff' : '#6b7280', fontFamily: 'inherit' }}
        >
          {displayLabel}
        </span>
        <ChevronDown
          size={16}
          className="shrink-0 transition-transform duration-300 text-gray-600"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            color: open ? accentColor : undefined,
          }}
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          className="absolute top-full left-0 right-0 z-[200] mt-1 overflow-hidden"
          style={{
            backgroundColor: '#010101',
            borderTop: `2px solid ${accentColor}`,
            boxShadow: `0 20px 60px rgba(0,0,0,0.8), 0 0 30px ${accentColor}20`,
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer border-none outline-none border-b border-white/5 last:border-0 group transition-colors duration-150"
                style={{
                  backgroundColor: isSelected ? accentColor + '15' : 'transparent',
                }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = accentColor + '10'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = isSelected ? accentColor + '15' : 'transparent'; }}
              >
                <span
                  className="text-[13px] font-bold uppercase tracking-widest transition-colors duration-150"
                  style={{ color: isSelected ? accentColor : '#9ca3af' }}
                >
                  {opt.label}
                </span>
                {isSelected && (
                  <Check size={14} style={{ color: accentColor }} className="shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
