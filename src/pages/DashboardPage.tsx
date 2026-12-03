import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Clock, FileText, Flame, Trophy } from 'lucide-react';
import { StatusIndicator } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useReports } from '../context/ReportsContext';
import { computeDashboardMetrics } from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function DashboardPage({ onNavigate }: Props) {
  const { t, darkMode } = useApp();
  const { reports } = useReports();

  const metrics = useMemo(() => computeDashboardMetrics(reports), [reports]);

  const categoryChartData = useMemo(
    () =>
      metrics.byCategory.map((item) => ({
        name: t.issues[item.category],
        Reported: item.count,
        Fixed: item.fixed,
      })),
    [metrics.byCategory, t.issues]
  );

  const axisColor = darkMode ? '#94A3B8' : '#475569';
  const gridColor = darkMode ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0F172A' : '#FFFFFF',
    borderColor: darkMode ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    color: darkMode ? '#F8FAFC' : '#0B1F3A',
    fontSize: '12px',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white">
          {t.dashboard.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
          {t.dashboard.subtitle}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.totalReports}
            </p>
            <p className="text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white tabular-nums mt-1">
              {metrics.totalReports}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-[#FF9933] flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.percentFixed}
            </p>
            <p className="text-3xl font-heading font-bold text-[#138808] dark:text-emerald-400 tabular-nums mt-1">
              {metrics.fixedRatePct}%
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#138808] dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.avgFixTime}
            </p>
            <p className="text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white tabular-nums mt-1">
              {metrics.avgFixDays}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                {t.dashboard.daysUnit}
              </span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#FF9933] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white mb-4">
            {t.dashboard.byCategoryTitle}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar
                  dataKey="Reported"
                  fill={darkMode ? '#60A5FA' : '#0B1F3A'}
                  radius={[6, 6, 0, 0]}
                />
                <Bar dataKey="Fixed" fill="#138808" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white mb-4">
            {t.dashboard.overTimeTitle}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={metrics.overTime}
                margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="reported"
                  name={t.statuses.Reported}
                  stroke="#FF9933"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="fixed"
                  name={t.statuses.Fixed}
                  stroke="#138808"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ward Rankings & Top 5 Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-[#FF9933]" />
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white">
              {t.dashboard.wardSpeedTitle}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 font-medium">{t.dashboard.wardCol}</th>
                  <th className="py-2.5 font-medium">{t.dashboard.fixedCol}</th>
                  <th className="py-2.5 font-medium text-right">{t.dashboard.avgDaysCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {metrics.wardRankings.map((w, idx) => (
                  <tr key={w.ward}>
                    <td className="py-3 font-medium text-[#0B1F3A] dark:text-slate-100">
                      <span className="text-slate-400 mr-2 tabular-nums">#{idx + 1}</span>
                      {w.ward}
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300 tabular-nums">
                      {w.fixed}/{w.total} ({w.fixRatePct}%)
                    </td>
                    <td className="py-3 text-right font-semibold text-[#138808] dark:text-emerald-400 tabular-nums">
                      {w.fixed > 0 ? `${w.avgFixDays} ${t.dashboard.daysUnit}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-red-500" />
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white">
              {t.dashboard.hotspotsTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {metrics.topHotspots.map((h, idx) => (
              <button
                key={h.id}
                type="button"
                onClick={() => onNavigate(`/reports/${h.id}`)}
                className="w-full text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#FF9933] tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">
                      {t.issues[h.issueType]} · {h.ward}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {h.address}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <StatusIndicator status={h.status} />
                  <span className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 tabular-nums">
                    ▲ {h.upvotesCount}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
