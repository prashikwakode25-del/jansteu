import { AlertCircle, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReportStatus } from '../types';

export const STATUS_COLORS: Record<
  ReportStatus,
  { hex: string; bg: string; text: string; border: string }
> = {
  Reported: {
    hex: '#DC2626',
    bg: 'bg-red-50 dark:bg-red-950/40',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800/60',
  },
  Acknowledged: {
    hex: '#D97706',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-800 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800/60',
  },
  'In Progress': {
    hex: '#2563EB',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800/60',
  },
  Fixed: {
    hex: '#138808',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-[#138808] dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800/60',
  },
};

export function StatusIcon({ status, className = 'w-3.5 h-3.5' }: { status: ReportStatus; className?: string }) {
  if (status === 'Fixed') return <CheckCircle2 className={className} />;
  if (status === 'In Progress') return <Wrench className={className} />;
  if (status === 'Acknowledged') return <Clock className={className} />;
  return <AlertCircle className={className} />;
}

export function StatusIndicator({ status }: { status: ReportStatus }) {
  const { t } = useApp();
  const style = STATUS_COLORS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${style.bg} ${style.text} ${style.border}`}
    >
      <StatusIcon status={status} className="w-3.5 h-3.5" />
      <span>{t.statuses[status]}</span>
    </span>
  );
}
