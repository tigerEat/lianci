import {
  requestChatCompletions,
  type ChatCompletionsResult,
} from './chat-completions-core';
import type { StreamDelta } from './types';

// Official OpenAI-compatible endpoint; it supports browser CORS preflight.
const ENDPOINT =
  'https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1/chat/completions';

export interface QwenRequest {
  apiKey: string;
  model: string;
  systemPrompt: string;
  /** Full user-turn content, assembled by the prompt layer. */
  userContent: string;
  thinking: boolean;
  signal: AbortSignal;
  onDelta?: (delta: StreamDelta) => void;
}

export type QwenResult = ChatCompletionsResult;

/** The Qianwen AI platform toggles reasoning with `enable_thinking`. */
export function requestQwen(request: QwenRequest): Promise<QwenResult> {
  const { thinking, ...rest } = request;
  return requestChatCompletions({
    ...rest,
    endpoint: ENDPOINT,
    extraBody: { enable_thinking: thinking },
  });
}
