'use client';

import type { MissingField } from '@/lib/types';

const importanceColors: Record<string, string> = {
  critical: 'border-l-red-400 bg-red-50/50',
  recommended: 'border-l-amber-400 bg-amber-50/50',
};

const importanceLabels: Record<string, string> = {
  critical: '建议补充',
  recommended: '可以补充',
};

export function MissingFieldCard({ field }: { field: MissingField }) {
  const color = importanceColors[field.importance];

  return (
    <div className={`rounded-lg border-l-[3px] ${color} p-3`}>
      <div className="flex items-baseline gap-2 mb-1.5">
        <span className="text-[14px] font-medium text-gray-900">{field.field_name}</span>
        <span className="text-[11px] text-gray-400">{importanceLabels[field.importance]}</span>
      </div>
      <p className="text-[13px] text-gray-500 leading-relaxed mb-1.5">{field.reasoning}</p>
      <p className="text-[13px] text-gray-400 italic">"{field.example}"</p>
    </div>
  );
}
