import { expect, type Page, type Route } from '@playwright/test';

const ENDPOINT = 'https://api.deepseek.com/**';
const CORS_HEADERS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-max-age': '600',
};

export interface CapturedDeepSeekCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: any;
}

export interface DeepSeekReply {
  /** HTTP status; defaults to 200. */
  status?: number;
  /** Assistant content; empty string simulates an empty result. */
  text?: string;
  reasoning?: string;
  finishReason?: string;
  /** Error payload message returned for non-2xx statuses. */
  errorMessage?: string;
  /** Raw response body, overrides the generated payload. */
  rawBody?: string;
  /** Delay before fulfilling; useful for loading/cancel assertions. */
  delayMs?: number;
  /** Abort the request to exercise the network-error path. */
  abort?: boolean;
}

export interface DeepSeekSuccess {
  text: string;
  reasoning?: string;
  truncated?: boolean;
  delayMs?: number;
}

/**
 * Intercepts DeepSeek traffic for the page. Tests never call the real API:
 * the fixture-level network guard aborts any external request that reaches it.
 *
 * Responses are queued in order; the last reply repeats if the app calls more
 * than expected. Every POST is captured for contract assertions.
 */
export class DeepSeekMock {
  readonly calls: CapturedDeepSeekCall[] = [];

  private replies: DeepSeekReply[] = [];
  private replyIndex = 0;
  private installed = false;

  constructor(private readonly page: Page) {}

  async success(options: DeepSeekSuccess): Promise<void> {
    const reply: DeepSeekReply = {
      text: options.text,
      reasoning: options.reasoning,
      finishReason: options.truncated ? 'length' : 'stop',
      delayMs: options.delayMs,
    };
    await this.install();
    this.replies = [reply];
    this.replyIndex = 0;
  }

  async sequence(replies: DeepSeekReply[]): Promise<void> {
    await this.install();
    this.replies = replies;
    this.replyIndex = 0;
  }

  async waitForCalls(count = 1): Promise<void> {
    await expect.poll(() => this.calls.length, { message: `expected ${count} DeepSeek request(s)` }).toBe(count);
  }

  private async install(): Promise<void> {
    if (this.installed) return;
    this.installed = true;
    await this.page.route(ENDPOINT, (route) => this.handle(route));
  }

  private async handle(route: Route): Promise<void> {
    const request = route.request();

    // The browser sends a CORS preflight because of Authorization + JSON.
    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }

    this.calls.push({
      url: request.url(),
      method: request.method(),
      headers: request.headers(),
      body: this.readJson(request.postData()),
    });

    const reply = this.nextReply();
    if (reply.delayMs) await new Promise((resolve) => setTimeout(resolve, reply.delayMs));

    if (reply.abort) {
      await route.abort('failed');
      return;
    }

    const status = reply.status ?? 200;
    const headers = { ...CORS_HEADERS, 'content-type': 'application/json' };
    const body = reply.rawBody ?? JSON.stringify(this.buildPayload(reply, status));

    try {
      await route.fulfill({ status, headers, body });
    } catch {
      // The app may abort the request (cancel) while the handler is delayed.
    }
  }

  private nextReply(): DeepSeekReply {
    if (this.replies.length === 0) {
      return { status: 500, errorMessage: 'DeepSeekMock: call api.success() or api.sequence() first' };
    }
    const reply = this.replies[Math.min(this.replyIndex, this.replies.length - 1)];
    this.replyIndex += 1;
    return reply;
  }

  private readJson(raw: string | null): unknown {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  private buildPayload(reply: DeepSeekReply, status: number): unknown {
    if (status >= 400) {
      return { error: { message: reply.errorMessage ?? `HTTP ${status}` } };
    }
    return {
      choices: [
        {
          message: {
            content: reply.text ?? '',
            ...(reply.reasoning ? { reasoning_content: reply.reasoning } : {}),
          },
          finish_reason: reply.finishReason ?? 'stop',
        },
      ],
      usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
    };
  }
}
