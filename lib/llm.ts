import { analysisResultSchema, type AnalysisResult } from './types';

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

export async function analyzePost(content: string): Promise<AnalysisResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY not configured');
  }

  const { SYSTEM_PROMPT } = await import('./prompt');

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const retryHint =
        attempt > 0
          ? '\n\n注意：上一次的输出格式不符合要求。请严格按照指定的 JSON schema 输出，确保字段完整。'
          : '';

      const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `请分析以下帖子草稿：\n\n${content}${retryHint}` },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`DeepSeek API error ${response.status}: ${errorBody}`);
      }

      const data = await response.json();
      const raw = data.choices?.[0]?.message?.content;

      if (!raw) {
        throw new Error('Empty response from DeepSeek API');
      }

      const parsed = JSON.parse(stripMarkdownJson(raw));
      const validated = analysisResultSchema.parse(parsed);
      return validated;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Only retry if it's a validation/parse error, not an API error
      if (lastError.message.includes('DeepSeek API error')) {
        throw lastError;
      }
      // Continue to retry on validation/parse errors
    }
  }

  throw lastError ?? new Error('Analysis failed after retries');
}

function stripMarkdownJson(raw: string): string {
  // Remove ```json ... ``` wrappers if present
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }
  return cleaned;
}
