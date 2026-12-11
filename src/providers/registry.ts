import { deepseekProvider } from './deepseek';
import { mockProvider } from './mock';
import type { ModelProvider, ProviderId } from './types';

const providers: ModelProvider[] = [deepseekProvider, mockProvider];

export function getProvider(id: ProviderId): ModelProvider {
  return providers.find((provider) => provider.id === id) ?? deepseekProvider;
}

export function listProviders(): ModelProvider[] {
  return providers;
}
