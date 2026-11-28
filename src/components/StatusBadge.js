'use client';

/**
 * StatusBadge
 * A small indicator pill showing whether a device is active or inactive.
 */
export default function StatusBadge({ active, label }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
        active
          ? 'bg-green-100 text-green-700'
          : 'bg-slate-100 text-slate-500'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          active ? 'bg-green-500 pulse-dot' : 'bg-slate-400'
        }`}
      />
      {label}
    </div>
  );
}
