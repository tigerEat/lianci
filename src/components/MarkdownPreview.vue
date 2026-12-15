<script lang="ts">
import { computed, defineComponent, h, type VNodeChild } from 'vue';
import type { Token } from 'markdown-it';
import {
  codeBlockSource,
  getAttr,
  parseMarkdown,
  sanitizeHref,
} from '../utils/markdown';
import CodeBlock from './CodeBlock.vue';

/**
 * Finds the closing token for an opening token using markdown-it's nesting
 * counter. Tokens produced by markdown-it are balanced even while a streamed
 * code fence is still unclosed (a fence is a self-contained token), so this
 * never cuts through an inline group.
 */
function findMatching(tokens: Token[], start: number): number {
  let depth = 0;
  for (let index = start; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.nesting === 0) continue;
    depth += token.nesting;
    if (depth === 0) return index;
  }
  return tokens.length;
}

function renderInlineTokens(tokens: Token[]): VNodeChild[] {
  const children: VNodeChild[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];

    switch (token.type) {
      case 'text':
        children.push(token.content);
        index += 1;
        break;
      case 'code_inline':
        children.push(h('code', { key: index, class: 'md-code-inline' }, token.content));
        index += 1;
        break;
      case 'softbreak':
      case 'hardbreak':
        children.push(h('br', { key: index }));
        index += 1;
        break;
      case 'image': {
        // The app never loads remote images; keep the alternative text and,
        // when safe, expose the source as a normal link instead.
        const alt =
          token.children && token.children.length > 0
            ? renderInlineTokens(token.children)
            : token.content;
        const href = sanitizeHref(getAttr(token, 'src'));
        if (href) {
          children.push(
            h(
              'a',
              {
                key: index,
                href,
                target: '_blank',
                rel: 'noopener noreferrer',
                class: 'md-image-link',
              },
              alt,
            ),
          );
        } else {
          children.push(h('span', { key: index, class: 'md-image' }, alt));
        }
        index += 1;
        break;
      }
      default: {
        if (token.nesting === 1) {
          const close = findMatching(tokens, index);
          const inner = renderInlineTokens(tokens.slice(index + 1, close));

          if (token.type === 'link_open') {
            const href = sanitizeHref(getAttr(token, 'href'));
            const title = getAttr(token, 'title');
            if (href) {
              children.push(
                h(
                  'a',
                  { key: index, href, title, target: '_blank', rel: 'noopener noreferrer' },
                  inner,
                ),
              );
            } else {
              children.push(h('span', { key: index }, inner));
            }
          } else if (token.type === 'strong_open') {
            children.push(h('strong', { key: index }, inner));
          } else if (token.type === 'em_open') {
            children.push(h('em', { key: index }, inner));
          } else if (token.type === 's_open') {
            children.push(h('del', { key: index }, inner));
          } else {
            children.push(h(token.tag || 'span', { key: index }, inner));
          }

          index = close + 1;
        } else {
          index += 1;
        }
      }
    }
  }

  return children;
}

const BLOCK_CLASSES: Record<string, string> = {
  paragraph_open: 'md-p',
  blockquote_open: 'md-quote',
  bullet_list_open: 'md-list',
  ordered_list_open: 'md-list',
  list_item_open: 'md-li',
  table_open: 'md-table',
  th_open: 'md-th',
  td_open: 'md-td',
};

function renderBlockTokens(tokens: Token[], lineEnding: '\n' | '\r\n'): VNodeChild[] {
  const children: VNodeChild[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];

    if (token.type === 'fence' || token.type === 'code_block') {
      children.push(
        h(CodeBlock, {
          key: index,
          code: codeBlockSource(token, lineEnding),
          lang: token.info,
        }),
      );
      index += 1;
      continue;
    }

    if (token.type === 'hr') {
      children.push(h('hr', { key: index, class: 'md-hr' }));
      index += 1;
      continue;
    }

    if (token.type === 'inline') {
      children.push(...renderInlineTokens(token.children ?? []));
      index += 1;
      continue;
    }

    if (token.nesting === 1) {
      const close = findMatching(tokens, index);
      const inner = renderBlockTokens(tokens.slice(index + 1, close), lineEnding);
      const attrs: Record<string, unknown> = { key: index };
      const className =
        token.type === 'heading_open'
          ? `md-heading md-${token.tag}`
          : BLOCK_CLASSES[token.type];
      if (className) attrs.class = className;

      if (token.type === 'ordered_list_open') {
        const start = getAttr(token, 'start');
        if (start && start !== '1') attrs.start = start;
      }

      if (token.type === 'th_open' || token.type === 'td_open') {
        const align = getAttr(token, 'style');
        if (align && /^text-align:\s*(left|center|right)$/.test(align)) attrs.style = align;
      }

      children.push(h(token.tag, attrs, inner));
      index = close + 1;
      continue;
    }

    index += 1;
  }

  return children;
}

