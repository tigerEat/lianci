import { AppError } from '../utils/errors';
import { PROMPT_VARIANTS, buildOptimizerUserContent } from '../prompts/optimizer';
import { requestQwen } from './qwen-core';
import { resolvePromptMode } from './prompt-request';
import type { ModelProvider } from './types';

const DEFAULT_MODEL = 'qwen-plus';

export const qwenProvider: ModelProvider = {
  id: 'qwen',
  labelKey: 'models.qwen',
  requiresApiKey: true,
  defaultModel: DEFAULT_MODEL,
  supportsThinking: true,
  async optimize(input, signal) {
    const apiKey = input.apiKey?.trim();
    if (!apiKey) throw new AppError('auth');

    const model = input.model?.trim() || DEFAULT_MODEL;
    const mode = resolvePromptMode(input);
    const result = await requestQwen({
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
