'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import ErrorBanner from '@/components/ErrorBanner';
import CaptionDisplay from '@/components/CaptionDisplay';
import WebcamView from '@/components/WebcamView';
import GestureLog from '@/components/GestureLog';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useCamera, SUPPORTED_GESTURES } from '@/hooks/useCamera';
import { useAuth } from '@/context/AuthContext';

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatTime(d) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ─── component ────────────────────────────────────────────────────────────────

export default function ClassroomPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  // Speech state
  const [finalCaption,   setFinalCaption]   = useState('');
  const [interimCaption, setInterimCaption] = useState('');
  const [speechError,    setSpeechError]    = useState(null);

  // Camera / gesture state
  const videoRef   = useRef(null);
  const [gestures, setGestures] = useState([]);
  const [camError,  setCamError] = useState(null);

  // ── speech recognition ────────────────────────────────────────────────────
  const handleCaption = useCallback(({ type, text }) => {
    if (type === 'final') {
      setFinalCaption((prev) => prev + text);
      setInterimCaption('');
    } else {
      setInterimCaption(text);
    }
  }, []);

  const {
    isListening,
    isSupported: speechSupported,
    error: srError,
    startListening,
    stopListening,
  } = useSpeechRecognition(handleCaption);

  // Surface speech errors
  const activeSpeechError = srError || speechError;

  // ── camera / gesture recognition ─────────────────────────────────────────
  const handleGesture = useCallback((label) => {
    setGestures((prev) => [...prev, { label, time: formatTime(new Date()) }]);
  }, []);

  const {
    isCameraOn,
    isLoading: camLoading,
    error: cameraHookError,
    startCamera,
    stopCamera,
  } = useCamera(videoRef, handleGesture);

  const activeCamError = cameraHookError || camError;

  // ── clear ─────────────────────────────────────────────────────────────────
  const handleClear = () => {
    setFinalCaption('');
    setInterimCaption('');
    setGestures([]);
  };

  // ── mic toggle ────────────────────────────────────────────────────────────
  const toggleMic = () => {
    setSpeechError(null);
    if (isListening) {
      stopListening();
    } else {
      if (!speechSupported) {
        setSpeechError(
          'Speech recognition is not supported in this browser. Try Chrome or Edge on desktop.'
        );
        return;
      }
      startListening();
    }
  };

  // ── camera toggle ─────────────────────────────────────────────────────────
  const toggleCamera = () => {
    setCamError(null);
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  // ─── render ───────────────────────────────────────────────────────────────
  if (authLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FAF9FC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-sm text-[#534861]">Checking session…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9FC] text-[#241A37]">
      <Navbar />

      {/* Page header */}
      <div className="bg-[#FFFFFF] border-b border-[#E1DBE9]">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#241A37]">Classroom Dashboard</h1>
            <p className="text-sm text-[#534861] mt-0.5">
              Real-time speech captions &amp; sign-language gesture recognition
            </p>
          </div>

          {/* Status badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge active={isListening} label={isListening ? 'Mic Active' : 'Mic Off'} />
            <StatusBadge active={isCameraOn}  label={isCameraOn  ? 'Camera Active' : 'Camera Off'} />
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 min-h-[38px] rounded-[10px] border border-[#E1DBE9] text-[#534861] hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-[1184px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Error banners */}
        <div className="space-y-3 mb-6">
          <ErrorBanner message={activeSpeechError} onDismiss={() => setSpeechError(null)} />
          <ErrorBanner message={activeCamError}    onDismiss={() => setCamError(null)} />
          {!speechSupported && !activeSpeechError && (
            <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-4 py-3 text-sm">
              ⚠️ Your browser does not support the Web Speech API. Speech-to-text is unavailable.
              For best results, use <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> on desktop.
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">

          {/* ── LEFT COLUMN ── Speech Captions ─────────────────────────── */}
          <section className="bg-[#FFFFFF] rounded-xl shadow-sm border border-[#E1DBE9] p-6 flex flex-col gap-5">
            {/* Section header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#EDE5FF] flex items-center justify-center">
                  <svg className="w-4 h-4 text-[#231334]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h2 className="font-semibold text-[#241A37]">Speech Captions</h2>
              </div>
              {(finalCaption || interimCaption) && (
                <button
                  onClick={() => { setFinalCaption(''); setInterimCaption(''); }}
                  className="text-xs text-[#534861] hover:text-red-600 transition-colors"
                  aria-label="Clear speech captions"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Caption output */}
            <CaptionDisplay
              finalText={finalCaption}
              interimText={interimCaption}
              placeholder={
                speechSupported
                  ? 'Press the microphone button to start transcribing…'
                  : 'Speech recognition not supported in this browser.'
              }
            />

            {/* Mic control */}
            <div className="flex items-center gap-4">
              <button
                onClick={toggleMic}
                disabled={!speechSupported}
                className={`flex items-center gap-2 font-semibold px-5 min-h-[44px] rounded-[10px] transition-colors text-sm
                  ${isListening
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : speechSupported
                      ? 'bg-[#231334] hover:bg-[#341f4c] text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
              >
                {isListening ? (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
                    </svg>
                    Stop Listening
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                    </svg>
                    Start Listening
                  </>
                )}
              </button>

              {isListening && (
                <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                  <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot" />
                  Recording…
                </span>
              )}
            </div>

            {/* Hint */}
            <p className="text-xs text-slate-400 leading-relaxed">
              Uses your browser&apos;s built-in Web Speech API. Final text appears in black;
              interim (live) text appears in blue.
            </p>
          </section>

          {/* ── RIGHT COLUMN ── Sign Recognition ───────────────────────── */}
          <section className="bg-[#FFFFFF] rounded-xl shadow-sm border border-[#E1DBE9] p-6 flex flex-col gap-5">
            {/* Section header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#EDE5FF] flex items-center justify-center">
                  <svg className="w-4 h-4 text-[#231334]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                  </svg>
                </div>
                <h2 className="font-semibold text-[#241A37]">Sign Recognition</h2>
              </div>
              {gestures.length > 0 && (
                <button
                  onClick={() => setGestures([])}
                  className="text-xs text-[#534861] hover:text-red-600 transition-colors"
                  aria-label="Clear gesture log"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Webcam feed */}
            <WebcamView ref={videoRef} isCameraOn={isCameraOn} isLoading={camLoading} />

            {/* Camera toggle */}
            <div className="flex items-center gap-4">
              <button
                onClick={toggleCamera}
                disabled={camLoading}
                className={`flex items-center gap-2 font-semibold px-5 min-h-[44px] rounded-[10px] transition-colors text-sm
                  ${isCameraOn
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : camLoading
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-[#231334] hover:bg-[#341f4c] text-white'
                  }`}
                aria-label={isCameraOn ? 'Stop camera' : 'Start camera'}
              >
                {camLoading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Starting…
                  </>
                ) : isCameraOn ? (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
                    </svg>
                    Stop Camera
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    </svg>
                    Enable Camera
                  </>
                )}
              </button>

              {isCameraOn && (
                <span className="flex items-center gap-1.5 text-sm text-purple-600 font-medium">
                  <span className="w-2 h-2 rounded-full bg-purple-500 pulse-dot" />
                  Analysing…
                </span>
              )}
            </div>

            {/* Gesture log */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Detected Gestures
              </p>
              <GestureLog gestures={gestures} />
            </div>

            {/* Supported gestures info */}
            <div className="bg-[#FAF9FC] border border-[#E1DBE9] rounded-lg px-3.5 py-3 text-xs text-[#241A37] leading-relaxed">
              <p className="font-semibold mb-1.5">Supported gestures (TensorFlow.js Hand-Pose):</p>
              <div className="flex flex-wrap gap-1.5">
                {SUPPORTED_GESTURES.map((g) => (
                  <span
                    key={g.label}
                    title={g.hint}
                    className="bg-[#FFFFFF] border border-[#E1DBE9] text-[#231334] px-2 py-0.5 rounded-md font-medium"
                  >
                    {g.label}
                  </span>
                ))}
              </div>
              <p className="text-[#534861] mt-1.5">
                Supports this limited set of classroom gestures, not full sign-language translation.
              </p>
            </div>
          </section>
        </div>

        {/* Combined summary strip (shown when both are active) */}
        {(isListening || isCameraOn) && (
          <div className="mt-6 bg-[#231334] text-white rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FFDA8D] text-[#231334] flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-sm">Session Active</p>
                <p className="text-[#E1DBE9] text-xs">
                  {isListening && isCameraOn
                    ? 'Microphone & camera are running'
                    : isListening
                      ? 'Microphone is running'
                      : 'Camera is running'}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                if (isListening)  stopListening();
                if (isCameraOn)   stopCamera();
                handleClear();
              }}
              className="text-sm font-semibold bg-[#FFDA8D] hover:bg-[#f5ca6e] text-[#231334] px-4 min-h-[40px] rounded-[10px] transition-colors"
            >
              End Session
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#231334] text-[#E1DBE9] py-5 px-4 text-center text-xs mt-auto">
        ClassAssist · Speech captions powered by Web Speech API · Sign recognition powered by TensorFlow.js Hand-Pose
      </footer>
    </div>
  );
}
