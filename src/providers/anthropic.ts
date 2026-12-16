import { AppError } from '../utils/errors';
import { PROMPT_VARIANTS, buildOptimizerUserContent } from '../prompts/optimizer';
import { requestAnthropic } from './anthropic-core';
import { resolvePromptMode } from './prompt-request';
import type { ModelProvider } from './types';

const DEFAULT_MODEL = 'claude-sonnet-4-5';

export const anthropicProvider: ModelProvider = {
  id: 'anthropic',
  labelKey: 'models.anthropic',
  requiresApiKey: true,
  defaultModel: DEFAULT_MODEL,
  supportsThinking: true,
  async optimize(input, signal) {
    const apiKey = input.apiKey?.trim();
    if (!apiKey) throw new AppError('auth');

    const model = input.model?.trim() || DEFAULT_MODEL;
    const mode = resolvePromptMode(input);
    const result = await requestAnthropic({
      apiKey,
      model,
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
