'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.push('/');
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes mobile menu and returns focus to the toggle button
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navLinks = [
    { href: '/', label: 'Home', active: pathname === '/' },
    { href: '/classroom', label: 'Dashboard', active: pathname === '/classroom' },
    { href: '/room', label: 'Live Room', active: pathname.startsWith('/room') },
  ];

  return (
    <header className="bg-[#FFFFFF] border-b border-[#E1DBE9] sticky top-0 z-50 relative">
      <div className="max-w-[1184px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Logo + Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group flex-shrink-0 min-h-[44px]"
        >
          <div className="w-9 h-9 rounded-[10px] bg-[#231334] flex items-center justify-center transition-colors group-hover:bg-[#341f4c]">
            <svg className="w-5 h-5 text-[#FFDA8D]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-[#241A37]">
            Class<span className="text-[#534861] font-semibold">Assist</span>
          </span>
        </Link>

        {/* Center: Desktop Main Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.active ? 'page' : undefined}
              className={`px-4 min-h-[44px] inline-flex items-center rounded-[10px] text-[15px] font-medium transition-colors ${
                link.active
                  ? 'bg-[#EDE5FF] text-[#231334] font-semibold'
                  : 'text-[#534861] hover:text-[#241A37] hover:bg-[#FAF9FC]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Account Controls + Mobile Menu Button */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isLoading && (
            <>
              {user ? (
                <div className="flex items-center gap-2.5">
                  <span className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-[#241A37]">
                    <span>{user.name}</span>
                    {user.role && (
                      <span className="px-2 py-0.5 rounded-md bg-[#EDE5FF] text-[#231334] text-xs font-semibold capitalize">
                        {user.role}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3.5 min-h-[44px] inline-flex items-center rounded-[10px] text-sm font-medium text-[#241A37] border border-[#E1DBE9] bg-[#FFFFFF] hover:bg-[#FAF9FC] transition-colors"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className={`hidden sm:inline-flex items-center px-4 min-h-[44px] rounded-[10px] text-sm font-medium transition-colors ${
                      pathname === '/login'
                        ? 'bg-[#EDE5FF] text-[#231334] font-semibold'
                        : 'text-[#534861] hover:text-[#241A37] hover:bg-[#FAF9FC]'
                    }`}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="px-4 min-h-[44px] inline-flex items-center rounded-[10px] text-sm font-semibold bg-[#231334] hover:bg-[#341f4c] text-white transition-colors"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[#E1DBE9] text-[#241A37] hover:bg-[#FAF9FC] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu — overlays beneath header without shifting page */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden absolute top-full left-0 right-0 bg-[#FFFFFF] border-b border-[#E1DBE9] shadow-lg z-50"
        >
          <nav aria-label="Mobile navigation" className="max-w-[1184px] mx-auto px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`px-4 min-h-[44px] flex items-center rounded-[10px] text-base font-medium transition-colors ${
                  link.active
                    ? 'bg-[#EDE5FF] text-[#231334] font-semibold'
                    : 'text-[#534861] hover:text-[#241A37] hover:bg-[#FAF9FC]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!isLoading && !user && (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className={`sm:hidden px-4 min-h-[44px] flex items-center rounded-[10px] text-base font-medium transition-colors ${
                  pathname === '/login'
                    ? 'bg-[#EDE5FF] text-[#231334] font-semibold'
                    : 'text-[#534861] hover:text-[#241A37] hover:bg-[#FAF9FC]'
                }`}
              >
                Log in
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
