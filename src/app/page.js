import Navbar from '@/components/Navbar';
import Link from 'next/link';

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function StepBadge({ number }) {
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex-shrink-0">
      {number}
    </span>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-gradient-to-b from-white to-blue-50">
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
          Accessibility Platform
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight max-w-3xl mb-6">
          Making Every Classroom
          <span className="text-blue-600"> Accessible</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
          ClassAssist converts live classroom speech into real-time captions and
          supports sign-language gesture recognition — so every student can
          follow along, regardless of hearing ability.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/classroom"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-blue-200 transition-all text-lg"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
            Start Classroom
          </Link>
          <a
            href="#how-it-works"
            className="text-slate-600 hover:text-blue-600 font-medium underline underline-offset-4 transition-colors"
          >
            How it works
          </a>
        </div>
      </section>

      {/* Feature cards */}
      <section className="bg-blue-50 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-10">
            Two Powerful Accessibility Tools
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <FeatureCard
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              }
              title="Live Speech-to-Text"
              description="Start the microphone and ClassAssist transcribes the teacher's speech in real time using your browser's built-in Web Speech API. No external service required."
            />
            <FeatureCard
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
              }
              title="Sign Language Recognition"
              description="Enable your webcam and ClassAssist analyses your hand gestures to identify supported ASL signs, displaying them as readable text alongside speech captions."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-white py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-12">
            How It Works
          </h2>
          <ol className="space-y-8">
            {[
              {
                title: 'Open the Classroom Dashboard',
                desc: 'Click "Start Classroom" to open the live dashboard where both features are available.',
              },
              {
                title: 'Enable Speech Captions',
                desc: 'Press the microphone button. Your browser will ask for permission — allow it. The teacher\'s speech will appear as captions in real time.',
              },
              {
                title: 'Enable Sign Recognition',
                desc: 'Press the camera button. Grant webcam permission. Supported ASL signs are detected and shown alongside speech captions.',
              },
              {
                title: 'Follow Along',
                desc: 'Read large-print captions from both channels. Use the "Clear" button to reset the display at any time.',
              },
            ].map(({ title, desc }, i) => (
              <li key={i} className="flex gap-4 items-start">
                <StepBadge number={i + 1} />
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 text-center">
            <Link
              href="/classroom"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-blue-200 transition-all"
            >
              Go to Classroom Dashboard →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-4 text-center text-sm">
        <p>
          <span className="text-white font-semibold">ClassAssist</span> — Accessibility platform for deaf and hard-of-hearing students.
          <br className="sm:hidden" />
          <span className="hidden sm:inline"> · </span>
          Built with Next.js &amp; Tailwind CSS.
        </p>
      </footer>
    </div>
  );
}
