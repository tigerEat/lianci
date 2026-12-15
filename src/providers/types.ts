import type { ReminderLocale } from '../prompts/latest-reminder';
import type { PromptMode } from '../prompts/optimizer';

export type ProviderId = 'deepseek-flash' | 'mock';

/** Incremental chunk pushed to the UI while an optimization streams in. */
export interface StreamDelta {
  /** New slice of the optimized prompt. */
  text?: string;
  /** New slice of the reasoning trace. */
  reasoning?: string;
}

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
  /** Receives every chunk as it arrives; providers without streaming may ignore it. */
  onDelta?: (delta: StreamDelta) => void;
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
