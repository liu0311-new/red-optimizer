import { NextResponse } from 'next/server';
import { analyzePost } from '@/lib/llm';
import type { ApiResponse } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { content } = await request.json();

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: '请提供帖子内容' } satisfies ApiResponse,
        { status: 400 },
      );
    }

    const trimmed = content.trim();
    if (trimmed.length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: '内容太短了，至少输入10个字吧',
        } satisfies ApiResponse,
        { status: 400 },
      );
    }

    if (trimmed.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          error: '内容太长了，目前支持最多2000字的帖子',
        } satisfies ApiResponse,
        { status: 400 },
      );
    }

    const result = await analyzePost(trimmed);

    return NextResponse.json(
      { success: true, data: result } satisfies ApiResponse,
      { status: 200 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : '分析失败，请稍后重试';
    console.error('Analysis error:', message);

    return NextResponse.json(
      { success: false, error: '分析失败，请稍后重试' } satisfies ApiResponse,
      { status: 500 },
    );
  }
}
