import { AppError, mapHttpStatus } from '../utils/errors';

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
    stream: false,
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

  let payload: DeepSeekResponse;
  try {
    payload = (await response.json()) as DeepSeekResponse;
  } catch {
    throw new AppError('server', 'The response was not valid JSON.');
  }

  const choice = payload.choices?.[0];
  const content = choice?.message?.content?.trim() ?? '';
  const reasoning = choice?.message?.reasoning_content?.trim() || undefined;
  const finishReason = choice?.finish_reason;

  if (!content) {
    if (finishReason === 'content_filter') throw new AppError('filtered');
    throw new AppError('empty');
  }

  return {
    text: content,
    reasoning,
    truncated: finishReason === 'length',
    finishReason,
    usage: payload.usage,
  };
}
