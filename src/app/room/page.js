'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

export default function RoomPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF9FC]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#231334] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'teacher';

  const handleCreate = async () => {
    setError('');
    setCreating(true);
    try {
      const res = await fetch('/api/rooms/create', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create room');
      router.push(`/room/${data.room.code}/teacher`);
    } catch (e) {
      setError(e.message);
      setCreating(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!code || code.length !== 6) {
      setError('Please enter a valid 6-character room code.');
      return;
    }
    setError('');
    setJoining(true);
    try {
      const res = await fetch(`/api/rooms/${code}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Room not found');
      if (!data.room.active) throw new Error('This room is no longer active.');
      router.push(`/room/${code}/student`);
    } catch (e) {
      setError(e.message);
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FC] text-[#241A37]">
      <Navbar />

      <main className="flex-1 max-w-[1184px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-2 bg-[#EDE5FF] text-[#231334] px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wide mb-3">
            Live Classroom
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241A37] mb-2">
            {isTeacher ? 'Start or Join a Classroom' : 'Join a Classroom'}
          </h1>
          <p className="text-[#534861] text-base leading-relaxed">
            {isTeacher
              ? 'Create a live session for your students, or join an existing room using a 6-character code.'
              : 'Enter the 6-character room code your teacher shared to view live captions and send signals.'}
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div role="alert" className="max-w-3xl mb-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {/* Create Room Card */}
          <div className={`bg-[#FFFFFF] rounded-xl border p-6 sm:p-8 shadow-sm flex flex-col justify-between ${isTeacher ? 'border-[#231334] ring-1 ring-[#231334]/10' : 'border-[#E1DBE9]'}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="w-11 h-11 rounded-[10px] bg-[#EDE5FF] text-[#231334] flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </div>
                {isTeacher && (
                  <span className="bg-[#EDE5FF] text-[#231334] text-xs font-semibold px-2.5 py-1 rounded-md">
                    Your Role
                  </span>
                )}
              </div>
              <h2 className="text-xl font-semibold text-[#241A37] mb-2">Create a Room</h2>
              <p className="text-[#534861] text-[15px] leading-relaxed mb-6">
                Start a live captioning session. You&apos;ll receive a 6-character room code to share with your students.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="w-full min-h-[46px] rounded-[10px] bg-[#231334] hover:bg-[#341f4c] text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-base"
            >
              {creating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating…
                </>
              ) : (
                'Start Session'
              )}
            </button>
          </div>

          {/* Join Room Card */}
          <div className={`bg-[#FFFFFF] rounded-xl border p-6 sm:p-8 shadow-sm flex flex-col justify-between ${!isTeacher ? 'border-[#231334] ring-1 ring-[#231334]/10' : 'border-[#E1DBE9]'}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="w-11 h-11 rounded-[10px] bg-[#EDE5FF] text-[#231334] flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>
                </div>
                {!isTeacher && (
                  <span className="bg-[#EDE5FF] text-[#231334] text-xs font-semibold px-2.5 py-1 rounded-md">
                    Your Role
                  </span>
                )}
              </div>
              <h2 className="text-xl font-semibold text-[#241A37] mb-2">Join a Room</h2>
              <p className="text-[#534861] text-[15px] leading-relaxed mb-5">
                Enter the 6-character code your teacher shared to view live captions.
              </p>
            </div>

            <form onSubmit={handleJoin} className="flex flex-col gap-3">
              <div>
                <label htmlFor="room-code" className="block text-sm font-medium text-[#241A37] mb-1.5">
                  Room Code
                </label>
                <input
                  id="room-code"
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                  placeholder="AB3K9Z"
                  maxLength={6}
                  className="w-full border border-[#E1DBE9] focus:border-[#231334] focus:outline-none focus:ring-2 focus:ring-[#231334] rounded-[10px] px-4 min-h-[48px] text-center text-xl font-mono tracking-[0.35em] uppercase text-[#241A37] placeholder:text-[#534861]/40 placeholder:text-base placeholder:tracking-normal transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={joining}
                className="w-full min-h-[46px] rounded-[10px] bg-[#231334] hover:bg-[#341f4c] text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-base"
              >
                {joining ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Joining…
                  </>
                ) : (
                  'Join Classroom'
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="text-[#534861] text-sm mt-8">
          Signed in as <span className="font-semibold text-[#241A37]">{user.name}</span>
          {' '}· Role:{' '}
          <span className="font-semibold text-[#231334] capitalize">{user.role || 'student'}</span>
        </p>
      </main>
    </div>
  );
}
