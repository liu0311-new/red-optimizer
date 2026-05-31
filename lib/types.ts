import { z } from 'zod';

export const postTypeEnum = z.enum([
  'recommendation',
  'diagnosis',
  'tutorial',
  'comparison',
  'experience',
  'clarification',
  'review',
  'other',
]);

export const fieldCategoryEnum = z.enum([
  'location',
  'budget',
  'preference',
  'timeline',
  'skill_level',
  'constraint',
  'background',
  'use_case',
  'tried_solutions',
]);

export const importanceEnum = z.enum(['critical', 'recommended']);

export const missingFieldSchema = z.object({
  field_name: z.string(),
  field_category: fieldCategoryEnum,
  importance: importanceEnum,
  reasoning: z.string(),
  example: z.string(),
});

export const analysisResultSchema = z.object({
  post_type: postTypeEnum,
  confidence: z.number().min(0).max(1),
  missing_fields: z.array(missingFieldSchema),
  suggested_tags: z.array(z.string()).optional().default([]),
  analysis_summary: z.string(),
});

export type PostType = z.infer<typeof postTypeEnum>;
export type FieldCategory = z.infer<typeof fieldCategoryEnum>;
export type Importance = z.infer<typeof importanceEnum>;
export type MissingField = z.infer<typeof missingFieldSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export type ApiRequest = {
  content: string;
};

export type ApiResponse =
  | { success: true; data: AnalysisResult }
  | { success: false; error: string };
