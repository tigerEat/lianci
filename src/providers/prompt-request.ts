import { AppError } from '../utils/errors';
import { isPromptVariantReady, type PromptMode } from '../prompts/optimizer';
import type { OptimizeInput, StreamDelta } from './types';

/** Fields every provider core needs after the prompt layer has assembled the turn. */
export interface ProviderRequest {
  apiKey: string;
  systemPrompt: string;
  /** Full user-turn content, assembled by the prompt layer (notes + data block). */
  userContent: string;
  signal: AbortSignal;
  onDelta?: (delta: StreamDelta) => void;
}

/** Fields shared by provider cores that accept a chosen model and thinking flag. */
export interface ModelRequest extends ProviderRequest {
  model: string;
  thinking: boolean;
}

/** Trimmed response returned by every provider core. */
export interface ProviderResult {
  text: string;
  reasoning?: string;
  truncated: boolean;
}

/** Validates that the selected prompt mode has a system prompt before calling a provider. */
export function resolvePromptMode(input: OptimizeInput): PromptMode {
  const mode = input.mode ?? 'expression';
  if (!isPromptVariantReady(mode)) {
    throw new AppError('request', `Prompt mode "${mode}" is not configured.`);
  }
  return mode;
}
