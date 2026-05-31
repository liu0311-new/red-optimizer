'use client';

import { useState, useRef, useCallback, type ReactNode } from 'react';
import { useAnalyzer } from '@/lib/use-analyzer';
import { MissingFieldCard } from '@/components/missing-field-card';
import type { AnalysisResult } from '@/lib/types';

const TYPE_LABELS: Record<string, string> = {
  recommendation: '求推荐',
  diagnosis: '求诊断',
  tutorial: '求教程',
  comparison: '求对比',
  experience: '求经验',
  clarification: '求答疑',
  review: '求评价',
  other: '其他',
};

/* ---- helper icons (inline SVGs) ---- */

function ChevronRight() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c8c8c8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6"/>
    </svg>
  );
}

function PublishIcon() {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" fill="none">
      <rect x="2" y="2" width="50" height="50" rx="12" stroke="#ccc" strokeWidth="2" strokeDasharray="4 3"/>
      <path d="M27 18v18M18 27h18" stroke="#ccc" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11z"/>
      <circle cx="12" cy="10" r="2.5"/>
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="10" width="14" height="10" rx="2.5"/>
      <path d="M8.5 10V7.7a3.5 3.5 0 0 1 7 0V10"/>
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="6" height="6" rx="1.6"/>
      <rect x="14" y="4" width="6" height="6" rx="1.6"/>
      <rect x="4" y="14" width="6" height="6" rx="1.6"/>
      <rect x="14" y="14" width="6" height="6" rx="1.6"/>
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.1 3.5h3.8l.6 2.1c.5.2 1 .5 1.5.8l2-.9 1.9 3.3-1.7 1.4c.1.6.1 1.2 0 1.7l1.7 1.4-1.9 3.3-2-.9c-.5.3-1 .6-1.5.8l-.6 2.1h-3.8l-.6-2.1c-.5-.2-1-.5-1.5-.8l-2 .9-1.9-3.3 1.7-1.4a7 7 0 0 1 0-1.7L4.1 8.8 6 5.5l2 .9c.5-.3 1-.6 1.5-.8l.6-2.1z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function SettingRow({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <div className="flex h-[56px] items-center justify-between bg-white">
      <div className="flex items-center gap-3">
        <span className="flex w-6 items-center justify-center">{icon}</span>
        <span className="text-[17px] font-normal text-[#2f2f35]">{label}</span>
      </div>
      <ChevronRight />
    </div>
  );
}

function PollIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 20V9" />
      <path d="M12 20V4" />
      <path d="M19 20v-7" />
      <path d="M4 20h16" />
    </svg>
  );
}

function SmartAnalyzeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="smart-analyze-gradient" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a855f7" />
          <stop offset="0.52" stopColor="#6366f1" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <path d="M6 17.6c3.8 1.1 7.1.3 10-2.5" stroke="url(#smart-analyze-gradient)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8.2 15.8 15.8 8.2l2 2-7.6 7.6H7.8v-2Z" fill="url(#smart-analyze-gradient)" />
      <path d="M6.5 5.5 7.4 3l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5L4 6.4l2.5-.9Z" fill="#60a5fa" />
      <path d="M18.2 4.6 18.8 3l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z" fill="#a78bfa" />
    </svg>
  );
}

function ToolbarPill({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      aria-disabled="true"
      tabIndex={-1}
      className="pointer-events-none inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-full bg-[#f6f6f7] px-3 text-[14px] font-medium text-[#3f3f46]"
    >
      {children}
    </button>
  );
}

/* ================================================================ */

