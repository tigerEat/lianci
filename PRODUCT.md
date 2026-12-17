# 产品

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vue 3 + Vite + TypeScript；Dexie 4 用于 IndexedDB；vue-i18n 支持 zh-CN / en；手写 CSS token。无 UI 组件库、无路由、无 Pinia。静态本地优先构建，无后端。

## Users

主要用户是项目所有者——一位提示词工程师 / AI 产品构建者，在本地桌面浏览器中反复调整提示词措辞，并将结果与原稿对照。他们自行提供 DeepSeek、OpenAI、Anthropic、Qwen 或 Kimi 的 API Key，之后还会提供最终的自定义系统提示词。

次要用户是首次打开应用的评审者，必须无需引导就能理解“输入 → 优化 → 结果 → 历史”闭环。离线 Mock 提供方的存在，就是为了让他们在没有 Key 的情况下体验这一闭环。

*（推断自明确的需求简报和已确认的设计决策；如果目标受众并非如此，请纠正。）*

## Product Purpose

一个本地优先的提示词优化器：输入原始提示词，选择表达优化或任务优化，使用用户自己的 Key 与对应的自定义系统提示词调用所选模型（DeepSeek-Flash、OpenAI、Anthropic、Qwen 或 Kimi），将优化版本与原稿并排展示，并把每一组成功的前后对照保存在浏览器存储中，刷新后仍然存在。成功意味着整个闭环可端到端运行，模式、主题、语言和历史都能正常工作，UI 流程由 Mock E2E 覆盖；当前没有模型质量验收套件。

## Positioning

一个任务、一个屏幕、无账号、无服务器：原稿和修改稿像手稿与校样一样摆在一起，只有当用户要求深度思考时，模型的推理过程才会流式显示，全部记录都留在浏览器里。唯一的网络请求是用户自己的模型请求。

## Operating Context

桌面浏览器、本地开发服务器、静态构建或 GitHub Pages 部署；用户自己的 API Key；中文优先、英文界面；两个自定义系统提示词是 `src/prompts/optimizer.ts` 中按版本冻结的常量；Playwright E2E 使用 Mock 响应覆盖 UI、持久化与请求契约。

## Capabilities and Constraints

- 单页：提示词模式（表达优化 / 任务优化）→ 原始提示词输入 → 模型与 Key 配置 → 优化 → 结果显示 → 自动捕获存入 IndexedDB。
- 通过提供方接口访问模型：DeepSeek-Flash、OpenAI、Anthropic、Qwen、Kimi，另有离线 Mock 用于演示；通过 SSE 流式返回，当提供方返回推理过程时，随请求实时逐块渲染思考过程与答案，完成后将思考折叠在结果下方。OpenAI、Anthropic、Qwen、Kimi 的模型 ID 可在设置中编辑。
- 通过 Dexie 使用 IndexedDB：`history`（`id`、`createdAt`、`modelId`、`model?`、`mode?`、`promptId?`、`promptVersion?`、`original`、`optimized`、`reasoning?`）与 `settings`（DeepSeek 的 `apiKey`、`apiKey:openai`、`apiKey:anthropic`、`apiKey:qwen`、`apiKey:kimi`、`model:openai`、`model:anthropic`、`model:qwen`、`model:kimi`、`modelId`、`thinking`、`mode`）；每个 API Key 仅在“记住 Key”开启时保存。旧历史记录会迁移为表达优化模式；v3 升级为旧记录回填 `promptId`，但 `promptVersion` 保持未记录，不猜测历史版本。
- 亮色 / 暗色 / 跟随系统主题；通过 vue-i18n 提供中文 / 英文界面；偏好保存在 localStorage 中，使主题在首屏绘制前生效。
- 历史只保存成功结果，不保存错误记录。无搜索、导出、编辑或重跑。结果可在渲染后的 Markdown 与原始源码之间切换；复制始终得到源码。
- 表达优化与任务优化系统提示词在 `src/prompts/optimizer.ts` 中提供，并按版本冻结在 `PROMPT_VERSIONS`；`ACTIVE_PROMPT_REFS` 选择当前版本，提示词正文与版本元数据分开管理。每次优化把所用提示词的 `promptId` 与 `promptVersion` 写入历史并显示在结果与历史项中。任务优化提示词由提供方给定，接入时不得重写。当前对两个提示词和任何提供方都没有模型质量验收套件。
- 无后端、无分析、无第三方脚本。静态构建通过 GitHub Pages 发布到 https://tigereat.github.io/tiny-prompt-stove/；API Key 与历史仍留在浏览器中。

## Brand Commitments

产品名：小炉子，描述语：提示词优化器 / Prompt Optimizer；字标在两种语言中都只使用中文。已批准的视觉方向（2026-12-14 修订）是 FOLK TABOO / 中式民俗禁忌：一本被封存的民间禁忌秘录，以墨黑与暗木为底，陈年纸张与骨白承载信息，一枚朱砂印与宋体标题。暗色是签名；亮色是同一本秘录在日光下作为旧纸变体阅读。第二套可切换设计系统 UNCANNY（2026-12-14）增加了冷峻、低饱和的观测界面，使用苍白灰绿强调和刻意的 1 像素错位；FOLK TABOO 仍是默认签名，切换仅影响视觉。这取代了 2026-12-02 的僵尸绿夜桌方向。

## Evidence on Hand

仓库目前没有模型质量验收套件，也没有为任一提示词保留的模型质量证据。Playwright E2E 仅使用 Mock 响应覆盖 UI、持久化与请求契约。Mock 输出是合成的，必须在 UI 中如此标注。不得编造模型质量、基准测试、客户或使用量声明。

## Product Principles

1. 一个任务，一个屏幕：输入、结果以及返回任一者的路径始终可见。
2. 成对即产品：原稿与优化稿必须能一起阅读；推理是次要的，默认折叠。
3. 本地优先的信任：Key 与历史留在浏览器中；唯一的请求是用户的模型调用。
4. 通过接缝扩展：提供方、提示词与存储可在不改 UI 的情况下替换。
5. 验证而非声称：E2E 覆盖 UI 契约；没有真实运行与留存证据，不声称模型质量。

## Accessibility & Inclusion

应用自身 UI 以 WCAG 2.1 AA 为基线：控件可键盘操作、焦点可见、两种主题下正文对比度 ≥4.5:1、支持减少动态效果、标签不依赖占位符文本、中文/英文保持相同的信息密度。
