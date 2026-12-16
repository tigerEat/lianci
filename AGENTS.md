# AGENTS.md

**炼词** 是一个本地优先的提示词优化器：输入原始提示词，按「表达优化」或「任务优化」调用所选模型（DeepSeek-Flash、OpenAI、Anthropic、Qwen、Kimi 或离线 Mock）优化（SSE 流式），左右对照原稿与优化稿，结果可在 Markdown 预览与原文间切换，成功结果写入浏览器 IndexedDB。纯前端 Vue 3 + Vite + TypeScript，无后端、无账号、无公网部署。仓库没有单元测试或 lint；UI 由 Playwright E2E 与 GitHub Actions 守护，提示词质量证据由 `scripts/` 与 `docs/` 维护。范围锁定在单页优化闭环：历史搜索/导出/编辑/重跑、公网部署都在范围外。

## 命令

```bash
pnpm install
pnpm dev                # 本地开发，127.0.0.1:5176
pnpm build              # vue-tsc --noEmit && vite build，交付门禁
pnpm typecheck
pnpm verify --dry-run   # 不调用模型：校验参考输出结构（本套无参考输出，会全部跳过）
pnpm verify             # 真调 deepseek-flash；读根目录 .env 的 DEEPSEEK_API_KEY，会产生费用
pnpm verify --only=B-01,E-02   # 只跑指定用例
pnpm verify --recheck   # 不重跑模型：按当前断言重算最近一轮
pnpm cases              # docs/test-cases.json → docs/test-cases.md
pnpm report             # docs/scores.json + verify-results.json → 验收报告
pnpm typecheck:e2e      # E2E 代码类型检查
pnpm test:e2e:install   # 首次安装 Playwright Chromium
pnpm test:e2e:critical  # PR 门禁：@smoke + @p0（9 条）
pnpm test:e2e           # 全量 49 条；preview 用 pnpm test:e2e:preview
```

Node 22.12+ / pnpm 10。改完至少让 `pnpm build` 通过；UI 或流程改动加跑
`pnpm typecheck:e2e` 与 `pnpm test:e2e:critical`；PR 的 CI 会跑同一门禁。

## 接缝

- **模型**：`src/providers/`。新模型实现 `ModelProvider` 并注册到 `registry.ts`；网络请求只发生在 `providers/` 内（OpenAI-compatible 提供方共用 `chat-completions-core.ts`，各提供方的 `*-core.ts` 固定端点与专有请求字段），组件和 composable 不直接 `fetch`。
- **提示词**：`src/prompts/optimizer.ts`。App 与 `scripts/verify-prompt.ts` 共用同一组常量，prompt 文本只此一处。
- **存储**：`src/db/`。Dexie schema 与升级只在 `database.ts` 改，历史和设置的读写走 `repository.ts`，组件不直接开表。
- **界面**：`src/components/` + `src/composables/`；样式 token 在 `src/styles/tokens.css`。

## 规则

1. **原文逐字保留。** `TASK_ENHANCER_SYSTEM_PROMPT` 是供方给的成品，空行、标点、措辞都不动；它没有独立的验收套件与证据，不得引用表达版的分数替它背书。改 `OPTIMIZER_SYSTEM_PROMPT` 或 `OPTIMIZER_IMPORTANT_NOTES` 会改变被测对象，必须重跑验收并更新证据；新套件 v1 与 v3–v5 的分数不可比。
2. **用户输入只进 `<task_data>`。** system prompt 和「重要说明」是 App 控制的静态文本，不拼接用户输入；信封统一由 `buildOptimizerUserContent()` 组装。
3. **界面文案中英双语。** 每个 key 同时写进 `src/i18n/zh-CN.ts` 与 `en.ts`，组件里用 `t()`；语言切换器里的「中 / EN」「中文」是仅有的例外。
4. **颜色只走 token。** SFC 里写 `var(--…)`，不写裸 hex；两套设计系统 FOLK TABOO（默认）与 UNCANNY 由根节点 `data-system` 切换，明暗由 `data-theme` 切换。组件只消费 semantic / atmosphere / signature / component 层，不直接读 `--folk-*` 或 `--uncanny-*` 原始值。`proof.system` 与 `proof.theme` 在 `index.html` 首屏脚本和 `useTheme.ts` 各读一份，改键或默认值要两边同步。
5. **历史只存成功结果。** API Key 按 provider 分别保存，且只在「记住 Key」开启时明文存 IndexedDB。改 Dexie schema 必须新增 version 并写 `upgrade`，已发布的版本定义保持不动。
6. **外部请求只允许模型提供方端点**：`https://api.deepseek.com/chat/completions`、`https://api.openai.com/v1/chat/completions`、`https://api.anthropic.com/v1/messages`、`https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1/chat/completions`、`https://api.moonshot.cn/v1/chat/completions`。不加统计、CDN、第三方字体；API Key 不进代码、日志、文档、报告或提交。
7. **依赖保持精简。** 不引入路由、状态库、UI 组件库；新增运行时依赖先问。
8. **语言**：产品与测试文档用中文，代码注释用英文。

## 验证与证据

- **结构断言不等于质量通过。** `verify` 只检查单一输出、语言、长度、必含/禁含等形状；质量按 `docs/test-design.md` 的五维量表逐条判分，写进 `docs/scores.json`（`runId` 必须与 `docs/verify-results.json` 一致），再由 `pnpm report` 生成验收报告。完整重跑 `verify` 会换 runId，旧评分随之失效，必须重新判分。
- **任务优化版没有验收套件。** 任务优化提示词已接入产品，但没有对应的测试用例、运行记录与评分；不得引用表达版的分数或通过率替它背书，也不得在没有真实运行与评分前写它“通过”。
- **新提供方没有质量验收。** OpenAI、Anthropic、Qwen 与 Kimi 目前只有设置、请求契约与流式呈现的 E2E（全部 Mock）；不得引用 DeepSeek 的分数替它们背书，也不得在没有真实运行与评分前写它们“通过”。
- **结论只来自当前证据。** 最新验收结论看 `docs/acceptance-report.md` 的当前 run；README 与 PRODUCT.md 的通过率摘要是历史快照，会滞后。没实际运行就不写「通过」。
- **生成物与历史不手改。** `test-cases.md`、`acceptance-report.md`、`acceptance-results.json`、`verify-report.md`、`verify-results.json` 和 `docs/runs/` 都由脚本生成；改源头再重跑。旧 run、`docs/archive/` 与既有评分是留档，新一轮用新时间戳。
- **Mock 不是证据。** 离线输出必须标为 Mock，不能当作模型结果或质量结论。
- **E2E 不等于模型质量。** Playwright 只验 UI、持久化与请求契约，全部使用 Mock，不调用真实模型；不得把 E2E 绿灯写成提示词验收通过。测试方案见 `docs/testing/e2e-strategy.md`。

## 事实来源

| 文件 | 何时读 |
| --- | --- |
| `PRODUCT.md` | 改产品范围、能力、品牌或安全边界前 |
| `DESIGN.md` | 改 UI、样式、主题前 |
| `docs/design.md` | 改架构、数据流、存储或错误处理前 |
| `docs/test-design.md` | 跑验收、评分或改表达版提示词前 |
| `docs/testing/e2e-strategy.md` | 改 UI 流程、选择器、存储或 CI 前 |
| `docs/acceptance-report.md` | 需要最新验收结论时 |
