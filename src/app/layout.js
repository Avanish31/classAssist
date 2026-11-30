import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'ClassAssist — Accessible Classroom Platform',
  description:
    'Real-time speech-to-text captions and sign-language gesture recognition for deaf and hard-of-hearing students.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FAF9FC] text-[#241A37] font-sans text-base antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
