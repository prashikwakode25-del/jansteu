import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Database,
  Loader2,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { StatusIndicator } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportsContext';
import { compressImageToDataUrl, uploadIssuePhoto } from '../lib/storage';
import type { IssueType, ReportStatus } from '../types';
import { ISSUE_TYPES, REPORT_STATUSES } from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function AdminPage({ onNavigate }: Props) {
  const { t } = useApp();
  const { isAdmin } = useAuth();
  const { reports, updateReportStatus, seedDemoReportsToFirestore } = useReports();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | IssueType>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (typeFilter !== 'all' && r.issueType !== typeFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.ward.toLowerCase().includes(q) ||
        r.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [reports, search, statusFilter, typeFilter]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center pb-24">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-heading font-bold text-[#0B1F3A] dark:text-white">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            {t.admin.accessDenied}
          </p>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (reportId: string, nextStatus: ReportStatus) => {
    setBusyId(reportId);
    setError(null);
    setNotice(null);
    try {
      await updateReportStatus(
        reportId,
        nextStatus,
        `Status updated to ${nextStatus} by Municipal Admin`
      );
      setNotice(`Updated ${reportId} to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAfterPhotoUpload = async (
    reportId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyId(reportId);
    setError(null);
    setNotice(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      const url = await uploadIssuePhoto(
        compressed,
        `reports/after/${reportId}_${Date.now()}.jpg`
      );
      await updateReportStatus(
        reportId,
        'Fixed',
        'Verified repair photo uploaded by PMC Admin',
        url
      );
      setNotice(`Uploaded repair photo & marked ${reportId} as Fixed.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload after photo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const count = await seedDemoReportsToFirestore();
      setNotice(
        count > 0
          ? `Synced ${count} Pune demo reports to Firestore.`
          : 'All 25 Pune demo reports are already synced in Firestore.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync demo data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.admin.subtitle}
          </p>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={() => void handleSeed()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 self-start"
        >
          {seeding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Database className="w-4 h-4" />
          )}
          <span>{seeding ? t.admin.seeding : t.admin.seedDemoBtn}</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-[#138808] dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs sm:text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.admin.searchPlaceholder}
            aria-label={t.admin.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
          />
        </div>
        <select
          aria-label={t.map.allTypes}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | IssueType)}
          className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0B1F3A] dark:text-white"
        >
          <option value="all">{t.map.allTypes}</option>
          {ISSUE_TYPES.map((type) => (
            <option key={type} value={type}>
              {t.issues[type]}
            </option>
          ))}
        </select>
        <select
          aria-label={t.map.allStatuses}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ReportStatus)}
          className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#0B1F3A] dark:text-white"
        >
          <option value="all">{t.map.allStatuses}</option>
          {REPORT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {t.statuses[st]}
            </option>
          ))}
        </select>
      </div>

      {/* Reports Management Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4 font-semibold">{t.admin.issueCol}</th>
                <th className="py-3 px-4 font-semibold">{t.admin.wardCol}</th>
                <th className="py-3 px-4 font-semibold">{t.admin.statusCol}</th>
                <th className="py-3 px-4 font-semibold">{t.admin.afterPhotoCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                        <ResilientImage
                          src={r.photoUrl}
                          alt={r.shortDescription}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 max-w-xs">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/reports/${r.id}`)}
                          className="font-semibold text-[#0B1F3A] dark:text-white hover:underline text-left cursor-pointer"
                        >
                          {t.issues[r.issueType]}{' '}
                          <span className="text-xs font-mono-tabular text-slate-400">
                            ({r.id})
                          </span>
                        </button>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {r.address}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {r.ward}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${r.id}`}
                        disabled={busyId === r.id}
                        value={r.status}
                        onChange={(e) =>
                          void handleStatusChange(r.id, e.target.value as ReportStatus)
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white cursor-pointer"
                      >
                        {REPORT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {t.statuses[st]}
                          </option>
                        ))}
                      </select>
                      <StatusIndicator status={r.status} />
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {r.afterPhotoUrl && (
                        <img
                          src={r.afterPhotoUrl}
                          alt="After repair"
                          className="w-10 h-10 rounded-lg object-cover border border-emerald-300"
                        />
                      )}
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap">
                        {busyId === r.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Camera className="w-3.5 h-3.5 text-[#138808]" />
                        )}
                        <span>{t.admin.uploadAfter}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={busyId === r.id}
                          onChange={(e) => void handleAfterPhotoUpload(r.id, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
