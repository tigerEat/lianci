import type { ReminderLocale } from '../prompts/latest-reminder';
import type { PromptMode } from '../prompts/optimizer';

export type ProviderId = 'deepseek-flash' | 'mock';

export interface OptimizeInput {
  prompt: string;
  apiKey?: string;
  thinking: boolean;
  /** Which system prompt variant to run; defaults to expression. */
  mode?: PromptMode;
  /** Interface language, sent as the `language` field of latest_reminder. */
  locale: ReminderLocale;
  /** Optional location, sent as the `location` field of latest_reminder. */
  location?: string;
}

export interface OptimizeResult {
  text: string;
  reasoning?: string;
  truncated?: boolean;
}

export interface ModelProvider {
  readonly id: ProviderId;
  readonly labelKey: string;
  readonly requiresApiKey: boolean;
  optimize(input: OptimizeInput, signal: AbortSignal): Promise<OptimizeResult>;
}
