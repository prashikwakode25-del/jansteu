import { ArrowRight, Camera, CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { LiveMapCanvas } from '../components/LiveMapCanvas';
import { ResilientImage } from '../components/ResilientImage';
import { StatusIndicator } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useReports } from '../context/ReportsContext';
import { HERO_PUNE_IMAGE } from '../data/puneSeedReports';
import { PUNE_CENTER } from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function LandingPage({ onNavigate }: Props) {
  const { t } = useApp();
  const { reports } = useReports();

  const totalReported = reports.length;
  const totalFixed = reports.filter((r) => r.status === 'Fixed').length;
  const uniqueCitizens = new Set(reports.map((r) => r.reporterId)).size + 140;

  return (
    <div className="pb-20 md:pb-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 md:pt-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs font-semibold tracking-wide text-[#FF9933] mb-3">
              {t.landing.badge}
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-[#0B1F3A] dark:text-white tracking-tight leading-[1.15] max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              {t.landing.heroTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t.landing.heroSub}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/report')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FF9933] text-[#0B1F3A] font-heading font-semibold text-base hover:bg-[#f28a22] transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-5 h-5" />
                <span>{t.landing.ctaReport}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/map')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-900 text-[#0B1F3A] dark:text-slate-100 border border-slate-200 dark:border-slate-700 font-medium text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MapPin className="w-4 h-4 text-[#0B1F3A] dark:text-[#FF9933]" />
                <span>{t.landing.ctaMap}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="lg:col-span-5"
          >
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
              <ResilientImage
                src={HERO_PUNE_IMAGE}
                alt="Pune civic avenue at golden hour"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-xs font-medium text-amber-300">
                  Pune Municipal Action · Live
                </p>
                <p className="text-sm sm:text-base font-heading font-semibold mt-0.5">
                  Shivajinagar · Kothrud · Hinjewadi · Hadapsar · Viman Nagar
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Live Counters Strip (Full-width row below hero split) */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.statReported}
              </p>
              <p className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white tabular-nums mt-1">
                {totalReported}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#FF9933] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.statFixed}
              </p>
              <p className="text-2xl sm:text-3xl font-heading font-bold text-[#138808] dark:text-emerald-400 tabular-nums mt-1">
                {totalFixed}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#138808] dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.landing.statCitizens}
              </p>
              <p className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white tabular-nums mt-1">
                {uniqueCitizens}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-slate-200 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white">
            {t.landing.howTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.landing.howSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: t.landing.step1Title,
              desc: t.landing.step1Desc,
              icon: Camera,
            },
            {
              title: t.landing.step2Title,
              desc: t.landing.step2Desc,
              icon: MapPin,
            },
            {
              title: t.landing.step3Title,
              desc: t.landing.step3Desc,
              icon: ShieldCheck,
            },
          ].map((step) => (
            <div
              key={step.title}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] dark:bg-slate-800 text-[#FF9933] flex items-center justify-center mb-4">
                  <step.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-[#0B1F3A] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Map Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white">
              {t.landing.mapPreviewTitle}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {t.landing.mapPreviewSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/map')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            <span>{t.landing.openFullMap}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 h-[380px] lg:h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xs">
            <LiveMapCanvas
              reports={reports}
              center={PUNE_CENTER}
              zoom={12}
              onSelectReport={(r) => onNavigate(`/reports/${r.id}`)}
              heightClass="h-full"
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            {reports.slice(0, 4).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigate(`/reports/${r.id}`)}
                className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-[#FF9933] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white line-clamp-1">
                    {t.issues[r.issueType]}
                  </p>
                  <StatusIndicator status={r.status} />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 mt-1">
                  {r.address}
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{r.ward}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{r.upvotesCount} upvotes</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <p>{t.landing.footerNote}</p>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => onNavigate('/map')}
            className="hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
          >
            {t.nav.map}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
          >
            {t.nav.dashboard}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/report')}
            className="hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
          >
            {t.nav.report}
          </button>
        </div>
      </footer>
    </div>
  );
}
