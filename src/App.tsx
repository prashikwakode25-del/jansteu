import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ReportsProvider } from './context/ReportsContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LiveMapPage } from './pages/LiveMapPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { ReportWizardPage } from './pages/ReportWizardPage';

function JanSetuShell() {
  const { language, t, mapsQuotaExceeded } = useApp();
  const { user, loading: authLoading } = useAuth();
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const isPublicRoute =
    pathname === '/' || pathname === '/map' || pathname === '/auth';

  const renderPage = () => {
    if (!isPublicRoute && authLoading) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-4 animate-pulse">
          <div className="h-8 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      );
    }

    if (!isPublicRoute && !user) {
      return (
        <AuthPage
          onNavigate={navigate}
          redirectMessage={t.auth.redirectNotice}
        />
      );
    }

    if (pathname === '/') return <LandingPage onNavigate={navigate} />;
    if (pathname === '/map') return <LiveMapPage onNavigate={navigate} />;
    if (pathname === '/auth') return <AuthPage onNavigate={navigate} />;
    if (pathname === '/report') return <ReportWizardPage onNavigate={navigate} />;
    if (pathname === '/dashboard') return <DashboardPage onNavigate={navigate} />;
    if (pathname === '/profile') return <ProfilePage onNavigate={navigate} />;
    if (pathname === '/admin') return <AdminPage onNavigate={navigate} />;
    if (pathname.startsWith('/reports/')) {
      const id = decodeURIComponent(pathname.slice('/reports/'.length));
      return <ReportDetailPage reportId={id} onNavigate={navigate} />;
    }

    return <LandingPage onNavigate={navigate} />;
  };

  return (
    <APIProvider
      apiKey={mapsApiKey}
      language={language}
      region="IN"
    >
      <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#060D1A] text-[#0B1F3A] dark:text-slate-100 transition-colors">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar currentPath={pathname} onNavigate={navigate} />
        <main>{renderPage()}</main>
      </div>
    </APIProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AuthProvider>
          <ReportsProvider>
            <JanSetuShell />
          </ReportsProvider>
        </AuthProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
