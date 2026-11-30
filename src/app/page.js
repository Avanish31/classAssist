import Navbar from '@/components/Navbar';
import Link from 'next/link';

function FeatureCard({ icon, title, description, href, actionLabel }) {
  return (
    <div className="bg-[#FFFFFF] rounded-xl border border-[#E1DBE9] p-6 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <div className="w-10 h-10 rounded-lg bg-[#EDE5FF] text-[#231334] flex items-center justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-[#241A37] mb-2">{title}</h3>
        <p className="text-[#534861] text-[15px] leading-relaxed">{description}</p>
      </div>
      <div className="mt-5 pt-4 border-t border-[#E1DBE9]">
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#231334] hover:text-[#534861] min-h-[44px]"
        >
          {actionLabel}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9FC] text-[#241A37]">
      <Navbar />

      {/* Slim Callout Strip above Hero */}
      <div className="bg-[#1b0e29] border-b border-white/10 text-[#E1DBE9]">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFDA8D] inline-block" aria-hidden="true" />
            <span>Accessibility Platform — Live Speech Captions &amp; Sign-Language Recognition</span>
          </div>
          <Link
            href="/room"
            className="font-semibold text-[#FFDA8D] hover:underline underline-offset-4"
          >
            Enter a Room Code →
          </Link>
        </div>
      </div>

      {/* Hero — Deep Plum #231334 */}
      <section className="w-full bg-[#231334] text-white py-14 sm:py-20">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Copy + Actions + Short Workflow */}
            <div className="lg:col-span-7 text-left">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] tracking-tight text-white mb-5">
                Making Every Classroom{' '}
                <span className="text-[#FFDA8D]">Accessible</span>
              </h1>

              <p className="text-base sm:text-lg text-[#E1DBE9] max-w-xl mb-8 leading-relaxed">
                ClassAssist converts live classroom speech into real-time captions and
                supports sign-language gesture recognition — so every student can
                follow along, regardless of hearing ability.
              </p>

              {/* Up to two primary actions */}
              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <Link
                  href="/classroom"
                  className="inline-flex items-center justify-center gap-2 bg-[#FFDA8D] hover:bg-[#f5ca6e] text-[#231334] font-semibold px-6 min-h-[48px] rounded-[10px] transition-colors text-base"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
                  </svg>
                  Start Classroom
                </Link>
                <Link
                  href="/room"
                  className="inline-flex items-center justify-center gap-2 border border-white/30 hover:bg-white/10 text-white font-semibold px-6 min-h-[48px] rounded-[10px] transition-colors text-base"
                >
                  Live Room
                </Link>
              </div>

              {/* Short workflow beneath hero buttons */}
              <div className="border-t border-white/15 pt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFDA8D] mb-3">
                  Quick Workflow
                </p>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#E1DBE9]">
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/15 text-[#FFDA8D] text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                    <span>Sign up as a Teacher or Student</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/15 text-[#FFDA8D] text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                    <span>Create or join with a 6-character code</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/15 text-[#FFDA8D] text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                    <span>Broadcast live speech captions</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/15 text-[#FFDA8D] text-xs font-bold flex-shrink-0 mt-0.5">4</span>
                    <span>Signal the teacher with hand gestures</span>
                  </li>
                </ol>
              </div>
            </div>

            {/* Right: Product Preview Illustration */}
            <div className="lg:col-span-5">
              <div
                aria-label="Preview of ClassAssist live captions and student gesture signals"
                className="bg-[#2e1a44] border border-white/15 rounded-xl p-5 shadow-2xl"
              >
                {/* Mock window header */}
                <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFDA8D] inline-block" aria-hidden="true" />
                    <span className="text-xs font-semibold tracking-wide text-white">ROOM AB3K9Z · LIVE</span>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-white/10 text-[#FFDA8D]">
                    Broadcasting
                  </span>
                </div>

                {/* Mock live caption feed */}
                <div className="space-y-2.5 mb-4">
                  <div className="bg-[#FFFFFF] text-[#241A37] rounded-lg p-3.5 border border-[#E1DBE9]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#534861] mb-1">
                      Teacher Speech Caption
                    </p>
                    <p className="text-sm font-medium leading-relaxed">
                      &ldquo;Today we&apos;ll review how neural networks classify hand landmarks in real time.&rdquo;
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF]/95 text-[#534861] rounded-lg px-3.5 py-2.5 text-sm italic">
                    &ldquo;Let me know if you&apos;d like me to repeat that step…&rdquo;
                  </div>
                </div>

                {/* Mock student gesture + signal alert */}
                <div className="bg-[#EDE5FF] text-[#231334] rounded-lg p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#231334] text-[#FFDA8D] flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#534861]">Student Signal Detected</p>
                      <p className="text-sm font-bold text-[#241A37] truncate">Index Raised → Question</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#231334] text-[#FFDA8D] flex-shrink-0">
                    Alert Sent
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content Section 1 — Accessibility Tools */}
      <section className="py-16 sm:py-20">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#241A37] mb-3">
              Powerful Accessibility Tools
            </h2>
            <p className="text-[#534861] text-base leading-relaxed">
              Everything teachers and students need for an inclusive, uninterrupted classroom experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <FeatureCard
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              }
              title="Live Speech-to-Text"
              description="Real-time captions from your browser's built-in Web Speech API with no external transcription service required."
              href="/classroom"
              actionLabel="Open Dashboard"
            />
            <FeatureCard
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                </svg>
              }
              title="Sign Language Recognition"
              description="MediaPipeHands and TensorFlow.js detect 7 ASL gestures directly on your device with no video uploaded."
              href="/classroom"
              actionLabel="Try Gesture Cam"
            />
            <FeatureCard
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
              title="Live Teacher–Student Rooms"
              description="Teachers start a session with a 6-character code and broadcast live captions to every connected student."
              href="/room"
              actionLabel="Open Live Room"
            />
            <FeatureCard
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
              }
              title="Student Signals"
              description="Students send Question, Slow down, Repeat, or Help alerts via hand gestures or quick buttons."
              href="/room"
              actionLabel="Join a Session"
            />
          </div>
        </div>
      </section>

      {/* Content Section 2 — How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 border-t border-[#E1DBE9] bg-[#FFFFFF]">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#241A37] mb-3">
              How It Works
            </h2>
            <p className="text-[#534861] text-base leading-relaxed">
              Get started in under a minute—whether you are leading a lecture or following along from your seat.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Sign Up with Your Role',
                desc: 'Create an account as a Teacher or Student so your workspace opens with the right controls.',
              },
              {
                title: 'Create or Join a Room',
                desc: 'Teachers generate a 6-character code; students enter that code to connect to the live stream.',
              },
              {
                title: 'Broadcast Live Captions',
                desc: 'Teachers click Start Broadcasting and speak naturally. Captions appear on student screens in real time.',
              },
              {
                title: 'Signal Without Interrupting',
                desc: 'Students use webcam hand signs or quick signal buttons to alert the teacher to slow down or repeat.',
              },
            ].map(({ title, desc }, i) => (
              <li
                key={i}
                className="bg-[#FAF9FC] rounded-xl border border-[#E1DBE9] p-6 flex flex-col gap-3"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#231334] text-[#FFDA8D] text-sm font-bold">
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold text-[#241A37]">{title}</h3>
                <p className="text-[#534861] text-[15px] leading-relaxed">{desc}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center gap-3.5">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 bg-[#231334] hover:bg-[#341f4c] text-white font-semibold px-6 min-h-[48px] rounded-[10px] transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              href="/classroom"
              className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-[#FAF9FC] border border-[#E1DBE9] text-[#241A37] font-semibold px-6 min-h-[48px] rounded-[10px] transition-colors"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Footer — Deep Plum #231334 */}
      <footer className="bg-[#231334] text-[#E1DBE9] mt-auto">
        <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#FFDA8D] flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-[#231334]" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-semibold text-sm">ClassAssist</p>
              <p className="text-xs text-[#E1DBE9]/80">
                Accessibility platform for deaf and hard-of-hearing students.
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-sm">
            <Link href="/classroom" className="hover:text-[#FFDA8D] transition-colors py-1">
              Dashboard
            </Link>
            <Link href="/room" className="hover:text-[#FFDA8D] transition-colors py-1">
              Live Room
            </Link>
            <Link href="/login" className="hover:text-[#FFDA8D] transition-colors py-1">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-[#FFDA8D] transition-colors py-1">
              Sign up
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
