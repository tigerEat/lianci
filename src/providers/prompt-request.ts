import { AppError } from '../utils/errors';
import { isPromptVariantReady, type PromptMode } from '../prompts/optimizer';
import type { OptimizeInput } from './types';

/** Validates that the selected prompt mode has a system prompt before calling a provider. */
export function resolvePromptMode(input: OptimizeInput): PromptMode {
  const mode = input.mode ?? 'expression';
  if (!isPromptVariantReady(mode)) {
    throw new AppError('request', `Prompt mode "${mode}" is not configured.`);
  }
  return mode;
}
