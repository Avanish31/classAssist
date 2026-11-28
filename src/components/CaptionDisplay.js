'use client';

/**
 * CaptionDisplay
 *
 * Shows the running speech transcript.
 * Separates finalised text from the still-being-spoken interim text
 * (shown in a lighter colour with a blinking cursor).
 */
export default function CaptionDisplay({ finalText, interimText, placeholder }) {
  const isEmpty = !finalText && !interimText;

  return (
    <div
      className="caption-scroll bg-slate-50 rounded-xl border border-slate-200 p-5 min-h-[160px] max-h-[300px] overflow-y-auto"
      aria-live="polite"
      aria-label="Speech captions"
    >
      {isEmpty ? (
        <p className="text-slate-400 text-base italic select-none">
          {placeholder || 'Captions will appear here…'}
        </p>
      ) : (
        <p className="text-slate-900 text-lg leading-relaxed">
          {finalText}
          {interimText && (
            <span className={`text-blue-400 ${finalText ? '' : 'cursor-blink'}`}>
              {interimText}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
