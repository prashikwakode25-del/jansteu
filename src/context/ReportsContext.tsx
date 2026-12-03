import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { PUNE_SEED_COMMENTS, PUNE_SEED_REPORTS } from '../data/puneSeedReports';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CivicReport,
  Department,
  IssueType,
  Language,
  ReportComment,
  ReportStatus,
  Severity,
} from '../types';
import { useAuth } from './AuthContext';

export interface CreateReportInput {
  issueType: IssueType;
  severity: Severity;
  shortDescription: string;
  department: Department;
  address: string;
  ward: string;
  lat: number;
  lng: number;
  photoUrl: string;
  complaintLetter: string;
  language: Language;
}

interface ReportsContextValue {
  reports: CivicReport[];
  commentsByReport: Record<string, ReportComment[]>;
  upvotedReportIds: Set<string>;
  loading: boolean;
  firestoreReportIds: Set<string>;
  createReport: (input: CreateReportInput) => Promise<CivicReport>;
  toggleUpvote: (reportId: string) => Promise<boolean>;
  addComment: (reportId: string, text: string) => Promise<void>;
  updateReportStatus: (
    reportId: string,
    status: ReportStatus,
    note?: string,
    afterPhotoUrl?: string
  ) => Promise<void>;
  seedDemoReportsToFirestore: () => Promise<number>;
}

