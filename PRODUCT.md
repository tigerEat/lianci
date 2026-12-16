# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vue 3 + Vite + TypeScript; Dexie 4 for IndexedDB; vue-i18n for zh-CN / en; hand-written CSS tokens. No UI component library, no router, no Pinia. Static local-first build, no backend.

## Users

Primary: the project owner — a prompt engineer / AI product builder working locally on a desktop browser, iterating on prompt wording and checking the result against the original. They supply their own DeepSeek, OpenAI, Anthropic, Qwen, or Kimi API key and, later, the final custom system prompt.

Secondary: a reviewer opening the app for the first time, who must understand the input → optimize → result → history loop without a walkthrough. The offline Mock provider exists so this can happen without a key.

*(Inferred from the explicit brief and the confirmed design decisions; correct if a different audience is intended.)*

## Product Purpose

A local-first prompt refiner: take a raw prompt, choose expression optimization or task optimization, call the selected model (DeepSeek-Flash, OpenAI, Anthropic, Qwen, or Kimi) with the user's own key and the matching custom system prompt, show the optimized version beside the original, and keep every successful before/after pair in browser storage so it survives refresh. Success means the full loop runs end-to-end, mode, theme, language, and history all work, and UI flows are covered by Mock E2E; there is no current model-quality acceptance suite.

## Positioning

One task, one screen, no account and no server: original and revised prompts sit together like a manuscript and its proof, the model's reasoning streams in only when the user asks for deep thinking, and the whole record stays in the browser. The only network call is the user's own model request.

## Operating Context

Desktop browser, local dev server, static build, or the GitHub Pages deployment; the user's own API key; Chinese-first with an English interface; the two custom system prompts are replaceable constants in `src/prompts/optimizer.ts`; Playwright E2E covers UI, persistence, and request contracts with Mock responses.

## Capabilities and Constraints

- Single page: prompt mode (expression / task optimization) → original prompt input → model and key configuration → optimize → result display → automatic capture in IndexedDB.
- Model access through a provider interface: DeepSeek-Flash, OpenAI, Anthropic, Qwen, and Kimi, plus offline Mock for demos; streamed over SSE, with the reasoning trace (when the provider returns one) and the answer rendered chunk by chunk while the request runs, then the reasoning folded under the finished result. OpenAI, Anthropic, Qwen, and Kimi model IDs are editable in settings.
- IndexedDB via Dexie: `history` (`id`, `createdAt`, `modelId`, `model?`, `mode?`, `original`, `optimized`, `reasoning?`) and `settings` (`apiKey` for DeepSeek, `apiKey:openai`, `apiKey:anthropic`, `apiKey:qwen`, `apiKey:kimi`, `model:openai`, `model:anthropic`, `model:qwen`, `model:kimi`, `modelId`, `thinking`, `mode`); each API key is stored only when "remember key" is on. Older history rows are migrated to expression mode.
- Light / dark / system theme; Chinese / English UI through vue-i18n; preferences in localStorage so the theme applies before first paint.
- Success-only history; no error records. No search, export, edit, or re-run. The result can be read as rendered Markdown or as the raw source; copying always yields the source.
- The expression and task-optimization system prompts are supplied at `src/prompts/optimizer.ts`. The task-optimization prompt is supplied text and must not be rewritten when wiring it in. There is no current model-quality acceptance suite for either prompt or for any provider.
- No backend, no analytics, no third-party scripts. The static build is published at https://tigereat.github.io/prompt-optimizer/ via GitHub Pages; the API key and history still stay in the browser.

## Brand Commitments

Product name: 炼词, with the descriptor 提示词优化器 / Prompt Optimizer; the wordmark is Chinese-only in both locales, and the provisional English alias "Hone" was dropped on 2026-12-06, the day of the rename. The name replaces 校样台 / Proof: the old name described the proofing desk and the printing trade, while the product refines the words themselves. The approved visual direction (2026-12-14 revision) is FOLK TABOO / 中式民俗禁忌: a sealed folk-taboo ledger with ink-black and dark-wood ground, aged-paper and bone-white information, one cinnabar seal and Songti display type. Dark is the signature; light is the same ledger read by daylight as an aged-paper variant. A second, switchable design system, UNCANNY (2026-12-14), adds a cold, low-saturation monitoring interface with pale gray-green accents and a deliberate one-pixel misregistration; FOLK TABOO remains the default signature and the switch is visual only. This supersedes the 2026-12-02 zombie-green night-desk direction.

## Evidence on Hand

The repository currently has no model-quality acceptance suite or recorded model-quality evidence for either prompt. Playwright E2E covers UI, persistence, and request contracts with Mock responses only. Mock outputs are synthetic and must be labeled as such in the UI. Do not fabricate model quality, benchmark, customer, or usage claims.

## Product Principles

1. One task, one screen: the input, the result, and the way back to either stay visible.
2. The pair is the product: original and optimized must be readable together; reasoning is secondary and collapsed.
3. Local-first trust: the key and the history stay in the browser; the only request is the user's model call.
4. Extend by seam: provider, prompt, and storage are replaceable without touching the UI.
5. Verify, don't claim: E2E covers the UI contract; model quality is not claimed without real runs and retained evidence.

## Accessibility & Inclusion

WCAG 2.1 AA baseline for the app's own UI: keyboard-operable controls, visible focus, ≥4.5:1 body text contrast in both themes, reduced-motion support, labels that do not rely on placeholder text, and Chinese/English at the same information density.
