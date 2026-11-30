import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Newsreader, Plus_Jakarta_Sans } from 'next/font/google';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  title: 'ClassAssist — Accessible Classroom Platform',
  description:
    'Real-time speech-to-text captions and sign-language gesture recognition for deaf and hard-of-hearing students.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF9FC] text-[#241A37] font-sans text-base antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
