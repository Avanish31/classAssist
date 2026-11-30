'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ErrorBanner from '@/components/ErrorBanner';
import { useAuth } from '@/context/AuthContext';

const ROLE_OPTIONS = [
  {
    value: 'student',
    label: 'Student',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422A12.083 12.083 0 0121 12c0 3.042-1.135 5.824-3 7.938l-3-2.647m-6 0L6 19.938C4.135 17.824 3 15.042 3 12c0-.538.034-1.07.097-1.593L12 14z" />
      </svg>
    ),
  },
  {
    value: 'teacher',
    label: 'Teacher',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
  },
];

export default function AuthForm({ mode = 'login' }) {
  const isSignup = mode === 'signup';
  const router = useRouter();
  const { user, isLoading, login, signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) router.replace('/classroom');
  }, [isLoading, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isSignup) {
        await signup({ name, email, password, role });
      } else {
        await login({ email, password });
      }
      router.push('/classroom');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9FC] text-[#241A37]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-7">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#231334] mb-4">
              <svg className="w-6 h-6 text-[#FFDA8D]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#241A37]">
              {isSignup ? 'Create Your Account' : 'Welcome Back'}
            </h1>
            <p className="text-base text-[#534861] mt-1">
              {isSignup ? 'Join ClassAssist as a teacher or student.' : 'Log in to your ClassAssist account.'}
            </p>
          </div>

          <div className="bg-[#FFFFFF] rounded-xl shadow-sm border border-[#E1DBE9] p-6 sm:p-8">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              {isSignup && (
                <>
                  <div>
                    <span className="block text-sm font-medium text-[#241A37] mb-2">Role</span>
                    <div className="grid grid-cols-2 gap-3">
                      {ROLE_OPTIONS.map((opt) => {
                        const selected = role === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setRole(opt.value)}
                            aria-pressed={selected}
                            className={`flex items-center gap-2.5 px-4 min-h-[44px] rounded-[10px] border font-medium text-sm transition-colors ${
                              selected
                                ? 'border-[#231334] bg-[#EDE5FF] text-[#231334] font-semibold'
                                : 'border-[#E1DBE9] bg-[#FFFFFF] text-[#534861] hover:bg-[#FAF9FC]'
                            }`}
                          >
                            <span className={selected ? 'text-[#231334]' : 'text-[#534861]'}>
                              {opt.icon}
                            </span>
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-[#241A37] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Johnson"
                      className="w-full px-3.5 min-h-[44px] rounded-[10px] border border-[#E1DBE9] bg-[#FFFFFF] text-[#241A37] text-base placeholder:text-[#534861]/50 focus:outline-none focus:ring-2 focus:ring-[#231334] focus:border-[#231334]"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#241A37] mb-1.5">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 min-h-[44px] rounded-[10px] border border-[#E1DBE9] bg-[#FFFFFF] text-[#241A37] text-base placeholder:text-[#534861]/50 focus:outline-none focus:ring-2 focus:ring-[#231334] focus:border-[#231334]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[#241A37] mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 min-h-[44px] rounded-[10px] border border-[#E1DBE9] bg-[#FFFFFF] text-[#241A37] text-base placeholder:text-[#534861]/50 focus:outline-none focus:ring-2 focus:ring-[#231334] focus:border-[#231334]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#231334] hover:bg-[#341f4c] disabled:opacity-60 text-white font-semibold min-h-[46px] rounded-[10px] transition-colors text-base"
              >
                {submitting
                  ? isSignup ? 'Creating account…' : 'Logging in…'
                  : isSignup ? 'Create Account' : 'Log In'}
              </button>
            </form>

            <p className="text-left text-sm text-[#534861] mt-6 pt-4 border-t border-[#E1DBE9]">
              {isSignup ? (
                <>Already have an account?{' '}
                  <Link href="/login" className="text-[#231334] hover:underline font-semibold">Log in</Link>
                </>
              ) : (
                <>Don&apos;t have an account?{' '}
                  <Link href="/signup" className="text-[#231334] hover:underline font-semibold">Sign up</Link>
                </>
              )}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