const ReportsContext = createContext<ReportsContextValue | null>(null);

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, isAdmin } = useAuth();
  const [firestoreReports, setFirestoreReports] = useState<CivicReport[]>([]);
  const [seedOverlayReports, setSeedOverlayReports] =
    useState<CivicReport[]>(PUNE_SEED_REPORTS);
  const [firestoreComments, setFirestoreComments] = useState<ReportComment[]>([]);
  const [localComments, setLocalComments] =
    useState<ReportComment[]>(PUNE_SEED_COMMENTS);
  const [firestoreUpvotes, setFirestoreUpvotes] = useState<Set<string>>(new Set());
  const [localUpvotes, setLocalUpvotes] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reportsQuery = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc')
    );
    const unsubReports = onSnapshot(
      reportsQuery,
      (snapshot) => {
        const docs: CivicReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            reporterId: String(data.reporterId || ''),
            reporterName: String(data.reporterName || 'Pune Citizen'),
            issueType: data.issueType as IssueType,
            severity: data.severity as Severity,
            shortDescription: String(data.shortDescription || ''),
            department: data.department as Department,
            address: String(data.address || ''),
            ward: String(data.ward || 'Shivajinagar'),
            lat: Number(data.lat ?? 18.5204),
            lng: Number(data.lng ?? 73.8567),
            photoUrl: String(data.photoUrl || ''),
            afterPhotoUrl: data.afterPhotoUrl ? String(data.afterPhotoUrl) : undefined,
            complaintLetter: String(data.complaintLetter || ''),
            language: (data.language as Language) || 'en',
            status: data.status as ReportStatus,
            upvotesCount: Number(data.upvotesCount ?? 0),
            commentsCount: Number(data.commentsCount ?? 0),
            timeline: Array.isArray(data.timeline) ? data.timeline : [],
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          };
        });
        setFirestoreReports(docs);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'reports');
      }
    );

    const commentsQuery = query(
      collection(db, 'comments'),
      orderBy('createdAt', 'asc')
    );
    const unsubComments = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const list: ReportComment[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            reportId: String(data.reportId || ''),
            userId: String(data.userId || ''),
            authorName: String(data.authorName || 'Citizen'),
            text: String(data.text || ''),
            isOfficial: Boolean(data.isOfficial),
            createdAt: tsToIso(data.createdAt),
          };
        });
        setFirestoreComments(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'comments');
      }
    );

    const unsubUpvotes = onSnapshot(
      collection(db, 'upvotes'),
      (snapshot) => {
        if (!user) {
          setFirestoreUpvotes(new Set());
          return;
        }
        const mine = new Set<string>();
        snapshot.docs.forEach((d) => {
          const data = d.data();
          if (data.userId === user.uid && data.reportId) {
            mine.add(String(data.reportId));
          }
        });
        setFirestoreUpvotes(mine);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'upvotes');
      }
    );

    return () => {
      unsubReports();
      unsubComments();
      unsubUpvotes();
    };
  }, [user]);

  const firestoreReportIds = useMemo(
    () => new Set(firestoreReports.map((r) => r.id)),
    [firestoreReports]
  );

  // Merge Firestore live reports with remaining Pune seed reports so first load is always alive
  const reports = useMemo(() => {
    const remainingSeeds = seedOverlayReports.filter(
      (s) => !firestoreReportIds.has(s.id)
    );
    return [...firestoreReports, ...remainingSeeds].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [firestoreReports, seedOverlayReports, firestoreReportIds]);

  const commentsByReport = useMemo(() => {
    const grouped: Record<string, ReportComment[]> = {};
    const combined = [...localComments, ...firestoreComments];
    const seen = new Set<string>();
    for (const c of combined) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      if (!grouped[c.reportId]) grouped[c.reportId] = [];
      grouped[c.reportId].push(c);
    }
    return grouped;
  }, [localComments, firestoreComments]);

  const upvotedReportIds = useMemo(() => {
    const merged = new Set<string>(localUpvotes);
    firestoreUpvotes.forEach((id) => merged.add(id));
    return merged;
  }, [localUpvotes, firestoreUpvotes]);

  const createReport = async (input: CreateReportInput): Promise<CivicReport> => {
    if (!user) throw new Error('Please sign in to submit a civic report.');
    const reportId = `JS-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;
    const nowIso = new Date().toISOString();
    const reporterName = (
      profile?.displayName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Pune Citizen'
    ).slice(0, 100);

    const payload = {
      id: reportId,
      reporterId: user.uid,
      reporterName,
      issueType: input.issueType,
      severity: input.severity,
      shortDescription: input.shortDescription.trim().slice(0, 600),
      department: input.department,
      address: input.address.trim().slice(0, 300),
      ward: input.ward.trim().slice(0, 100),
      lat: input.lat,
      lng: input.lng,
      photoUrl: input.photoUrl,
      complaintLetter: input.complaintLetter.trim().slice(0, 5000),
      language: input.language,
      status: 'Reported' as const,
      upvotesCount: 0,
      commentsCount: 0,
      timeline: [{ status: 'Reported' as const, timestamp: nowIso, note: 'Submitted via JanSetu' }],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'reports', reportId), payload);
      batch.update(doc(db, 'users', user.uid), {
        reportsCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
    }

    return {
      ...payload,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  };

  const toggleUpvote = async (reportId: string): Promise<boolean> => {
    if (!user) throw new Error('Please sign in to support an issue.');
    const target = reports.find((r) => r.id === reportId);
    if (!target) throw new Error('Report not found.');

    const currentlyUpvoted = upvotedReportIds.has(reportId);
    const delta = currentlyUpvoted ? -1 : 1;

    if (firestoreReportIds.has(reportId)) {
      const upvoteId = `${user.uid}_${reportId}`;
      const batch = writeBatch(db);
      const upvoteRef = doc(db, 'upvotes', upvoteId);
      const reportRef = doc(db, 'reports', reportId);

      if (currentlyUpvoted) {
        batch.delete(upvoteRef);
      } else {
        batch.set(upvoteRef, {
          userId: user.uid,
          reportId,
          createdAt: serverTimestamp(),
        });
      }

      batch.update(reportRef, {
        upvotesCount: Math.max(0, target.upvotesCount + delta),
        updatedAt: serverTimestamp(),
      });

      batch.update(doc(db, 'users', user.uid), {
        supportedCount: Math.max(0, (profile?.supportedCount ?? 0) + delta),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `upvotes/${upvoteId}`);
      }
      return !currentlyUpvoted;
    }

    // Local state toggle for un-synced demo seed reports
    setLocalUpvotes((prev) => {
      const next = new Set(prev);
      if (currentlyUpvoted) next.delete(reportId);
      else next.add(reportId);
      return next;
    });
    setSeedOverlayReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, upvotesCount: Math.max(0, r.upvotesCount + delta) }
          : r
      )
    );
    return !currentlyUpvoted;
  };

  const addComment = async (reportId: string, text: string): Promise<void> => {
    if (!user) throw new Error('Please sign in to post a comment.');
    const trimmed = text.trim().slice(0, 1000);
    if (!trimmed) return;

    const target = reports.find((r) => r.id === reportId);
    if (!target) throw new Error('Report not found.');

    const authorName = (
      profile?.displayName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'Pune Citizen'
    ).slice(0, 100);
    const commentId = `c_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`;

    if (firestoreReportIds.has(reportId)) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'comments', commentId), {
        reportId,
        userId: user.uid,
        authorName,
        text: trimmed,
        isOfficial: isAdmin,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'reports', reportId), {
        commentsCount: target.commentsCount + 1,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `comments/${commentId}`);
      }
      return;
    }

    const localComment: ReportComment = {
      id: commentId,
      reportId,
      userId: user.uid,
      authorName,
      text: trimmed,
      isOfficial: isAdmin,
      createdAt: new Date().toISOString(),
    };
    setLocalComments((prev) => [...prev, localComment]);
    setSeedOverlayReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, commentsCount: r.commentsCount + 1 } : r
      )
    );
  };

  const updateReportStatus = async (
    reportId: string,
    status: ReportStatus,
    note?: string,
    afterPhotoUrl?: string
  ): Promise<void> => {
    if (!isAdmin) throw new Error('Only municipal administrators can update status.');
    const target = reports.find((r) => r.id === reportId);
    if (!target) throw new Error('Report not found.');

    const nowIso = new Date().toISOString();
    const updatedTimeline = [
      ...target.timeline.filter((entry) => entry.status !== status),
      { status, timestamp: nowIso, ...(note ? { note } : {}) },
    ];

    if (firestoreReportIds.has(reportId)) {
      const updatePayload: Record<string, unknown> = {
        status,
        timeline: updatedTimeline,
        updatedAt: serverTimestamp(),
      };
      if (afterPhotoUrl) {
        updatePayload.afterPhotoUrl = afterPhotoUrl;
      }
      try {
        await updateDoc(doc(db, 'reports', reportId), updatePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
      }
      return;
    }

    // If admin updates a seed report not yet in Firestore, materialize it in Firestore too!
    const createdTimestamp = Timestamp.fromDate(new Date(target.createdAt));
    const docPayload: Record<string, unknown> = {
      id: target.id,
      reporterId: target.reporterId,
      reporterName: target.reporterName,
      issueType: target.issueType,
      severity: target.severity,
      shortDescription: target.shortDescription,
      department: target.department,
      address: target.address,
      ward: target.ward,
      lat: target.lat,
      lng: target.lng,
      photoUrl: target.photoUrl,
      complaintLetter: target.complaintLetter,
      language: target.language,
      status,
      upvotesCount: target.upvotesCount,
      commentsCount: target.commentsCount,
      timeline: updatedTimeline,
      createdAt: createdTimestamp,
      updatedAt: serverTimestamp(),
    };
    if (afterPhotoUrl || target.afterPhotoUrl) {
      docPayload.afterPhotoUrl = afterPhotoUrl || target.afterPhotoUrl;
    }

    try {
      await setDoc(doc(db, 'reports', reportId), docPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
    }
  };

  const seedDemoReportsToFirestore = async (): Promise<number> => {
    if (!isAdmin) throw new Error('Admin privileges required to seed Firestore.');
    const missing = PUNE_SEED_REPORTS.filter((r) => !firestoreReportIds.has(r.id));
    if (missing.length === 0) return 0;

    const batch = writeBatch(db);
    for (const r of missing) {
      const docPayload: Record<string, unknown> = {
        id: r.id,
        reporterId: r.reporterId,
        reporterName: r.reporterName,
        issueType: r.issueType,
        severity: r.severity,
        shortDescription: r.shortDescription,
        department: r.department,
        address: r.address,
        ward: r.ward,
        lat: r.lat,
        lng: r.lng,
        photoUrl: r.photoUrl,
        complaintLetter: r.complaintLetter,
        language: r.language,
        status: r.status,
        upvotesCount: r.upvotesCount,
        commentsCount: r.commentsCount,
        timeline: r.timeline,
        createdAt: Timestamp.fromDate(new Date(r.createdAt)),
        updatedAt: serverTimestamp(),
      };
      if (r.afterPhotoUrl) {
        docPayload.afterPhotoUrl = r.afterPhotoUrl;
      }
      batch.set(doc(db, 'reports', r.id), docPayload);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'reports/seed');
    }
    return missing.length;
  };

  return (
    <ReportsContext.Provider
      value={{
        reports,
        commentsByReport,
        upvotedReportIds,
        loading,
        firestoreReportIds,
        createReport,
        toggleUpvote,
        addComment,
        updateReportStatus,
        seedDemoReportsToFirestore,
      }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used inside ReportsProvider');
  return ctx;
}
