export type Language = 'en' | 'hi' | 'mr';

export type IssueType =
  | 'Pothole'
  | 'Garbage'
  | 'Broken Streetlight'
  | 'Water Leak'
  | 'Drainage'
  | 'Illegal Dumping';

export type Severity = 'low' | 'medium' | 'high';

export type Department =
  | 'Roads'
  | 'Sanitation'
  | 'Electricity'
  | 'Water Supply'
  | 'Drainage';

export type ReportStatus = 'Reported' | 'Acknowledged' | 'In Progress' | 'Fixed';

export interface TimelineEntry {
  status: ReportStatus;
  timestamp: string;
  note?: string;
}

export interface CivicReport {
  id: string;
  reporterId: string;
  reporterName: string;
  issueType: IssueType;
  severity: Severity;
  shortDescription: string;
  department: Department;
  address: string;
  ward: string;
  lat: number;
  lng: number;
  photoUrl: string;
  afterPhotoUrl?: string;
  complaintLetter: string;
  language: Language;
  status: ReportStatus;
  upvotesCount: number;
  commentsCount: number;
  timeline: TimelineEntry[];
  createdAt: string;
  updatedAt: string;
  isSeed?: boolean;
}

export interface ReportComment {
  id: string;
  reportId: string;
  userId: string;
  authorName: string;
  text: string;
  isOfficial: boolean;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  role: 'citizen' | 'admin';
  preferredLanguage: Language;
  reportsCount: number;
  supportedCount: number;
  createdAt: string;
  updatedAt: string;
}

export type BadgeId = 'first_report' | 'five_reports' | 'community_hero';

export interface BadgeInfo {
  id: BadgeId;
  earned: boolean;
  progress: number;
  target: number;
}

export interface AIAnalysisResult {
  issue_type: IssueType;
  severity: Severity;
  short_description: string;
  responsible_department: Department;
}
