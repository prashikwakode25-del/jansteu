import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCitizenBadges,
  computeDashboardMetrics,
  countIssuesWithinRadius,
  daysSinceReported,
  findNearbyDuplicates,
  haversineDistanceMeters,
  inferPuneWardFromCoords,
  isEligibleForEscalation,
} from './civicLogic';
import type { CivicReport } from '../types';

const makeReport = (overrides: Partial<CivicReport> = {}): CivicReport => ({
  id: 'JS-1001',
  reporterId: 'user-1',
  reporterName: 'Aarav Deshmukh',
  issueType: 'Pothole',
  severity: 'high',
  shortDescription: 'Deep pothole near main junction',
  department: 'Roads',
  address: 'FC Road, Shivajinagar, Pune',
  ward: 'Shivajinagar',
  lat: 18.5308,
  lng: 73.8475,
  photoUrl: '/test.jpg',
  complaintLetter: 'Dear Municipal Commissioner...',
  language: 'en',
  status: 'Reported',
  upvotesCount: 5,
  commentsCount: 1,
  timeline: [{ status: 'Reported', timestamp: '2026-11-20T10:00:00Z' }],
  createdAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-20T10:00:00Z',
  ...overrides,
});

test('haversineDistanceMeters computes accurate Pune distances', () => {
  const same = haversineDistanceMeters(18.5308, 73.8475, 18.5308, 73.8475);
  assert.equal(same, 0);

  // ~25m north shift (~0.000225 deg lat)
  const near = haversineDistanceMeters(18.5308, 73.8475, 18.531025, 73.8475);
  assert.ok(near > 20 && near < 30, `Expected ~25m, got ${near}`);
});

test('findNearbyDuplicates matches same-type non-fixed reports within 50m', () => {
  const reports = [
    makeReport({ id: 'R1', lat: 18.5308, lng: 73.8475, issueType: 'Pothole', status: 'Reported' }),
    makeReport({ id: 'R2', lat: 18.5308, lng: 73.8475, issueType: 'Garbage', status: 'Reported' }),
    makeReport({ id: 'R3', lat: 18.5308, lng: 73.8475, issueType: 'Pothole', status: 'Fixed' }),
    makeReport({ id: 'R4', lat: 18.5400, lng: 73.8475, issueType: 'Pothole', status: 'Reported' }),
  ];
  const dupes = findNearbyDuplicates(reports, 18.5309, 73.8475, 'Pothole', 50);
  assert.equal(dupes.length, 1);
  assert.equal(dupes[0].report.id, 'R1');
});

test('countIssuesWithinRadius counts reports inside 500m', () => {
  const reports = [
    makeReport({ id: 'R1', lat: 18.5308, lng: 73.8475 }),
    makeReport({ id: 'R2', lat: 18.5320, lng: 73.8480 }), // ~143m away
    makeReport({ id: 'R3', lat: 18.5913, lng: 73.7389 }), // Hinjewadi (~13km)
  ];
  assert.equal(countIssuesWithinRadius(reports, 18.5308, 73.8475, 500), 2);
});

test('escalation eligibility triggers after 7 days only when status is Reported', () => {
  const now = new Date('2026-12-02T10:00:00Z').getTime();
  const oldReported = makeReport({ createdAt: '2026-11-24T10:00:00Z', status: 'Reported' });
  const freshReported = makeReport({ createdAt: '2026-11-28T10:00:00Z', status: 'Reported' });
  const oldAcknowledged = makeReport({ createdAt: '2026-11-20T10:00:00Z', status: 'Acknowledged' });

  assert.equal(daysSinceReported(oldReported, now), 8);
  assert.equal(isEligibleForEscalation(oldReported, now), true);
  assert.equal(isEligibleForEscalation(freshReported, now), false);
  assert.equal(isEligibleForEscalation(oldAcknowledged, now), false);
});

test('computeDashboardMetrics aggregates category counts, fix rate, and ward ranking', () => {
  const reports = [
    makeReport({
      id: 'R1',
      ward: 'Kothrud',
      issueType: 'Pothole',
      status: 'Fixed',
      upvotesCount: 12,
      createdAt: '2026-11-20T00:00:00Z',
      updatedAt: '2026-11-22T00:00:00Z',
      timeline: [
        { status: 'Reported', timestamp: '2026-11-20T00:00:00Z' },
        { status: 'Fixed', timestamp: '2026-11-22T00:00:00Z' },
      ],
    }),
    makeReport({
      id: 'R2',
      ward: 'Hadapsar',
      issueType: 'Garbage',
      status: 'Reported',
      upvotesCount: 24,
      createdAt: '2026-11-21T00:00:00Z',
    }),
  ];
  const metrics = computeDashboardMetrics(reports);
  assert.equal(metrics.totalReports, 2);
  assert.equal(metrics.fixedCount, 1);
  assert.equal(metrics.fixedRatePct, 50);
  assert.equal(metrics.avgFixDays, 2);
  assert.equal(metrics.wardRankings[0].ward, 'Kothrud');
  assert.equal(metrics.topHotspots[0].id, 'R2');
});

test('inferPuneWardFromCoords identifies Pune wards', () => {
  assert.equal(inferPuneWardFromCoords(18.5913, 73.7389, ''), 'Hinjewadi');
  assert.equal(inferPuneWardFromCoords(18.52, 73.85, 'Paud Road, Kothrud, Pune'), 'Kothrud');
});

test('computeCitizenBadges unlocks milestones properly', () => {
  const badges = computeCitizenBadges(5, 5);
  assert.equal(badges.every((b) => b.earned), true);

  const starter = computeCitizenBadges(1, 0);
  assert.equal(starter[0].earned, true);
  assert.equal(starter[1].earned, false);
  assert.equal(starter[2].earned, false);
});
