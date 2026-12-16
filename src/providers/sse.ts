import { AppError } from '../utils/errors';

/**
 * Reads a `text/event-stream` body until EOF or until `onData` returns true.
 * Only `data:` payloads are forwarded; comments and blank separators are ignored.
 * The reader is always cancelled so aborted requests do not leak a body lock.
 */
export async function readSseData(
  response: Response,
  onData: (data: string) => boolean | void,
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) throw new AppError('server', 'The response body was empty.');

  const decoder = new TextDecoder();
  let buffer = '';
  let finished = false;

  const handleLine = (line: string): void => {
    const trimmed = line.replace(/\r$/, '');
    if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return;

    const data = trimmed.slice(5).trim();
    if (!data) return;
    if (onData(data)) finished = true;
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
}
