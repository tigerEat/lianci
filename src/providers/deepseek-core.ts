import { AppError, mapHttpStatus } from '../utils/errors';
import type { StreamDelta } from './types';

const ENDPOINT = 'https://api.deepseek.com/chat/completions';
const MODEL = 'deepseek-flash';

export interface DeepSeekRequest {
  apiKey: string;
  systemPrompt: string;
  /** DeepSeek user metadata, sent as a latest_reminder message before the user message. */
  latestReminder?: string;
  /** Full user-turn content, assembled by the prompt layer (notes + data block). */
  userContent: string;
  thinking: boolean;
  signal: AbortSignal;
  /** Receives reasoning and answer chunks while the SSE response streams in. */
  onDelta?: (delta: StreamDelta) => void;
}

export interface DeepSeekResult {
  text: string;
  reasoning?: string;
  truncated: boolean;
  finishReason?: string;
  usage?: unknown;
}

interface DeepSeekMessage {
  content?: string | null;
  reasoning_content?: string | null;
}

interface DeepSeekChoice {
  message?: DeepSeekMessage;
  finish_reason?: string;
}

interface DeepSeekResponse {
  choices?: DeepSeekChoice[];
  usage?: unknown;
  error?: { message?: string };
}

/** One `data:` frame of the SSE stream; deltas replace the non-streaming message. */
interface DeepSeekStreamChunk {
  choices?: Array<{
    delta?: DeepSeekMessage;
    finish_reason?: string | null;
  }>;
  usage?: unknown;
  error?: { message?: string };
}

interface StreamAccumulator {
  text: string;
  reasoning: string;
  finishReason?: string;
  usage?: unknown;
}

/**
 * Reads a `text/event-stream` body until `[DONE]` or EOF. Every reasoning or
 * content delta is forwarded to the caller as soon as it is parsed.
 */
async function readEventStream(
  response: Response,
  onDelta?: (delta: StreamDelta) => void,
): Promise<StreamAccumulator> {
  const reader = response.body?.getReader();
  if (!reader) throw new AppError('server', 'The response body was empty.');

  const decoder = new TextDecoder();
  const state: StreamAccumulator = { text: '', reasoning: '' };
  let buffer = '';
  let finished = false;

  const handleLine = (line: string): void => {
    const trimmed = line.replace(/\r$/, '');
    // SSE comments (`: keep-alive`) and blank separators carry no data.
    if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return;

    const data = trimmed.slice(5).trim();
    if (!data) return;
    if (data === '[DONE]') {
      finished = true;
      return;
    }

    let chunk: DeepSeekStreamChunk;
    try {
      chunk = JSON.parse(data) as DeepSeekStreamChunk;
    } catch {
      throw new AppError('server', 'The response stream contained invalid JSON.');
    }

    if (chunk.error?.message) throw new AppError('server', chunk.error.message);
    if (chunk.usage) state.usage = chunk.usage;

    const choice = chunk.choices?.[0];
    if (!choice) return;

    const delta = choice.delta;
    if (delta?.reasoning_content) {
      state.reasoning += delta.reasoning_content;
      onDelta?.({ reasoning: delta.reasoning_content });
    }
    if (delta?.content) {
      state.text += delta.content;
      onDelta?.({ text: delta.content });
    }
    if (choice.finish_reason) state.finishReason = choice.finish_reason;
  };

  try {
    while (!finished) {
      const result = await reader.read();
      if (result.done) break;
      buffer += decoder.decode(result.value, { stream: true });

      let index = buffer.indexOf('\n');
      while (index !== -1 && !finished) {
        handleLine(buffer.slice(0, index));
        buffer = buffer.slice(index + 1);
        index = buffer.indexOf('\n');
      }
    }
    if (!finished && buffer) handleLine(buffer);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    if (error instanceof AppError) throw error;
    throw new AppError('network', error instanceof Error ? error.message : '');
  } finally {
    try {
      await reader.cancel();
    } catch {
      /* the stream is already closed or the request was aborted */
    }
  }

  return state;
}

export async function requestDeepSeek(request: DeepSeekRequest): Promise<DeepSeekResult> {
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: request.systemPrompt },
  ];
  // The API requires latest_reminder to immediately precede its user message.
  if (request.latestReminder) {
    messages.push({ role: 'latest_reminder', content: request.latestReminder });
  }
  messages.push({ role: 'user', content: request.userContent });

  const body = {
    model: MODEL,
    messages,
    thinking: { type: request.thinking ? 'enabled' : 'disabled' },
    stream: true,
  };

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${request.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: request.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new AppError('network', error instanceof Error ? error.message : '');
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const payload = (await response.json()) as DeepSeekResponse;
      if (payload?.error?.message) detail = payload.error.message;
    } catch {
      /* keep the status fallback */
    }
    throw new AppError(mapHttpStatus(response.status), detail, response.status);
  }

  let content = '';
  let reasoning: string | undefined;
  let finishReason: string | undefined;
  let usage: unknown;

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.toLowerCase().includes('text/event-stream')) {
    const streamed = await readEventStream(response, request.onDelta);
    content = streamed.text.trim();
    reasoning = streamed.reasoning.trim() || undefined;
    finishReason = streamed.finishReason;
    usage = streamed.usage;
  } else {
    // Defensive fallback: a proxy may answer with a plain JSON payload.
    let payload: DeepSeekResponse;
    try {
      payload = (await response.json()) as DeepSeekResponse;
    } catch {
      throw new AppError('server', 'The response was not valid JSON.');
    }
    const choice = payload.choices?.[0];
    content = choice?.message?.content?.trim() ?? '';
    reasoning = choice?.message?.reasoning_content?.trim() || undefined;
    finishReason = choice?.finish_reason;
    usage = payload.usage;
  }

  if (!content) {
    if (finishReason === 'content_filter') throw new AppError('filtered');
    throw new AppError('empty');
  }

  return {
    text: content,
    reasoning,
    truncated: finishReason === 'length',
    finishReason,
    usage,
  };
}
