/**
 * Shiki tokenizer for the result preview.
 *
 * Loaded on demand by `CodeBlock.vue` so the initial page does not pay for the
 * grammars. The custom TextMate theme emits CSS custom properties instead of
 * literal colors, keeping every syntax token inside the design-system token
 * contract (and letting FOLK TABOO / UNCANNY and light / dark adapt for free).
 */
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import javascript from 'shiki/langs/javascript.mjs';
import typescript from 'shiki/langs/typescript.mjs';
import jsx from 'shiki/langs/jsx.mjs';
import tsx from 'shiki/langs/tsx.mjs';
import json from 'shiki/langs/json.mjs';
import sql from 'shiki/langs/sql.mjs';
import markdown from 'shiki/langs/markdown.mjs';
import html from 'shiki/langs/html.mjs';
import css from 'shiki/langs/css.mjs';
import scss from 'shiki/langs/scss.mjs';
import shellscript from 'shiki/langs/shellscript.mjs';
import python from 'shiki/langs/python.mjs';
import yaml from 'shiki/langs/yaml.mjs';
import xml from 'shiki/langs/xml.mjs';
import diff from 'shiki/langs/diff.mjs';
import go from 'shiki/langs/go.mjs';
import rust from 'shiki/langs/rust.mjs';
import java from 'shiki/langs/java.mjs';
import { LANGUAGE_DEFINITIONS, type LanguageId } from './code-language';

const THEME_NAME = 'ledger';

/** Scope → semantic token family. Values are CSS variables, never hex. */
const ledgerTheme = {
  name: THEME_NAME,
  type: 'dark' as const,
  colors: {
    'editor.foreground': 'var(--syntax-fg)',
    'editor.background': 'transparent',
  },
  tokenColors: [
    { settings: { foreground: 'var(--syntax-fg)', background: 'transparent' } },
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: 'var(--syntax-comment)', fontStyle: 'italic' },
    },
    {
      scope: ['string', 'constant.other.symbol'],
      settings: { foreground: 'var(--syntax-string)' },
    },
    {
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.character',
        'constant.other',
        'support.constant',
      ],
      settings: { foreground: 'var(--syntax-number)' },
    },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'support.type.primitive'],
      settings: { foreground: 'var(--syntax-keyword)' },
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'],
      settings: { foreground: 'var(--syntax-function)' },
    },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.other.inherited-class',
        'support.type',
        'support.class',
      ],
      settings: { foreground: 'var(--syntax-type)' },
    },
    {
      scope: [
        'entity.name.tag',
        'entity.other.attribute-name',
        'support.type.property-name',
        'variable.other.property',
        'meta.property-name',
      ],
      settings: { foreground: 'var(--syntax-property)' },
    },
    {
      scope: ['keyword.operator', 'punctuation', 'meta.brace'],
      settings: { foreground: 'var(--syntax-operator)' },
    },
    {
      scope: ['markup.heading', 'markup.bold', 'entity.name.section'],
      settings: { foreground: 'var(--syntax-heading)', fontStyle: 'bold' },
    },
    {
      scope: ['markup.underline.link', 'string.other.link'],
      settings: { foreground: 'var(--syntax-link)' },
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: 'var(--syntax-invalid)' },
    },
  ],
};

/** View token handed to `CodeBlock.vue`; Shiki's bitfield stays internal. */
export interface CodeToken {
  content: string;
  color?: string;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  strikethrough: boolean;
}

const FONT_STYLE_ITALIC = 1;
const FONT_STYLE_BOLD = 2;
const FONT_STYLE_UNDERLINE = 4;
const FONT_STYLE_STRIKETHROUGH = 8;

const LANGUAGE_MODULES: Record<LanguageId, typeof javascript> = {
  javascript,
  typescript,
  jsx,
  tsx,
  json,
  sql,
  markdown,
  html,
  css,
  scss,
  shellscript,
  python,
  yaml,
  xml,
  diff,
  go,
  rust,
  java,
};

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [ledgerTheme],
      langs: LANGUAGE_DEFINITIONS.map((definition) => LANGUAGE_MODULES[definition.id]),
      engine: createJavaScriptRegexEngine(),
    }).catch((error: unknown) => {
      highlighterPromise = null;
      throw error;
    });
  }
  return highlighterPromise;
}

export async function highlightCode(code: string, lang: LanguageId): Promise<CodeToken[][]> {
  const highlighter = await getHighlighter();
  const result = highlighter.codeToTokens(code, { lang, theme: THEME_NAME });
  return result.tokens.map((line) =>
    line.map((token) => {
      const fontStyle = token.fontStyle ?? 0;
      return {
        content: token.content,
        color: token.color,
        italic: (fontStyle & FONT_STYLE_ITALIC) !== 0,
        bold: (fontStyle & FONT_STYLE_BOLD) !== 0,
        underline: (fontStyle & FONT_STYLE_UNDERLINE) !== 0,
        strikethrough: (fontStyle & FONT_STYLE_STRIKETHROUGH) !== 0,
      };
    }),
  );
}
