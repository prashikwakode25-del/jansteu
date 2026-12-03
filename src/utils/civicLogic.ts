import type {
  BadgeInfo,
  CivicReport,
  Department,
  IssueType,
  ReportStatus,
} from '../types';

export const ISSUE_TYPES: IssueType[] = [
  'Pothole',
  'Garbage',
  'Broken Streetlight',
  'Water Leak',
  'Drainage',
  'Illegal Dumping',
];

export const DEPARTMENTS: Department[] = [
  'Roads',
  'Sanitation',
  'Electricity',
  'Water Supply',
  'Drainage',
];

export const REPORT_STATUSES: ReportStatus[] = [
  'Reported',
  'Acknowledged',
  'In Progress',
  'Fixed',
];

export const PUNE_CENTER = { lat: 18.5204, lng: 73.8567 };

export const PUNE_WARDS: Array<{ name: string; lat: number; lng: number }> = [
  { name: 'Shivajinagar', lat: 18.5308, lng: 73.8475 },
  { name: 'Kothrud', lat: 18.5074, lng: 73.8077 },
  { name: 'Hinjewadi', lat: 18.5913, lng: 73.7389 },
  { name: 'Hadapsar', lat: 18.5089, lng: 73.9259 },
  { name: 'Viman Nagar', lat: 18.5679, lng: 73.9143 },
];

/**
 * Great-circle Haversine distance between two lat/lng coordinates in meters.
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface NearbyDuplicateMatch {
  report: CivicReport;
  distanceMeters: number;
}

/**
 * Finds active (non-Fixed) same-type civic reports within `radiusMeters` (default 50m).
 */
