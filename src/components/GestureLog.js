'use client';

/**
 * GestureLog
 *
 * Shows an ordered list of recent sign-language gesture detections.
 * Most recent entry is at the top.
 */
export default function GestureLog({ gestures }) {
  const isEmpty = !gestures || gestures.length === 0;

  return (
    <div
      className="caption-scroll bg-slate-50 rounded-xl border border-slate-200 p-5 min-h-[120px] max-h-[220px] overflow-y-auto"
      aria-live="polite"
      aria-label="Recognised sign gestures"
    >
      {isEmpty ? (
        <p className="text-slate-400 text-sm italic select-none">
          Detected gestures will appear here…
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {[...gestures].reverse().map((g, i) => (
            <li
              key={i}
              className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full"
            >
              <svg className="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M10.05 4.575a1.575 1.575 0 10-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 013.15 0v1.5m-3.15 0h3.15M6.9 7.575a1.575 1.575 0 10-3.15 0v8.175a6.75 6.75 0 006.75 6.75h2.018a5.25 5.25 0 003.712-1.538l1.732-1.732a5.25 5.25 0 001.538-3.712l-.001-1.5a3.75 3.75 0 10-7.5 0m0 0v2.25" />
              </svg>
              {g.label}
              <span className="text-blue-500 text-xs opacity-70">{g.time}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
