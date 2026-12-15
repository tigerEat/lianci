/**
 * Single catalog for the code-block languages the app can highlight.
 *
 * `code-language.ts` resolves fence info strings, `highlighter.ts` loads the
 * matching Shiki grammar (the compiler enforces every id is mapped there), and
 * `vite.config.ts` pre-bundles the listed module paths. Each language's
 * display label lives in the i18n `code.languages` messages.
 */

export interface CodeLanguage {
  /** Shiki language id, or `null` when the block is plain/unsupported. */
  id: LanguageId | null;
  /** Raw fence language for unsupported languages; empty for known/plain. */
  label: string;
  /** True when the fence had no language or a plain-text alias. */
  plain: boolean;
}

export const LANGUAGE_DEFINITIONS = [
  {
    id: 'javascript',
    module: 'shiki/langs/javascript.mjs',
    aliases: ['js', 'mjs', 'cjs', 'node'],
  },
  {
    id: 'typescript',
    module: 'shiki/langs/typescript.mjs',
    aliases: ['ts', 'mts', 'cts'],
  },
  { id: 'jsx', module: 'shiki/langs/jsx.mjs', aliases: [] },
  { id: 'tsx', module: 'shiki/langs/tsx.mjs', aliases: [] },
  {
    id: 'json',
    module: 'shiki/langs/json.mjs',
    aliases: ['jsonc', 'json5', 'jsonl'],
  },
  {
    id: 'sql',
    module: 'shiki/langs/sql.mjs',
    aliases: ['mysql', 'postgres', 'postgresql', 'sqlite'],
  },
  {
    id: 'markdown',
    module: 'shiki/langs/markdown.mjs',
    aliases: ['md', 'mdown', 'mkd'],
  },
  {
    id: 'html',
    module: 'shiki/langs/html.mjs',
    aliases: ['htm', 'xhtml'],
  },
  { id: 'css', module: 'shiki/langs/css.mjs', aliases: [] },
  { id: 'scss', module: 'shiki/langs/scss.mjs', aliases: [] },
  {
    id: 'shellscript',
    module: 'shiki/langs/shellscript.mjs',
    aliases: ['sh', 'bash', 'zsh', 'shell', 'console'],
  },
  { id: 'python', module: 'shiki/langs/python.mjs', aliases: ['py'] },
  { id: 'yaml', module: 'shiki/langs/yaml.mjs', aliases: ['yml'] },
  { id: 'xml', module: 'shiki/langs/xml.mjs', aliases: ['svg'] },
  { id: 'diff', module: 'shiki/langs/diff.mjs', aliases: ['patch'] },
  { id: 'go', module: 'shiki/langs/go.mjs', aliases: ['golang'] },
  { id: 'rust', module: 'shiki/langs/rust.mjs', aliases: ['rs'] },
  { id: 'java', module: 'shiki/langs/java.mjs', aliases: [] },
] as const;

export type LanguageId = (typeof LANGUAGE_DEFINITIONS)[number]['id'];

type LanguageDefinition = (typeof LANGUAGE_DEFINITIONS)[number];

const PLAIN_ALIASES = new Set(['', 'text', 'txt', 'plain', 'plaintext', 'none']);

const BY_ALIAS = new Map<string, LanguageDefinition>();
for (const definition of LANGUAGE_DEFINITIONS) {
  BY_ALIAS.set(definition.id, definition);
  for (const alias of definition.aliases) BY_ALIAS.set(alias, definition);
}

/** The language word of a fence info string (` ```js title=x ` → `js`). */
function infoLanguage(info: string): string {
  const first = info.trim().split(/\s+/, 1)[0] ?? '';
  return first.toLowerCase();
}

export function resolveCodeLanguage(info: string): CodeLanguage {
  const key = infoLanguage(info);
  if (PLAIN_ALIASES.has(key)) {
    return { id: null, label: '', plain: true };
  }

  const definition = BY_ALIAS.get(key);
  if (definition) {
    return { id: definition.id, label: '', plain: false };
  }

  return { id: null, label: info.trim().split(/\s+/, 1)[0] ?? '', plain: false };
}
