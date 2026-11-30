'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCamera } from '@/hooks/useCamera';

const SIGNAL_OPTIONS = [
  { label: 'Question', emoji: '🙋', gesture: 'Question' },
  { label: 'Slow down', emoji: '🐌', gesture: 'Slow down' },
  { label: 'I understand', emoji: '👍', gesture: 'I understand' },
  { label: 'Repeat', emoji: '🔄', gesture: 'Repeat' },
  { label: 'Help', emoji: '🆘', gesture: 'Help' },
];

const SIGNAL_GESTURES = new Set(['Question', 'Slow down', 'I understand', 'Repeat', 'Help']);
const GESTURE_TO_SIGNAL = {
  'Question': 'Question',
  'Repeat': 'Repeat',
  'I understand': 'I understand',
  'Good': 'I understand',
  'Hello': 'Slow down',
  'No': 'Slow down',
  'I love you': 'Help',
};
const SIGNAL_COOLDOWN_MS = 10_000;

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function StudentRoom() {
  const { code } = useParams();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [room, setRoom] = useState(null);
  const [roomError, setRoomError] = useState('');
  const [captions, setCaptions] = useState([]);
  const [roomClosed, setRoomClosed] = useState(false);
  const [cooldownActive, setCooldownActive] = useState(false);
  const [signalFeedback, setSignalFeedback] = useState('');
  const [detectedGesture, setDetectedGesture] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const captionEndRef = useRef(null);
  const videoRef = useRef(null);
  const lastSignalTimeRef = useRef(0);
  const cooldownTimerRef = useRef(null);
  const lastGestureSignalRef = useRef({ label: null, time: 0 });

  /* ── Auth guard ──────────────────────────────────────── */
  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [isLoading, user, router]);

  /* ── Fetch room ──────────────────────────────────────── */
  useEffect(() => {
    if (!code) return;
    fetch(`/api/rooms/${code}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setRoomError(d.error); return; }
        if (!d.room.active) { setRoomError('This room is no longer active.'); return; }
        setRoom(d.room);
      })
      .catch(() => setRoomError('Could not load room.'));
  }, [code]);

  /* ── SSE — receive captions ──────────────────────────── */
  useEffect(() => {
    if (!code || !user) return;
    const es = new EventSource(`/api/rooms/${code}/stream?role=student`);

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'caption') {
          setCaptions((prev) => [...prev, data]);
        } else if (data.type === 'room_closed') {
          setRoomClosed(true);
          setTimeout(() => router.replace('/room'), 4000);
        }
      } catch {}
    };

    es.onerror = () => {};

    return () => { es.close(); };
  }, [code, user, router]);

  /* ── Cleanup cooldown timer on unmount ───────────────── */
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  /* ── Auto-scroll ─────────────────────────────────────── */
  useEffect(() => {
    captionEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [captions]);

  /* ── Send signal ─────────────────────────────────────── */
  const sendSignal = useCallback(async (gesture) => {
    if (!SIGNAL_GESTURES.has(gesture)) return;
    const now = Date.now();
    if (now - lastSignalTimeRef.current < SIGNAL_COOLDOWN_MS) return;
    lastSignalTimeRef.current = now;
    setCooldownActive(true);
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = setTimeout(() => setCooldownActive(false), SIGNAL_COOLDOWN_MS);

    setSignalFeedback(`Sent: ${gesture}`);
    setTimeout(() => setSignalFeedback(''), 3000);
    try {
      await fetch(`/api/rooms/${code}/signal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gesture }),
      });
    } catch {}
  }, [code]);

  /* ── Gesture from camera ─────────────────────────────── */
  const handleGesture = useCallback((label) => {
    const mappedSignal = GESTURE_TO_SIGNAL[label];
    setDetectedGesture(mappedSignal ? `${label} → ${mappedSignal}` : label);
    if (!mappedSignal) return;
    const now = Date.now();
    const last = lastGestureSignalRef.current;
    if (last.label === mappedSignal && now - last.time < SIGNAL_COOLDOWN_MS) return;
    lastGestureSignalRef.current = { label: mappedSignal, time: now };
    sendSignal(mappedSignal);
  }, [sendSignal]);

  const { isCameraOn, isLoading: camLoading, error: camError, startCamera, stopCamera } =
    useCamera(videoRef, handleGesture);

  const toggleCamera = () => {
    if (isCameraOn) { stopCamera(); setCameraActive(false); }
    else { startCamera(); setCameraActive(true); }
  };

  if (isLoading || !user) return <LoadingSpinner />;

  if (roomError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF9FC] px-4">
        <p className="text-red-700 font-medium">{roomError}</p>
        <button onClick={() => router.replace('/room')} className="px-5 min-h-[44px] rounded-[10px] bg-[#231334] text-white font-semibold">
          Back to Rooms
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9FC] text-[#241A37]">
      {/* Room closed overlay */}
      {roomClosed && (
        <div className="fixed inset-0 bg-[#231334]/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-2xl p-8 max-w-sm text-center">
            <div className="w-14 h-14 rounded-full bg-[#EDE5FF] flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[#231334]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="font-display text-xl font-semibold text-[#241A37] mb-2">Classroom Ended</h2>
            <p className="text-[#534861] text-sm">The teacher has closed this session. Redirecting…</p>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="bg-[#FFFFFF] border-b border-[#E1DBE9] sticky top-0 z-30">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-[#EDE5FF] border border-[#E1DBE9] rounded-[10px] px-4 min-h-[44px]">
              <span className="text-xs text-[#534861] font-semibold uppercase tracking-wider">Room</span>
              <span className="text-lg font-mono font-bold text-[#231334] tracking-widest">{code}</span>
            </div>
            {room && (
              <span className="text-sm text-[#534861] hidden sm:inline">
                Teacher: <span className="font-semibold text-[#241A37]">{room.teacherName}</span>
              </span>
            )}
            <span className="flex items-center gap-1.5 bg-[#EDE5FF] text-[#231334] text-xs font-semibold px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#231334] pulse-dot inline-block" />
              Live
            </span>
          </div>
          <button
            onClick={() => router.replace('/room')}
            className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-[10px] bg-[#FFFFFF] hover:bg-[#FAF9FC] border border-[#E1DBE9] text-[#241A37] text-sm font-semibold transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Leave
          </button>
        </div>
      </div>

      <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-5 gap-6">

        {/* Main — Live Captions */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm flex flex-col min-h-[480px]">
            <div className="px-5 py-4 border-b border-[#E1DBE9] flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-[#241A37] text-lg">Live Captions</h2>
                <p className="text-[#534861] text-sm">From {room?.teacherName || 'your teacher'}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#231334] pulse-dot inline-block" />
                <span className="text-xs text-[#231334] font-semibold">Connected</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 caption-scroll space-y-4">
              {captions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-20">
                  <div className="w-12 h-12 rounded-xl bg-[#EDE5FF] text-[#231334] flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                    </svg>
                  </div>
                  <p className="text-[#534861]">Waiting for your teacher to speak…</p>
                </div>
              ) : (
                captions.map((cap, i) => (
                  <div key={cap._id || i} className="flex gap-3 items-start">
                    <span className="text-xs text-[#534861] mt-1.5 flex-shrink-0 font-mono">
                      {cap.createdAt ? formatTime(cap.createdAt) : ''}
                    </span>
                    <p className="text-lg sm:text-xl text-[#241A37] leading-relaxed font-medium bg-[#EDE5FF]/60 rounded-xl px-4 py-2.5 flex-1">
                      {cap.text}
                    </p>
                  </div>
                ))
              )}
              <div ref={captionEndRef} />
            </div>
          </div>
        </div>

        {/* Right — Gestures + Signals */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Webcam */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4 gap-3">
              <div>
                <h3 className="font-semibold text-[#241A37]">Gesture Signals</h3>
                <p className="text-[#534861] text-xs mt-0.5">Use hand signs to signal your teacher</p>
              </div>
              <button
                onClick={toggleCamera}
                disabled={camLoading}
                className={`px-3.5 min-h-[40px] rounded-[10px] text-xs font-semibold transition-colors ${
                  isCameraOn
                    ? 'bg-red-50 hover:bg-red-100 border border-red-200 text-red-700'
                    : 'bg-[#231334] hover:bg-[#341f4c] text-white'
                } disabled:opacity-60`}
              >
                {camLoading ? 'Loading…' : isCameraOn ? 'Stop Camera' : 'Start Camera'}
              </button>
            </div>

            {/* Video preview */}
            <div className={`relative rounded-xl overflow-hidden bg-slate-900 ${isCameraOn ? 'block' : 'hidden'}`}
              style={{ aspectRatio: '4/3' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute top-2 right-2 bg-black/60 text-green-400 text-xs font-semibold px-2 py-1 rounded-lg flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot inline-block" />
                Gesture Active
              </div>
              {detectedGesture && (
                <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                  Detected: {detectedGesture}
                </div>
              )}
            </div>

            {!isCameraOn && (
              <div className="rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 p-6 text-center">
                <svg className="w-8 h-8 text-slate-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <p className="text-slate-400 text-sm">Camera off — signals detected automatically</p>
              </div>
            )}

            {camError && (
              <p className="text-red-600 text-xs mt-2 bg-red-50 rounded-lg px-3 py-2">{camError}</p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] text-slate-500">
              <span>☝️ Index up → Question</span>
              <span>✌️ V-sign → Repeat</span>
              <span>✋ Open palm / Fist → Slow down</span>
              <span>👌 OK / 👍 → I understand</span>
              <span>🤟 ILY sign → Help</span>
            </div>
          </div>

          {/* Manual signal buttons */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[#241A37]">Quick Signals</h3>
              {signalFeedback && (
                <span className="text-xs text-[#231334] font-semibold bg-[#EDE5FF] px-2.5 py-1 rounded-full">
                  ✓ {signalFeedback}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {SIGNAL_OPTIONS.map((opt) => (
                <button
                  key={opt.gesture}
                  onClick={() => sendSignal(opt.gesture)}
                  disabled={cooldownActive}
                  className="flex items-center gap-3 px-4 min-h-[44px] rounded-[10px] bg-[#FAF9FC] hover:bg-[#EDE5FF] border border-[#E1DBE9] text-[#241A37] font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
                >
                  <span className="text-xl">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-[#534861] mt-3">Signals have a 10-second cooldown to avoid spam.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-white">
      <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
