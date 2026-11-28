'use client';

import { forwardRef } from 'react';

/**
 * WebcamView
 *
 * Displays the live webcam video feed or a camera-off placeholder.
 * The video element ref is forwarded from the parent so the camera
 * hook can assign `srcObject` directly.
 */
const WebcamView = forwardRef(function WebcamView({ isCameraOn, isLoading }, ref) {
  return (
    <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center">
      {/* Video element — always mounted so the ref is always available */}
      <video
        ref={ref}
        className={`w-full h-full object-cover ${isCameraOn ? 'opacity-100' : 'opacity-0'}`}
        autoPlay
        playsInline
        muted
        aria-label="Webcam feed"
      />

      {/* Overlay when camera is off */}
      {!isCameraOn && !isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400 select-none">
          <svg className="w-12 h-12 opacity-40" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
          </svg>
          <p className="text-sm">Camera is off</p>
        </div>
      )}

      {/* Loading spinner */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300">
          <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm">Starting camera…</p>
        </div>
      )}

      {/* Live indicator */}
      {isCameraOn && (
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-red-500 pulse-dot" />
          LIVE
        </div>
      )}
    </div>
  );
});

export default WebcamView;
