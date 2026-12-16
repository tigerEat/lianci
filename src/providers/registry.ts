import { anthropicProvider } from './anthropic';
import { deepseekProvider } from './deepseek';
import { kimiProvider } from './kimi';
import { mockProvider } from './mock';
import { openaiProvider } from './openai';
import { qwenProvider } from './qwen';
import type { ModelProvider, ProviderId } from './types';

const providers: ModelProvider[] = [
  deepseekProvider,
  openaiProvider,
  anthropicProvider,
  qwenProvider,
  kimiProvider,
  mockProvider,
];

export function getProvider(id: ProviderId): ModelProvider {
  return providers.find((provider) => provider.id === id) ?? deepseekProvider;
}

export function listProviders(): ModelProvider[] {
  return providers;
}
