'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function TeacherRoom() {
  const { code } = useParams();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [room, setRoom] = useState(null);
  const [roomError, setRoomError] = useState('');
  const [captions, setCaptions] = useState([]);      // { type, text }
  const [signals, setSignals] = useState([]);         // { _id, studentName, gesture, createdAt }
  const [broadcasting, setBroadcasting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [closing, setClosing] = useState(false);
  const captionEndRef = useRef(null);
  const sseRef = useRef(null);
  const lastFinalRef = useRef('');

  /* ── Auth guard ──────────────────────────────────────── */
  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [isLoading, user, router]);

  /* ── Fetch room info ─────────────────────────────────── */
  useEffect(() => {
    if (!code) return;
    fetch(`/api/rooms/${code}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setRoomError(d.error); return; }
        setRoom(d.room);
      })
      .catch(() => setRoomError('Could not load room.'));
  }, [code]);

  /* ── SSE — receive student signals ──────────────────── */
  useEffect(() => {
    if (!code || !user) return;
    const es = new EventSource(`/api/rooms/${code}/stream?role=teacher`);
    sseRef.current = es;

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'signal') {
          setSignals((prev) => [data, ...prev.slice(0, 29)]);
        } else if (data.type === 'room_closed') {
          router.replace('/room');
        }
      } catch {}
    };

    es.onerror = () => {};

    return () => { es.close(); };
  }, [code, user, router]);

  /* ── Speech recognition ──────────────────────────────── */
  const handleCaption = useCallback(async ({ type, text }) => {
    setCaptions((prev) => {
      const next = [...prev];
      if (type === 'interim') {
        if (next.length && next[next.length - 1].type === 'interim') {
          next[next.length - 1] = { type, text };
        } else {
          next.push({ type, text });
        }
      } else {
        // remove trailing interim
        const without = next.filter((c) => c.type !== 'interim');
        without.push({ type: 'final', text });
        return without;
      }
      return next;
    });

    if (type === 'final' && text.trim() && text.trim() !== lastFinalRef.current) {
      lastFinalRef.current = text.trim();
      try {
        await fetch(`/api/rooms/${code}/caption`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: text.trim() }),
        });
      } catch {}
    }
  }, [code]);

  const { isListening, isSupported, error: micError, startListening, stopListening } =
    useSpeechRecognition(handleCaption);

  /* ── Auto-scroll captions ────────────────────────────── */
  useEffect(() => {
    captionEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [captions]);

  /* ── Stop mic on unmount ─────────────────────────────── */
  useEffect(() => {
    return () => { stopListening(); };
  }, [stopListening]);

  /* ── Toggle broadcast ────────────────────────────────── */
  const toggleBroadcast = () => {
    if (isListening) {
      stopListening();
      setBroadcasting(false);
    } else {
      startListening();
      setBroadcasting(true);
    }
  };

  /* ── Copy code ───────────────────────────────────────── */
  const copyCode = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  /* ── Close room ──────────────────────────────────────── */
  const closeRoom = async () => {
    if (!confirm('Close this room? Students will be disconnected.')) return;
    setClosing(true);
    stopListening();
    try {
      await fetch(`/api/rooms/${code}/close`, { method: 'POST' });
    } catch {}
    router.replace('/room');
  };

  /* ── Dismiss signal ──────────────────────────────────── */
  const dismissSignal = (id) => {
    setSignals((prev) => prev.filter((s) => (s.id || s._id) !== id));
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
      {/* Top bar */}
      <div className="bg-[#FFFFFF] border-b border-[#E1DBE9] sticky top-0 z-30">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Room code chip */}
            <button
              onClick={copyCode}
              title="Click to copy"
              className="flex items-center gap-2 bg-[#EDE5FF] hover:bg-[#e3d6ff] border border-[#E1DBE9] rounded-[10px] px-4 min-h-[44px] transition-colors group"
            >
              <span className="text-xs text-[#534861] font-semibold uppercase tracking-wider">Room</span>
              <span className="text-lg font-mono font-bold text-[#231334] tracking-widest">{code}</span>
              <svg className="w-4 h-4 text-[#534861] group-hover:text-[#231334]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                {copied
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                }
              </svg>
            </button>
            {copied && <span className="text-xs text-[#231334] font-semibold">Copied!</span>}

            {/* Broadcasting badge */}
            {isListening && (
              <span className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-red-500 pulse-dot inline-block" />
                Broadcasting
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-[#534861]">{user.name}</span>
            <button
              onClick={closeRoom}
              disabled={closing}
              className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-[10px] bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {closing ? 'Closing…' : 'Close Room'}
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-5 gap-6">

        {/* Left — Captions panel */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          {/* Mic controls */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
              <div>
                <h2 className="font-semibold text-[#241A37] text-lg">Live Captioning</h2>
                <p className="text-[#534861] text-sm">Your speech is broadcast to all students in real time</p>
              </div>
              <button
                onClick={toggleBroadcast}
                disabled={!isSupported}
                className={`flex items-center gap-2 px-5 min-h-[44px] rounded-[10px] font-semibold text-sm transition-colors ${
                  isListening
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-[#231334] hover:bg-[#341f4c] text-white'
                } disabled:opacity-50`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d={isListening
                      ? "M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z"
                      : "M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
                    }
                  />
                </svg>
                {isListening ? 'Stop Broadcasting' : 'Start Broadcasting'}
              </button>
            </div>
            {micError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{micError}</div>
            )}
            {!isSupported && (
              <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Speech recognition is not supported in this browser. Try Chrome or Edge.
              </div>
            )}
          </div>

          {/* Caption display */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm flex-1 min-h-[360px] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E1DBE9] flex items-center justify-between">
              <h3 className="font-semibold text-[#241A37]">Your Captions</h3>
              {captions.length > 0 && (
                <button
                  onClick={() => setCaptions([])}
                  className="text-xs text-[#534861] hover:text-[#241A37] transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-5 caption-scroll space-y-3">
              {captions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
                  <div className="w-12 h-12 rounded-xl bg-[#EDE5FF] text-[#231334] flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                  <p className="text-[#534861] text-sm">Start broadcasting to see your captions here</p>
                </div>
              ) : (
                captions.map((c, i) => (
                  <p
                    key={i}
                    className={`text-lg leading-relaxed rounded-lg px-4 py-2 transition-colors ${
                      c.type === 'interim'
                        ? 'text-[#534861] italic bg-[#FAF9FC]'
                        : 'text-[#241A37] font-medium bg-[#EDE5FF]/60'
                    }`}
                  >
                    {c.text}
                  </p>
                ))
              )}
              <div ref={captionEndRef} />
            </div>
          </div>
        </div>

        {/* Right — Student Signals panel */}
        <div className="lg:col-span-2">
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] shadow-sm h-full flex flex-col">
            <div className="px-5 py-4 border-b border-[#E1DBE9] flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-[#241A37]">Student Signals</h2>
                <p className="text-[#534861] text-xs mt-0.5">Real-time alerts from your class</p>
              </div>
              {signals.length > 0 && (
                <span className="bg-[#FFDA8D] text-[#231334] text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {signals.length}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 caption-scroll space-y-3">
              {signals.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
                  <div className="w-12 h-12 rounded-xl bg-[#EDE5FF] text-[#231334] flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                    </svg>
                  </div>
                  <p className="text-[#534861] text-sm">No signals yet — your students are listening</p>
                </div>
              ) : (
                signals.map((sig, idx) => (
                  <div
                    key={sig.id || sig._id || idx}
                    className="flex items-start gap-3 bg-[#FFDA8D]/25 border border-[#FFDA8D] rounded-xl p-4"
                  >
                    <span className="text-2xl flex-shrink-0 mt-0.5">
                      {gestureEmoji(sig.gesture)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#241A37] text-sm truncate">{sig.studentName}</p>
                      <p className="text-[#231334] font-semibold text-sm">{sig.gesture}</p>
                      <p className="text-[#534861] text-xs mt-0.5">{formatTime(sig.createdAt)}</p>
                    </div>
                    <button
                      onClick={() => dismissSignal(sig.id || sig._id)}
                      aria-label="Dismiss signal"
                      className="flex-shrink-0 p-1.5 rounded-lg hover:bg-[#FFDA8D]/50 text-[#534861] hover:text-[#231334] transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Instructions footer */}
      <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#FFFFFF] border border-[#E1DBE9] rounded-xl px-5 py-4 flex flex-wrap gap-6 text-sm text-[#534861]">
          <span className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#EDE5FF] text-[#231334] inline-flex items-center justify-center font-bold text-xs">1</span>
            Share the room code with your students
          </span>
          <span className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#EDE5FF] text-[#231334] inline-flex items-center justify-center font-bold text-xs">2</span>
            Click &quot;Start Broadcasting&quot; and speak
          </span>
          <span className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#EDE5FF] text-[#231334] inline-flex items-center justify-center font-bold text-xs">3</span>
            Watch signals panel for student feedback
          </span>
        </div>
      </div>
    </div>
  );
}

function gestureEmoji(gesture) {
  const map = {
    'Question': '🙋',
    'Slow down': '🐌',
    'I understand': '👍',
    'Repeat': '🔄',
    'Help': '🆘',
  };
  return map[gesture] || '📩';
}

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-white">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
