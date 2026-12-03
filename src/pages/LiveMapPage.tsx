import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Flame,
  List,
  LocateFixed,
  MapPin,
  ThumbsUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LiveMapCanvas } from '../components/LiveMapCanvas';
import { ResilientImage } from '../components/ResilientImage';
import { STATUS_COLORS, StatusIndicator } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportsContext';
import type { CivicReport, IssueType, ReportStatus } from '../types';
import {
  countIssuesWithinRadius,
  haversineDistanceMeters,
  ISSUE_TYPES,
  PUNE_CENTER,
  REPORT_STATUSES,
} from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function LiveMapPage({ onNavigate }: Props) {
  const { t } = useApp();
  const { user } = useAuth();
  const { reports, upvotedReportIds, toggleUpvote } = useReports();

  const [typeFilter, setTypeFilter] = useState<'all' | IssueType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [distanceFilterKm, setDistanceFilterKm] = useState<number>(0);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showListPanel, setShowListPanel] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [mapCenter, setMapCenter] = useState(PUNE_CENTER);
  const [mapZoom, setMapZoom] = useState(12);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [upvoteError, setUpvoteError] = useState<string | null>(null);

  const referencePoint = userLocation ?? { lat: 18.5227, lng: 73.8415 };

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (typeFilter !== 'all' && r.issueType !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (distanceFilterKm > 0) {
        const dist = haversineDistanceMeters(
          referencePoint.lat,
          referencePoint.lng,
          r.lat,
          r.lng
        );
        if (dist > distanceFilterKm * 1000) return false;
      }
      return true;
    });
  }, [reports, typeFilter, statusFilter, distanceFilterKm, referencePoint]);

  const nearby500mCount = useMemo(
    () =>
      countIssuesWithinRadius(
        reports,
        referencePoint.lat,
        referencePoint.lng,
        500
      ),
    [reports, referencePoint]
  );

  const selectedReport: CivicReport | null = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? null,
    [reports, selectedReportId]
  );

  const handleNearMe = () => {
    if (!navigator.geolocation) {
      const fallback = { lat: 18.5227, lng: 73.8415 };
      setUserLocation(fallback);
      setMapCenter(fallback);
      setMapZoom(14);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setMapCenter(coords);
        setMapZoom(14);
      },
      () => {
        // Fallback to central Pune Shivajinagar if browser blocks geolocation
        const fallback = { lat: 18.5227, lng: 73.8415 };
        setUserLocation(fallback);
        setMapCenter(fallback);
        setMapZoom(14);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleSupport = async (reportId: string) => {
    setUpvoteError(null);
    if (!user) {
      onNavigate('/auth');
      return;
    }
    try {
      await toggleUpvote(reportId);
    } catch (err) {
      setUpvoteError(err instanceof Error ? err.message : 'Unable to upvote.');
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-3.5rem)] md:h-[calc(100vh-4rem)] overflow-hidden pb-14 md:pb-0">
      {/* Full-Screen Map */}
      <LiveMapCanvas
        reports={filteredReports}
        selectedReportId={selectedReportId}
        onSelectReport={(r) => {
          setSelectedReportId(r.id);
          setShowListPanel(false);
        }}
        center={mapCenter}
        zoom={mapZoom}
        showHeatmap={showHeatmap}
        userLocation={userLocation}
        heightClass="h-full rounded-none"
      />

      {/* Top Controls Overlay */}
      <div className="absolute top-3 left-3 right-14 z-20 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#FF9933]" />
            <span className="tabular-nums">
              {nearby500mCount} {t.map.within500m}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNearMe}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <LocateFixed className="w-4 h-4 text-[#FF9933]" />
            <span>{t.map.nearMe}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHeatmap((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border shadow-sm text-xs font-semibold cursor-pointer transition-colors ${
              showHeatmap
                ? 'bg-[#FF9933] text-[#0B1F3A] border-[#FF9933]'
                : 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-[#0B1F3A] dark:text-white border-slate-200 dark:border-slate-700'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>{showHeatmap ? t.map.pinsView : t.map.heatmap}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowListPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border shadow-sm text-xs font-semibold cursor-pointer transition-colors ${
              showListPanel
                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                : 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-[#0B1F3A] dark:text-white border-slate-200 dark:border-slate-700'
            }`}
          >
            <List className="w-4 h-4 text-[#FF9933]" />
            <span className="tabular-nums">{filteredReports.length}</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <select
            aria-label={t.map.allTypes}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | IssueType)}
            className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white shadow-xs"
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
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | ReportStatus)
            }
            className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white shadow-xs"
          >
            <option value="all">{t.map.allStatuses}</option>
            {REPORT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {t.statuses[st]}
              </option>
            ))}
          </select>

          <select
            aria-label={t.map.allDistances}
            value={distanceFilterKm}
            onChange={(e) => setDistanceFilterKm(Number(e.target.value))}
            className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-white shadow-xs"
          >
            <option value={0}>{t.map.allDistances}</option>
            <option value={1}>{t.map.within1km}</option>
            <option value={3}>{t.map.within3km}</option>
            <option value={5}>{t.map.within5km}</option>
          </select>
        </div>
      </div>

      {/* Empty Filter State */}
      {filteredReports.length === 0 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-md text-xs font-medium text-slate-600 dark:text-slate-300">
          {t.map.emptyFilter}
        </div>
      )}

      {/* Status Color Legend (Desktop bottom-right) */}
      <div className="hidden md:flex items-center gap-3 absolute bottom-6 right-14 z-20 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-medium text-[#0B1F3A] dark:text-slate-200">
        {REPORT_STATUSES.map((st) => (
          <span key={st} className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: STATUS_COLORS[st].hex }}
            />
            <span>{t.statuses[st]}</span>
          </span>
        ))}
      </div>

      {/* Collapsible Filtered Issues List Drawer */}
      <AnimatePresence>
        {showListPanel && !selectedReport && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed md:absolute bottom-14 md:bottom-4 left-3 right-3 md:left-4 md:right-auto md:w-[380px] z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[58vh] flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0B1F3A] dark:text-white tabular-nums">
                {filteredReports.length} Pune Issues
              </span>
              <button
                type="button"
                aria-label="Close issue list"
                onClick={() => setShowListPanel(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedReportId(r.id);
                    setMapCenter({ lat: r.lat, lng: r.lng });
                    setMapZoom(15);
                    setShowListPanel(false);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B1F3A] dark:text-white truncate">
                      {t.issues[r.issueType]} · {r.ward}
                    </span>
                    <StatusIndicator status={r.status} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {r.address}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet / Drawer for Selected Pin */}
      <AnimatePresence>
        {selectedReport && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed md:absolute bottom-14 md:bottom-4 left-0 right-0 md:left-4 md:right-auto md:w-[420px] z-30 bg-white dark:bg-slate-900 border-t md:border border-slate-200 dark:border-slate-800 rounded-t-3xl md:rounded-2xl shadow-xl max-h-[72vh] overflow-y-auto"
          >
            <div className="md:hidden w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 mb-1" />

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <StatusIndicator status={selectedReport.status} />
                  <h2 className="text-lg font-heading font-bold text-[#0B1F3A] dark:text-white mt-2">
                    {t.issues[selectedReport.issueType]}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {selectedReport.ward} · {selectedReport.address}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close issue details"
                  onClick={() => setSelectedReportId(null)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <ResilientImage
                  src={selectedReport.photoUrl}
                  alt={selectedReport.shortDescription}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedReport.shortDescription}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <StatusTimeline
                  status={selectedReport.status}
                  timeline={selectedReport.timeline}
                />
              </div>

              {upvoteError && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {upvoteError}
                </p>
              )}

              <div className="sticky bottom-0 bg-white dark:bg-slate-900 pt-2.5 pb-1 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleSupport(selectedReport.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    upvotedReportIds.has(selectedReport.id)
                      ? 'bg-[#138808] text-white'
                      : 'bg-[#FF9933] text-[#0B1F3A] hover:bg-[#f28a22]'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>
                    {upvotedReportIds.has(selectedReport.id)
                      ? t.map.supported
                      : t.map.supportIssue}{' '}
                    ({selectedReport.upvotesCount})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`/reports/${selectedReport.id}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-slate-800 text-white text-sm font-medium hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.map.viewDetails}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
