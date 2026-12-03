import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { LiveMapCanvas } from '../components/LiveMapCanvas';
import { ResilientImage } from '../components/ResilientImage';
import { StatusIndicator } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportsContext';
import {
  daysSinceReported,
  isEligibleForEscalation,
} from '../utils/civicLogic';

interface Props {
  reportId: string;
  onNavigate: (path: string) => void;
}

export function ReportDetailPage({ reportId, onNavigate }: Props) {
  const { language, t } = useApp();
  const { user, profile } = useAuth();
  const {
    reports,
    commentsByReport,
    upvotedReportIds,
    toggleUpvote,
    addComment,
  } = useReports();

  const report = reports.find((r) => r.id === reportId);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [escalating, setEscalating] = useState(false);
  const [escalationLetter, setEscalationLetter] = useState('');
  const [escalationError, setEscalationError] = useState<string | null>(null);

  if (!report) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center pb-24">
        <h1 className="text-xl font-heading font-bold text-[#0B1F3A] dark:text-white">
          Report not found
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          The civic report ID ({reportId}) could not be located.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/map')}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToMap}</span>
        </button>
      </div>
    );
  }

  const comments = commentsByReport[report.id] ?? [];
  const hasUpvoted = upvotedReportIds.has(report.id);
  const eligibleForEscalation = isEligibleForEscalation(report);
  const daysPending = daysSinceReported(report);

  const handleSupport = async () => {
    setActionError(null);
    if (!user) {
      onNavigate('/auth');
      return;
    }
    setUpvoting(true);
    try {
      await toggleUpvote(report.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update vote.');
    } finally {
      setUpvoting(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate('/auth');
      return;
    }
    if (!commentText.trim()) return;
    setActionError(null);
    setPostingComment(true);
    try {
      await addComment(report.id, commentText);
      setCommentText('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to post comment.');
    } finally {
      setPostingComment(false);
    }
  };

  const handleEscalate = async () => {
    setEscalating(true);
    setEscalationError(null);
    try {
      const res = await fetch('/api/gemini/escalate-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: report.id,
          issueType: report.issueType,
          address: report.address,
          ward: report.ward,
          department: report.department,
          daysPending,
          userName: profile?.displayName || user?.displayName || 'Pune Citizen',
          language,
        }),
      });
      const data = (await res.json()) as { letter?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to generate escalation letter.');
      setEscalationLetter(data.letter || '');
    } catch (err) {
      setEscalationError(
        err instanceof Error ? err.message : 'Could not draft escalation letter.'
      );
    } finally {
      setEscalating(false);
    }
  };

  const escalateMailHref = `mailto:commissioner@punecorporation.org?subject=${encodeURIComponent(
    `ESCALATION (${daysPending} Days Pending): ${report.issueType} - ${report.id}`
  )}&body=${encodeURIComponent(escalationLetter)}`;

  const escalateWhatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Escalation Notice for JanSetu Report ${report.id} (${report.ward}):\n\n${escalationLetter}`
  )}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('/map')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToMap}</span>
        </button>
        <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
          {report.id}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Visual Verification, Details, Complaint Letter, Escalation */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs space-y-5"
          >
            {report.status === 'Fixed' && report.afterPhotoUrl ? (
              <div className="space-y-3">
                <h2 className="text-sm font-heading font-semibold text-[#138808] dark:text-emerald-400">
                  {t.detail.beforeAfterTitle}
                </h2>
                <BeforeAfterSlider
                  beforeUrl={report.photoUrl}
                  afterUrl={report.afterPhotoUrl}
                  altText={report.shortDescription}
                />
              </div>
            ) : (
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <ResilientImage
                  src={report.photoUrl}
                  alt={report.shortDescription}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusIndicator status={report.status} />
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {new Date(report.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <h1 className="text-2xl font-heading font-bold text-[#0B1F3A] dark:text-white">
                {t.issues[report.issueType]}
              </h1>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  {t.detail.wardLabel}: <strong className="text-[#0B1F3A] dark:text-slate-200">{report.ward}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.detail.departmentLabel}:{' '}
                  <strong className="text-[#0B1F3A] dark:text-slate-200">
                    {t.departments[report.department]}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.wizard.severity}:{' '}
                  <strong className="text-[#0B1F3A] dark:text-slate-200">
                    {t.severities[report.severity]}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.detail.reportedBy} {report.reporterName}
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                {report.shortDescription}
              </p>
            </div>
          </motion.div>

          {/* 7-Day Escalation Box */}
          {eligibleForEscalation && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-heading font-semibold text-amber-950 dark:text-amber-200">
                    {t.detail.escalateTitle} ({daysPending} {t.dashboard.daysUnit})
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-900/80 dark:text-amber-300/90 mt-1">
                    {t.detail.escalateDesc}
                  </p>
                </div>
              </div>

              {!escalationLetter && (
                <button
                  type="button"
                  disabled={escalating}
                  onClick={() => void handleEscalate()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {escalating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#FF9933]" />
                  )}
                  <span>{t.detail.escalateBtn}</span>
                </button>
              )}

              {escalationError && (
                <p className="text-xs text-red-700 dark:text-red-300">{escalationError}</p>
              )}

              {escalationLetter && (
                <div className="space-y-3 pt-2">
                  <label
                    htmlFor="escalation-draft"
                    className="block text-xs font-semibold text-amber-950 dark:text-amber-200"
                  >
                    {t.detail.escalateDraftTitle}
                  </label>
                  <textarea
                    id="escalation-draft"
                    rows={7}
                    value={escalationLetter}
                    onChange={(e) => setEscalationLetter(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-[#0B1F3A] dark:text-slate-100 leading-relaxed"
                  />
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={escalateMailHref}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{t.wizard.sendEmail}</span>
                    </a>
                    <a
                      href={escalateWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#138808] text-white text-xs font-semibold"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t.wizard.shareWhatsapp}</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submitted Complaint Letter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white">
              {t.wizard.letterTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              {report.complaintLetter}
            </p>
          </div>
        </div>

        {/* Right Column: Location Map, Upvote, Timeline, Comments */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="h-56 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <LiveMapCanvas
                reports={[report]}
                selectedReportId={report.id}
                center={{ lat: report.lat, lng: report.lng }}
                zoom={15}
                heightClass="h-full"
              />
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#0B1F3A] dark:text-slate-200">
              {report.address}
            </p>

            {actionError && (
              <p className="text-xs text-red-600 dark:text-red-400">{actionError}</p>
            )}

            <button
              type="button"
              disabled={upvoting}
              onClick={() => void handleSupport()}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                hasUpvoted
                  ? 'bg-[#138808] text-white'
                  : 'bg-[#FF9933] text-[#0B1F3A] hover:bg-[#f28a22]'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>
                {hasUpvoted ? t.map.supported : t.map.supportIssue} ·{' '}
                <span className="tabular-nums">{report.upvotesCount}</span>
              </span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white">
              {t.detail.timelineTitle}
            </h2>
            <StatusTimeline status={report.status} timeline={report.timeline} />
          </div>

          {/* Comments */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-heading font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#FF9933]" />
                <span>{t.detail.commentsTitle}</span>
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {comments.length}
              </span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  No updates posted yet.
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className={`p-3 rounded-xl border text-xs sm:text-sm ${
                      c.isOfficial
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-100 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-[#0B1F3A] dark:text-white">
                        {c.authorName}
                        {c.isOfficial && (
                          <span className="ml-2 text-[11px] font-semibold text-[#138808] dark:text-emerald-400">
                            · PMC Official
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {new Date(c.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={(e) => void handleCommentSubmit(e)} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t.detail.commentPlaceholder}
                aria-label={t.detail.commentPlaceholder}
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
              />
              <button
                type="submit"
                disabled={postingComment || !commentText.trim()}
                aria-label={t.detail.postComment}
                className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-xs sm:text-sm font-semibold disabled:opacity-50 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {postingComment ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{t.detail.postComment}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
