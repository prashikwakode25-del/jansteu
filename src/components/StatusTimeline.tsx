import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReportStatus, TimelineEntry } from '../types';
import { REPORT_STATUSES } from '../utils/civicLogic';
import { STATUS_COLORS } from './StatusBadge';

interface Props {
  status: ReportStatus;
  timeline: TimelineEntry[];
}

export function StatusTimeline({ status, timeline }: Props) {
  const { t } = useApp();
  const currentIdx = REPORT_STATUSES.indexOf(status);

  return (
    <ol className="space-y-3" aria-label={t.detail.timelineTitle}>
      {REPORT_STATUSES.map((step, idx) => {
        const entry = timeline.find((item) => item.status === step);
        const reached = idx <= currentIdx;
        const activeColor = STATUS_COLORS[step].hex;

        return (
          <li key={step} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                  reached
                    ? 'text-white border-transparent'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
                style={reached ? { backgroundColor: activeColor } : undefined}
              >
                {reached ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              {idx < REPORT_STATUSES.length - 1 && (
                <div
                  className={`w-0.5 h-6 mt-1 ${
                    idx < currentIdx
                      ? 'bg-[#138808]/60'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              )}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-medium ${
                    reached
                      ? 'text-[#0B1F3A] dark:text-slate-100'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {t.statuses[step]}
                </span>
                {entry?.timestamp && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {new Date(entry.timestamp).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                )}
              </div>
              {entry?.note && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {entry.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
