import {
  requestChatCompletions,
  type ChatCompletionsResult,
} from './chat-completions-core';
import type { StreamDelta } from './types';

const ENDPOINT = 'https://api.moonshot.cn/v1/chat/completions';

export interface KimiRequest {
  apiKey: string;
  model: string;
  systemPrompt: string;
  /** Full user-turn content, assembled by the prompt layer. */
  userContent: string;
  thinking: boolean;
  signal: AbortSignal;
  onDelta?: (delta: StreamDelta) => void;
}

export type KimiResult = ChatCompletionsResult;

/** Moonshot's OpenAI-compatible endpoint toggles reasoning with `thinking.type`. */
export function requestKimi(request: KimiRequest): Promise<KimiResult> {
  const { thinking, ...rest } = request;
  return requestChatCompletions({
    ...rest,
    endpoint: ENDPOINT,
    extraBody: { thinking: { type: thinking ? 'enabled' : 'disabled' } },
  });
}
