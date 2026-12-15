/**
 * Markdown parsing for the result preview.
 *
 * Parsing is delegated to markdown-it (CommonMark + GFM tables/strikethrough)
 * so a fenced code block keeps its body verbatim, including inner fences whose
 * length is shorter than the outer fence. The token stream is rendered by
 * `MarkdownPreview.vue` as real Vue nodes: raw HTML stays disabled, and no
 * node ever goes through `v-html` or a second Markdown pass.
 */
import MarkdownIt from 'markdown-it';
import type { Token } from 'markdown-it';

const markdown = new MarkdownIt({
  html: false,
  breaks: true,
  linkify: true,
  typographer: false,
});

/** Parses a Markdown document into markdown-it's flat block token stream. */
export function parseMarkdown(source: string): Token[] {
  return markdown.parse(source, {});
}

/**
 * Returns the source of a fenced/indented code block: the lines between the
 * fences, excluding the line break that precedes the closing fence. markdown-it
 * normalizes line endings to LF, so the document's original line ending is
 * restored here for byte-faithful copy/paste. Interior blank lines, newlines,
 * indentation and fence markers inside the block stay untouched.
 */
export function codeBlockSource(token: Token, lineEnding: '\n' | '\r\n' = '\n'): string {
  const content = token.content;
  const lines = content.endsWith('\n') ? content.slice(0, -1) : content;
  return lineEnding === '\n' ? lines : lines.replace(/\n/g, lineEnding);
}

/** Reads a string attribute from a markdown-it token. */
export function getAttr(token: Token, name: string): string | undefined {
  const attr = token.attrs?.find(([key]) => key === name);
  if (!attr) return undefined;
  return typeof attr[1] === 'string' ? attr[1] : String(attr[1]);
}

/**
 * Only absolute http(s) and mailto links render as anchors; relative or
 * script URLs stay plain text.
 */
export function sanitizeHref(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'mailto:') {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}
