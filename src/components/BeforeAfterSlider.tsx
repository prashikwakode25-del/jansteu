import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  beforeUrl: string;
  afterUrl: string;
  altText: string;
}

export function BeforeAfterSlider({ beforeUrl, afterUrl, altText }: Props) {
  const { t } = useApp();
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 select-none border border-slate-200 dark:border-slate-700">
        {/* After image (full base layer) */}
        <img
          src={afterUrl}
          alt={`${altText} - ${t.detail.afterLabel}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before image (clipped left layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt={`${altText} - ${t.detail.beforeLabel}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Labels */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-xs font-medium backdrop-blur-sm">
          {t.detail.beforeLabel}
        </div>
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#138808]/90 text-white text-xs font-medium backdrop-blur-sm">
          {t.detail.afterLabel}
        </div>

        {/* Divider line & handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-[#0B1F3A] shadow-lg flex items-center justify-center border border-slate-200">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Accessible range input overlay */}
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={t.detail.beforeAfterTitle}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