export function findNearbyDuplicates(
  reports: CivicReport[],
  lat: number,
  lng: number,
  issueType: IssueType,
  radiusMeters = 50
): NearbyDuplicateMatch[] {
  return reports
    .filter((r) => r.issueType === issueType && r.status !== 'Fixed')
    .map((report) => ({
      report,
      distanceMeters: haversineDistanceMeters(lat, lng, report.lat, report.lng),
    }))
    .filter((m) => m.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

/**
 * Counts reports within `radiusMeters` of a coordinate (default 500m).
 */
export function countIssuesWithinRadius(
  reports: CivicReport[],
  lat: number,
  lng: number,
  radiusMeters = 500
): number {
  return reports.filter(
    (r) => haversineDistanceMeters(lat, lng, r.lat, r.lng) <= radiusMeters
  ).length;
}

export function daysSinceReported(
  report: Pick<CivicReport, 'createdAt'>,
  nowMs: number = Date.now()
): number {
  const createdMs = new Date(report.createdAt).getTime();
  if (Number.isNaN(createdMs)) return 0;
  return Math.max(0, Math.floor((nowMs - createdMs) / (1000 * 60 * 60 * 24)));
}

/**
 * Reports stuck in "Reported" status for >= 7 days are eligible for formal escalation.
 */
export function isEligibleForEscalation(
  report: Pick<CivicReport, 'status' | 'createdAt'>,
  nowMs: number = Date.now()
): boolean {
  return report.status === 'Reported' && daysSinceReported(report, nowMs) >= 7;
}

export function inferPuneWardFromCoords(
  lat: number,
  lng: number,
  address = ''
): string {
  const lower = address.toLowerCase();
  for (const ward of PUNE_WARDS) {
    if (lower.includes(ward.name.toLowerCase())) {
      return ward.name;
    }
  }
  let closest = PUNE_WARDS[0];
  let bestDist = Infinity;
  for (const ward of PUNE_WARDS) {
    const d = haversineDistanceMeters(lat, lng, ward.lat, ward.lng);
    if (d < bestDist) {
      bestDist = d;
      closest = ward;
    }
  }
  return closest.name;
}

export interface WardRankingItem {
  ward: string;
  total: number;
  fixed: number;
  fixRatePct: number;
  avgFixDays: number;
}

export interface HotspotItem {
  id: string;
  address: string;
  ward: string;
  issueType: IssueType;
  upvotesCount: number;
  status: ReportStatus;
}

export interface DashboardMetrics {
  totalReports: number;
  fixedCount: number;
  fixedRatePct: number;
  avgFixDays: number;
  byCategory: Array<{ category: IssueType; count: number; fixed: number }>;
  overTime: Array<{ date: string; reported: number; fixed: number }>;
  wardRankings: WardRankingItem[];
  topHotspots: HotspotItem[];
}

export function computeDashboardMetrics(reports: CivicReport[]): DashboardMetrics {
  const totalReports = reports.length;
  const fixedReports = reports.filter((r) => r.status === 'Fixed');
  const fixedCount = fixedReports.length;
  const fixedRatePct =
    totalReports > 0 ? Math.round((fixedCount / totalReports) * 100) : 0;

  // Compute average fix time in days from createdAt to Fixed timeline entry (or updatedAt)
  let totalFixDays = 0;
  for (const r of fixedReports) {
    const fixedEntry = r.timeline.find((t) => t.status === 'Fixed');
    const endMs = new Date(fixedEntry?.timestamp ?? r.updatedAt).getTime();
    const startMs = new Date(r.createdAt).getTime();
    const days = Math.max(0.5, (endMs - startMs) / (1000 * 60 * 60 * 24));
    totalFixDays += days;
  }
  const avgFixDays =
    fixedCount > 0 ? Number((totalFixDays / fixedCount).toFixed(1)) : 0;

  // By category
  const byCategory = ISSUE_TYPES.map((category) => {
    const matching = reports.filter((r) => r.issueType === category);
    return {
      category,
      count: matching.length,
      fixed: matching.filter((r) => r.status === 'Fixed').length,
    };
  });

  // Reports over time (last 14 days grouped by MMM DD)
  const dateBuckets: Record<string, { sortKey: string; reported: number; fixed: number }> = {};
  for (const r of reports) {
    const d = new Date(r.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const sortKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    if (!dateBuckets[sortKey]) {
      dateBuckets[sortKey] = { sortKey, reported: 0, fixed: 0 };
    }
    dateBuckets[sortKey].reported += 1;
    if (r.status === 'Fixed') {
      dateBuckets[sortKey].fixed += 1;
    }
    void label;
  }
  const overTime = Object.values(dateBuckets)
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((b) => ({
      date: new Date(`${b.sortKey}T00:00:00Z`).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      }),
      reported: b.reported,
      fixed: b.fixed,
    }));

  // Ward rankings by fix speed (faster avgFixDays & higher fixRatePct first)
  const wardSet = Array.from(new Set(reports.map((r) => r.ward)));
  const wardRankings: WardRankingItem[] = wardSet
    .map((ward) => {
      const wr = reports.filter((r) => r.ward === ward);
      const wFixed = wr.filter((r) => r.status === 'Fixed');
      let sumDays = 0;
      for (const r of wFixed) {
        const fixedEntry = r.timeline.find((t) => t.status === 'Fixed');
        const endMs = new Date(fixedEntry?.timestamp ?? r.updatedAt).getTime();
        const startMs = new Date(r.createdAt).getTime();
        sumDays += Math.max(0.5, (endMs - startMs) / (1000 * 60 * 60 * 24));
      }
      const wAvg = wFixed.length > 0 ? Number((sumDays / wFixed.length).toFixed(1)) : 99;
      return {
        ward,
        total: wr.length,
        fixed: wFixed.length,
        fixRatePct: wr.length > 0 ? Math.round((wFixed.length / wr.length) * 100) : 0,
        avgFixDays: wAvg,
      };
    })
    .sort((a, b) => {
      if (a.fixed === 0 && b.fixed > 0) return 1;
      if (b.fixed === 0 && a.fixed > 0) return -1;
      if (a.avgFixDays !== b.avgFixDays) return a.avgFixDays - b.avgFixDays;
      return b.fixRatePct - a.fixRatePct;
    });

  // Top 5 hotspots (highest upvotes among active/recent issues)
  const topHotspots: HotspotItem[] = [...reports]
    .sort((a, b) => b.upvotesCount - a.upvotesCount)
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      address: r.address,
      ward: r.ward,
      issueType: r.issueType,
      upvotesCount: r.upvotesCount,
      status: r.status,
    }));

  return {
    totalReports,
    fixedCount,
    fixedRatePct,
    avgFixDays,
    byCategory,
    overTime,
    wardRankings,
    topHotspots,
  };
}

export function computeCitizenBadges(
  reportsCount: number,
  supportedCount: number
): BadgeInfo[] {
  return [
    {
      id: 'first_report',
      earned: reportsCount >= 1,
      progress: Math.min(1, reportsCount),
      target: 1,
    },
    {
      id: 'five_reports',
      earned: reportsCount >= 5,
      progress: Math.min(5, reportsCount),
      target: 5,
    },
    {
      id: 'community_hero',
      earned: reportsCount + supportedCount >= 10,
      progress: Math.min(10, reportsCount + supportedCount),
      target: 10,
    },
  ];
}
