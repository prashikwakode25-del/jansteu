import { useMemo } from 'react';
import { Award, CheckCircle2, Globe, LogOut, Shield, ThumbsUp } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { StatusIndicator } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportsContext';
import type { BadgeId, Language } from '../types';
import { computeCitizenBadges } from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function ProfilePage({ onNavigate }: Props) {
  const { language, t } = useApp();
  const { user, profile, isAdmin, logout, updatePreferredLanguage } = useAuth();
  const { reports, upvotedReportIds } = useReports();

  const myReports = useMemo(
    () => (user ? reports.filter((r) => r.reporterId === user.uid) : []),
    [reports, user]
  );

  const supportedReports = useMemo(
    () => reports.filter((r) => upvotedReportIds.has(r.id)),
    [reports, upvotedReportIds]
  );

  const totalReportsCount = Math.max(myReports.length, profile?.reportsCount ?? 0);
  const totalSupportedCount = Math.max(
    supportedReports.length,
    profile?.supportedCount ?? 0
  );

  const badges = useMemo(
    () => computeCitizenBadges(totalReportsCount, totalSupportedCount),
    [totalReportsCount, totalSupportedCount]
  );

  const badgeText: Record<BadgeId, { title: string; desc: string }> = {
    first_report: {
      title: t.profile.badgeFirstTitle,
      desc: t.profile.badgeFirstDesc,
    },
    five_reports: {
      title: t.profile.badgeFiveTitle,
      desc: t.profile.badgeFiveDesc,
    },
    community_hero: {
      title: t.profile.badgeHeroTitle,
      desc: t.profile.badgeHeroDesc,
    },
  };

  const handleLogout = async () => {
    await logout();
    onNavigate('/');
  };

  const displayName =
    profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Citizen';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8">
      {/* Citizen Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {profile?.photoURL || user?.photoURL ? (
            <img
              src={profile?.photoURL || user?.photoURL || ''}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#0B1F3A] text-[#FF9933] font-heading font-bold text-xl flex items-center justify-center">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-heading font-bold text-[#0B1F3A] dark:text-white">
                {displayName}
              </h1>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-[#138808] dark:text-emerald-400 text-xs font-semibold">
                  <Shield className="w-3 h-3" />
                  <span>Admin</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {user?.email || t.profile.title}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <Globe className="w-4 h-4 text-[#FF9933]" />
            <label htmlFor="profile-lang" className="text-xs text-slate-500 dark:text-slate-400">
              {t.profile.languagePref}:
            </label>
            <select
              id="profile-lang"
              value={language}
              onChange={(e) => void updatePreferredLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-[#0B1F3A] dark:text-white focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </div>

      {/* Badges Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-heading font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-[#FF9933]" />
          <span>{t.profile.badgesTitle}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {badges.map((b) => {
            const pct = Math.min(100, Math.round((b.progress / b.target) * 100));
            return (
              <div
                key={b.id}
                className={`rounded-2xl p-5 border transition-colors ${
                  b.earned
                    ? 'bg-white dark:bg-slate-900 border-[#138808]/50 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      b.earned
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#138808] dark:text-emerald-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {b.earned ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Award className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                    {b.progress}/{b.target}
                  </span>
                </div>
                <h3 className="text-sm font-heading font-semibold text-[#0B1F3A] dark:text-white mt-3">
                  {badgeText[b.id].title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {badgeText[b.id].desc}
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      b.earned ? 'bg-[#138808]' : 'bg-[#FF9933]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* My Reports & Supported Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white">
              {t.profile.myReports}
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {myReports.length}
            </span>
          </div>

          {myReports.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {t.profile.noReportsYet}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/report')}
                className="px-4 py-2 rounded-xl bg-[#FF9933] text-[#0B1F3A] text-xs font-semibold cursor-pointer"
              >
                {t.landing.ctaReport}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onNavigate(`/reports/${r.id}`)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#FF9933] transition-colors flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                    <ResilientImage
                      src={r.photoUrl}
                      alt={r.shortDescription}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">
                        {t.issues[r.issueType]}
                      </span>
                      <StatusIndicator status={r.status} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {r.ward} · {r.address}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-[#FF9933]" />
              <span>{t.profile.supportedReports}</span>
            </h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {supportedReports.length}
            </span>
          </div>

          {supportedReports.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {t.profile.noSupportedYet}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/map')}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-white text-xs font-semibold cursor-pointer"
              >
                {t.landing.ctaMap}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {supportedReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onNavigate(`/reports/${r.id}`)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#FF9933] transition-colors flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                    <ResilientImage
                      src={r.photoUrl}
                      alt={r.shortDescription}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">
                        {t.issues[r.issueType]}
                      </span>
                      <StatusIndicator status={r.status} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {r.ward} · {r.upvotesCount} upvotes
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
