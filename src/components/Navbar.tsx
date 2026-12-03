import {
  BarChart3,
  Camera,
  Globe,
  MapPin,
  Moon,
  ShieldCheck,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import type { Language } from '../types';

export type AppRoute =
  | '/'
  | '/map'
  | '/report'
  | '/dashboard'
  | '/profile'
  | '/admin'
  | '/auth'
  | `/reports/${string}`;

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: Props) {
  const { language, t, darkMode, toggleDarkMode } = useApp();
  const { user, isAdmin, updatePreferredLanguage } = useAuth();

  const handleLanguageChange = (nextLang: Language) => {
    void updatePreferredLanguage(nextLang);
  };

  const navItems: Array<{ path: string; label: string }> = [
    { path: '/map', label: t.nav.map },
    { path: '/report', label: t.nav.report },
    { path: '/dashboard', label: t.nav.dashboard },
    { path: '/profile', label: t.nav.profile },
  ];
  if (isAdmin) {
    navItems.push({ path: '/admin', label: t.nav.admin });
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-lg md:text-xl font-heading font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF9933] rounded-md px-1"
          >
            {language === 'en' ? 'JanSetu · जनसेतु' : t.brand}
          </button>

          {/* Zone 2: Single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0B1F3A] dark:text-white border-[#FF9933] font-semibold'
                      : 'border-transparent hover:text-[#0B1F3A] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language + Theme + Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 pointer-events-none absolute left-2" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="pl-7 pr-2 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF9933] cursor-pointer"
              >
                <option value="en">EN</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
              </select>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => onNavigate('/report')}
                className="px-3.5 py-2 rounded-xl bg-[#FF9933] text-[#0B1F3A] text-xs md:text-sm font-semibold hover:bg-[#f28a22] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                {t.nav.report}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/auth')}
                className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-xs md:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (<= 15% height, >= 44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-flow-col auto-cols-fr"
      >
        <button
          type="button"
          onClick={() => onNavigate('/map')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium ${
            currentPath === '/map'
              ? 'text-[#FF9933] font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span className="truncate max-w-[70px]">{t.nav.map}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/report')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium ${
            currentPath === '/report'
              ? 'text-[#FF9933] font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Camera className="w-5 h-5 mb-0.5" />
          <span className="truncate max-w-[70px]">{t.nav.report}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium ${
            currentPath === '/dashboard'
              ? 'text-[#FF9933] font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span className="truncate max-w-[70px]">{t.nav.dashboard}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(user ? '/profile' : '/auth')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium ${
            currentPath === '/profile' || currentPath === '/auth'
              ? 'text-[#FF9933] font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <UserIcon className="w-5 h-5 mb-0.5" />
          <span className="truncate max-w-[70px]">
            {user ? t.nav.profile : t.nav.signIn}
          </span>
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium ${
              currentPath === '/admin'
                ? 'text-[#FF9933] font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-5 h-5 mb-0.5" />
            <span className="truncate max-w-[70px]">{t.nav.admin}</span>
          </button>
        )}
      </nav>
    </>
  );
}
