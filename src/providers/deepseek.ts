import { AppError } from '../utils/errors';
import {
  PROMPT_VARIANTS,
  buildOptimizerUserContent,
  isPromptVariantReady,
} from '../prompts/optimizer';
import { requestDeepSeek } from './deepseek-core';
import type { ModelProvider } from './types';

export const deepseekProvider: ModelProvider = {
  id: 'deepseek-flash',
  labelKey: 'models.deepseek',
  requiresApiKey: true,
  supportsThinking: true,
  async optimize(input, signal) {
    const apiKey = input.apiKey?.trim();
    if (!apiKey) throw new AppError('auth');

    const mode = input.mode ?? 'expression';
    if (!isPromptVariantReady(mode)) {
      throw new AppError('request', `Prompt mode "${mode}" is not configured.`);
    }

    const result = await requestDeepSeek({
      apiKey,
      systemPrompt: PROMPT_VARIANTS[mode].systemPrompt,
      userContent: buildOptimizerUserContent(input.prompt, mode),
      thinking: input.thinking,
      signal,
      onDelta: input.onDelta,
    });

    return {
      text: result.text,
      reasoning: result.reasoning,
      truncated: result.truncated,
    };
  },
};