export default function HomePage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const { status, result, error, analyze, reset } = useAnalyzer();

  const [sheetState, setSheetState] = useState<'hidden' | 'loading' | 'visible' | 'collapsed'>('hidden');
  const analyzedAtLength = useRef(0);

  const contentLength = title.length + body.length;
  const canAnalyze = contentLength >= 10 && status === 'idle';

  const triggerAnalysis = useCallback(() => {
    const content = [title, body].filter(Boolean).join('\n\n');
    if (content.trim().length < 10) return;
    analyzedAtLength.current = contentLength;
    setSheetState('loading');
    analyze(content);
  }, [title, body, contentLength, analyze]);

  // Watch for status changes to transition sheet state
  const prevStatus = useRef(status);
  if (prevStatus.current !== status) {
    prevStatus.current = status;
    if (status === 'success' || status === 'not_help') {
      if (sheetState === 'loading') setSheetState('visible');
    } else if (status === 'error') {
      if (sheetState === 'loading') setSheetState('visible');
    }
  }

  const dismissSheet = () => {
    if (status === 'success' && result && result.missing_fields.length > 0) {
      setSheetState('collapsed');
    } else {
      setSheetState('hidden');
      reset();
    }
  };

  const reopenSheet = () => setSheetState('visible');

  const handleRetry = () => {
    setSheetState('loading');
    const content = [title, body].filter(Boolean).join('\n\n');
    analyze(content);
  };

  const handleContentChange = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    if (sheetState === 'collapsed') {
      setSheetState('hidden');
      reset();
    }
  };

  const showSheet = sheetState === 'loading' || sheetState === 'visible';
  const criticalCount = result?.missing_fields.filter((f) => f.importance === 'critical').length ?? 0;

  /* ================================================================ */

  return (
    <main className="min-h-screen bg-[#f5f5f5] flex flex-col items-center">
      <div className="w-full max-w-[390px] min-h-screen bg-white shadow-sm relative">

        {/* ======== Top Navigation ======== */}
        <div className="sticky top-0 z-10 bg-white">
          <div className="flex items-center justify-between px-4 h-11">
            <span className="text-[15px] text-gray-900">取消</span>
            <span className="text-[17px] font-semibold text-gray-900">发布笔记</span>
            <span className="w-8" />
          </div>
        </div>

        {/* ======== Image Area (visual only) ======== */}
        <div className="px-4 pt-3 pb-1">
          <PublishIcon />
        </div>

        {/* ======== Title Input ======== */}
        <div className="px-4">
          <input
            type="text"
            value={title}
            onChange={(e) => handleContentChange(setTitle)(e.target.value)}
            placeholder="填写标题会有更多赞哦～"
            className="w-full py-3 text-[20px] leading-[30px] outline-none placeholder:text-[#bebec4] text-gray-900"
            maxLength={100}
          />
        </div>

        {/* ======== Body Input ======== */}
        <div className="px-4 pb-3">
          <textarea
            ref={bodyRef}
            value={body}
            onChange={(e) => handleContentChange(setBody)(e.target.value)}
            placeholder="输入正文"
            rows={10}
            className="w-full text-[18px] leading-[30px] outline-none placeholder:text-[#bebec4] text-gray-900 resize-none"
            maxLength={2000}
          />
        </div>

        {/* ======== Toolbar ======== */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-t border-gray-100">
          <ToolbarPill>
            <span className="text-[16px] font-semibold leading-none">#</span>
            <span>话题</span>
          </ToolbarPill>
          <ToolbarPill>
            <span className="text-[16px] font-semibold leading-none">@</span>
            <span>用户</span>
          </ToolbarPill>
          <ToolbarPill>
            <PollIcon />
            <span>投票</span>
          </ToolbarPill>
          {/* Analyze trigger */}
          <button
            onClick={triggerAnalysis}
            disabled={!canAnalyze}
            className={`ml-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#f7f7f8] px-3 text-[14px] font-semibold text-[#2f2f35] shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-all ${
              canAnalyze ? 'active:scale-[0.98]' : 'cursor-default'
            }`}
          >
            <SmartAnalyzeIcon />
            <span>分析</span>
          </button>
        </div>

        {/* ======== Settings ======== */}
        <div className="mx-4 mt-4 h-px bg-[#f2f2f2]" />
        <section className="bg-white px-4">
          <SettingRow icon={<LocationIcon />} label="标记地点" />
          <div className="h-px bg-[#f4f4f4]" />
          <SettingRow icon={<LockIcon />} label="公开可见" />
          <div className="h-px bg-[#f4f4f4]" />
          <SettingRow icon={<GridIcon />} label="添加组件" />
          <div className="h-px bg-[#f4f4f4]" />
          <SettingRow icon={<GearIcon />} label="高级选项" />
          <div className="h-px bg-[#f4f4f4]" />
        </section>

        {/* ======== Bottom Buttons ======== */}
        <div className="px-4 py-5 flex items-center gap-3">
          <div className="flex-1 py-3 rounded-full border border-gray-300 text-gray-600 text-center text-[15px] font-medium">
            存草稿
          </div>
          <div className="flex-[2] py-3 rounded-full bg-red-500 text-white text-center text-[16px] font-semibold">
            发布笔记
          </div>
        </div>

        {/* ======== Collapsed reminder bar ======== */}
        {sheetState === 'collapsed' && result && (
          <button
            onClick={reopenSheet}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-white border-t border-gray-200 px-4 py-3 z-20 active:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-gray-600">
                  还缺 <span className="text-red-500 font-medium">{criticalCount}</span> 个关键信息
                </span>
                {result.missing_fields.filter((f) => f.importance === 'recommended').length > 0 && (
                  <span className="text-[12px] text-gray-400">
                    +{result.missing_fields.filter((f) => f.importance === 'recommended').length} 个建议
                  </span>
                )}
              </div>
              <span className="text-[12px] text-red-400">查看</span>
            </div>
          </button>
        )}

        <div className={`${sheetState === 'collapsed' ? 'h-16' : 'h-8'}`} />

        {/* ================================================================ */}
        {/* Bottom Sheet */}
        {/* ================================================================ */}

        {/* Backdrop */}
        <div
          className={`fixed inset-0 bg-black/30 z-30 transition-opacity duration-300 ${
            showSheet ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onClick={dismissSheet}
        />

        {/* Sheet Panel */}
        <div
          className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-white rounded-t-2xl z-40 transition-transform duration-300 ease-out ${
            showSheet ? 'translate-y-0' : 'translate-y-full'
          }`}
          style={{ maxHeight: '70vh' }}
        >
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-9 h-1 rounded-full bg-gray-300" />
          </div>

          <div className="flex items-center justify-between px-4 py-2">
            <span className="text-[15px] font-semibold text-gray-900">分析结果</span>
            <button onClick={dismissSheet} className="text-[13px] text-gray-400 active:text-gray-600">
              已了解
            </button>
          </div>

          <div className="px-4 pb-8 overflow-y-auto" style={{ maxHeight: 'calc(70vh - 80px)' }}>
            {sheetState === 'loading' && (
              <div className="flex flex-col items-center justify-center py-10 space-y-3">
                <div className="w-5 h-5 border-2 border-red-200 border-t-red-400 rounded-full animate-spin" />
                <p className="text-[13px] text-gray-400">正在分析你的内容...</p>
              </div>
            )}

            {sheetState === 'visible' && status === 'error' && (
              <div className="flex flex-col items-center justify-center py-8 space-y-3">
                <p className="text-[13px] text-gray-400 text-center">{error}</p>
                <button
                  onClick={handleRetry}
                  className="px-5 py-2 rounded-full text-red-500 text-[13px] font-medium border border-red-200 active:bg-red-50 transition-colors"
                >
                  重试
                </button>
              </div>
            )}

            {sheetState === 'visible' && status === 'not_help' && result && (
              <div className="flex flex-col items-center justify-center py-8 space-y-2">
                <p className="text-[14px] text-gray-500">{result.analysis_summary}</p>
              </div>
            )}

            {sheetState === 'visible' && status === 'success' && result && (
              <SheetResult result={result} onEdit={dismissSheet} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* ================================================================ */

function SheetResult({
  result,
  onEdit,
}: {
  result: AnalysisResult;
  onEdit: () => void;
}) {
  const hasMissing = result.missing_fields.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2">
        <span className="text-[13px] px-2 py-0.5 rounded-full bg-red-50 text-red-500 font-medium shrink-0">
          {TYPE_LABELS[result.post_type] || result.post_type}
        </span>
        <p className="text-[13px] text-gray-500 leading-relaxed">{result.analysis_summary}</p>
      </div>

      {hasMissing && (
        <div className="space-y-2">
          {result.missing_fields.map((field, i) => (
            <MissingFieldCard key={i} field={field} />
          ))}
        </div>
      )}

      {!hasMissing && (
        <p className="text-[13px] text-gray-400 text-center py-6">
          信息挺完整的，获得精准回复的概率很高
        </p>
      )}

      <button
        onClick={onEdit}
        className="w-full py-2.5 rounded-full bg-red-500 text-white text-[14px] font-medium active:bg-red-600 transition-colors"
      >
        已了解，我去补充
      </button>
    </div>
  );
}