/**
 * Renders markdown-it's token stream as real Vue nodes. Code blocks are handed
 * to `CodeBlock.vue` as verbatim source, never re-parsed as Markdown. No raw
 * HTML or `v-html` is used, so user text is always escaped.
 */
export default defineComponent({
  name: 'MarkdownPreview',
  props: {
    source: { type: String, required: true },
  },
  setup(props) {
    const tokens = computed(() => parseMarkdown(props.source));
    const lineEnding = computed<'\n' | '\r\n'>(() =>
      props.source.includes('\r\n') ? '\r\n' : '\n',
    );
    return () =>
      h(
        'div',
        { class: 'markdown-body', 'data-testid': 'result-preview' },
        renderBlockTokens(tokens.value, lineEnding.value),
      );
  },
});
</script>

<style scoped>
.markdown-body {
  max-width: 74ch;
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: 1.78;
  overflow-wrap: anywhere;
}

.markdown-body > :first-child {
  margin-top: 0;
}

.markdown-body > :last-child {
  margin-bottom: 0;
}

.md-p {
  margin: 0 0 13px;
}

.md-heading {
  margin: 24px 0 10px;
  color: var(--text-primary);
  font-family: var(--font-heading);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.025em;
}

.md-h1 {
  font-size: 22px;
  letter-spacing: 0.04em;
}

.md-h2 {
  padding-bottom: 7px;
  border-bottom: 1px solid var(--border-hairline);
  font-size: 18px;
}

.md-h3 {
  font-size: 16px;
}

.md-h4,
.md-h5,
.md-h6 {
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
}

.md-list {
  margin: 0 0 13px;
  padding-left: 23px;
}

.md-list .md-list {
  margin-bottom: 0;
}

.md-list .md-p {
  margin: 0;
}

.md-list li {
  margin: 5px 0;
  padding-left: 2px;
}

.md-list li::marker {
  color: var(--text-faint);
  font-family: var(--font-mono);
  font-size: 0.8em;
}

.md-quote {
  margin: 0 0 14px;
  padding: 2px 0 2px 15px;
  border-left: 1px solid var(--sig-border);
  color: var(--text-secondary);
}

.md-quote .md-p:last-child {
  margin-bottom: 0;
}

.md-table {
  width: 100%;
  margin: 0 0 14px;
  border-collapse: collapse;
  font-size: var(--text-sm);
  line-height: 1.6;
}

.md-th,
.md-td {
  padding: 6px 10px;
  border: 1px solid var(--border-hairline);
  text-align: left;
  vertical-align: top;
}

.md-th {
  background: var(--table-head-bg);
  color: var(--text-secondary);
  font-weight: 600;
}

.md-hr {
  margin: 22px 0;
  border: 0;
  border-top: 1px dashed var(--seam);
}

a {
  color: var(--link);
  text-decoration: underline;
  text-decoration-color: var(--border-brand);
  text-underline-offset: 3px;
}

a:hover {
  color: var(--link-hover);
  text-decoration-color: var(--link-hover);
}

strong {
  font-weight: 650;
  color: var(--text-primary);
}

em {
  color: var(--text-secondary);
}

del {
  color: var(--text-muted);
  text-decoration-color: var(--sig-border);
}

.md-code-inline {
  padding: 1px 4px;
  border: 1px solid var(--border);
  border-radius: 2px;
  background: var(--surface-inset);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.88em;
}

.md-image {
  color: var(--text-muted);
}

.md-image-link {
  color: var(--text-muted);
}
</style>
