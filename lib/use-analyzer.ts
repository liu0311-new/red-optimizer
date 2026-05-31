'use client';

import { useState, useCallback } from 'react';
import type { AnalysisResult } from '@/lib/types';

type Status = 'idle' | 'loading' | 'success' | 'error' | 'not_help';

export function useAnalyzer() {
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>('');

  const analyze = useCallback(async (content: string) => {
    setStatus('loading');
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      const json = await res.json();

      if (!json.success) {
        setError(json.error || '分析失败');
        setStatus('error');
        return;
      }

      setResult(json.data);
      if (json.data.post_type === 'other') {
        setStatus('not_help');
      } else {
        setStatus('success');
      }
    } catch {
      setError('网络连接失败，请检查网络后重试');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
    setError('');
  }, []);

  return { status, result, error, analyze, reset };
}
