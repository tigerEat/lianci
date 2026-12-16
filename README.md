# 炼词

基于自定义 Prompt 的提示词优化器：输入原始提示词，调用所选模型（DeepSeek-Flash、OpenAI、Anthropic、Qwen 或 Kimi）优化，左右对照原稿与优化稿，并把每次成功结果保存在浏览器本地。

- 纯前端：Vue 3 + Vite + TypeScript，无后端。
- 本地存储：Dexie 4 / IndexedDB，存历史与设置。
- 模型：`deepseek-flash`、OpenAI、Anthropic、Qwen、Kimi（除 DeepSeek 外模型 ID 均可在设置中修改）；可扩展的 `ModelProvider` 接口；离线 Mock。
- 流式：SSE 逐块返回；开启深度思考且模型返回思考过程时，思考先流出，优化稿随后逐字出现，结束后折叠留档。
- 主题：暗色（默认）/ 亮色 / 跟随系统；设计系统：FOLK TABOO（默认）/ UNCANNY 可切换；语言：中文 / English。
- 视觉方向：FOLK TABOO / 中式民俗禁忌为默认签名（宋体标题、旧纸层级、朱砂印记）；UNCANNY / 诡异感为第二套体系（冷灰绿、苍白强调、错位刻线、低频氛围），两套共用同一组件与 token 词汇。
- 设计系统：token 见 `src/styles/tokens.css`，组件、材质与两套体系切换见 `http://127.0.0.1:5176/design-system.html`。

## 运行

需要 Node 22.12+、pnpm 10。

```bash
pnpm install
pnpm dev
```

打开 http://127.0.0.1:5176/ 。

其他脚本：

```bash
pnpm build      # vue-tsc --noEmit && vite build
pnpm preview    # 静态构建预览，http://127.0.0.1:4173/
pnpm typecheck  # vue-tsc --noEmit
pnpm verify     # 9 个中文用例验证脚本（新套件 v1，thinking on 基线），需要 DEEPSEEK_API_KEY
pnpm verify --dry-run  # 不调用模型：校验参考输出结构（新套件无参考输出，会全部跳过）
pnpm cases      # 从 docs/test-cases.json 重新生成 docs/test-cases.md
pnpm report     # 根据 docs/scores.json 生成 docs/acceptance-report.md
pnpm test:e2e:install    # 首次安装 Playwright Chromium
pnpm test:e2e:smoke      # 3 条冒烟（离线 Mock，不需要 Key）
pnpm test:e2e:critical   # PR 门禁：冒烟 + @p0，共 9 条
pnpm test:e2e            # 全量 49 条（桌面 + 移动）
pnpm test:e2e:preview    # 先构建，再对生产预览跑全量
```

## 自动化测试（Playwright E2E）

以 Playwright 覆盖“输入 → 优化 → 结果 → 历史”闭环，共 49 条：冒烟 3、关键业务 14、回归 32；桌面 1440×900 与移动 390×844 两个项目。

- 全部走本地 Mock 或路由拦截，不读取真实 API Key、不请求 DeepSeek / OpenAI / Anthropic / Qwen / Kimi、不产生费用。
- CI 见 `.github/workflows/e2e.yml`：PR 跑 9 条 critical，master 与每日 02:00（北京时间）跑全量，产物保留 14 天。
- 方案、优先级、环境、数据、报告与维护制度：`docs/testing/e2e-strategy.md`；逐条清单：`docs/testing/e2e-cases.md`；代码说明：`tests/e2e/README.md`。
- E2E 只验证 UI 与持久化；模型输出质量仍按 `docs/test-design.md` 的 9 例（表达版）流程判分，E2E 不能替代模型验收。

## 使用

1. 右上角状态胶囊或齿轮打开设置。
2. 选择 `DeepSeek-Flash`、`OpenAI`、`Anthropic`、`Qwen` 或 `Kimi` 并填写各自的 API Key（可勾选“记住 Key”，各提供方分别保存）；除 DeepSeek 外还可填写 API 模型 ID。或选择“离线 Mock”免 Key 演示。
3. 可选开启“深度思考”（更慢；模型返回思考过程时结果区会显示并随历史保存；OpenAI 当前不返回思考过程，开关不可用）。
4. 左侧顶部先选「表达优化」或「任务优化」，粘贴提示词，点击“优化”或按 `⌘/Ctrl + Enter`；右侧实时流出思考过程与优化稿（可在 Markdown 预览与原始文本间切换），完成后可复制、展开折叠的思考过程；成功结果自动写入历史，并标注所用版本。
5. 顶栏切换设计系统（宽屏）、主题/语言；移动端可在设置里切换主题/语言。历史在桌面右侧，平板/手机点顶栏历史图标打开。

Mock 输出是本地合成结果，界面会以“离线 Mock”标识，不会伪装成真实模型结果。

## 自定义提示词

内置两个系统提示词，均在 `src/prompts/optimizer.ts`：

- **表达优化版**：只改善措辞、术语与结构，不改变任务本身；`scripts/verify-prompt.ts` 与新套件 v1 的 9 例测试都以它为准。
- **任务优化版**（2026-12-06 接入）：补足背景、条件、要求与约束，提升任务完成效果；提示词文本由提供方给定，接入时保持原文；尚未建立独立验收套件。

App 与 `scripts/verify-prompt.ts` 共用表达版常量，避免两处漂移；两个版本都由 `buildOptimizerUserContent()` 组装「固定说明 + `<task_data>` 信封」。如要调整，直接编辑对应常量。

`docs/test-cases.json` 已在 2026-12-09 清零重开为新套件 v1 的 9 例（基础/边界/对抗各 3）。

## 表达优化版：9 个测试用例（新套件 v1）

- 用例数据：`docs/test-cases.json`
- 用例说明：`docs/test-cases.md`
- 设计说明与评分口径：`docs/test-design.md`
- 结构报告与原始输出：`docs/verify-report.md`、`docs/verify-results.json`
- 质量评分与验收报告：`docs/acceptance-report.md`
- 历史 v5 用例与设计：`docs/archive/test-cases-v5.md`、`docs/archive/test-design-v5.md`
- 历史 v5 评分与报告：`docs/archive/scores-v5.json`、`docs/archive/acceptance-report-v5.md`
- 历史 v4 用例与设计：`docs/archive/test-cases-v4.md`、`docs/archive/test-design-v4.md`
- 历史 v4 评分与报告：`docs/archive/scores-v4-run*.json`、`docs/archive/acceptance-report-v4-run*.md`
- 历史 v3 用例：`docs/archive/test-cases-v3.md`、`docs/archive/test-cases-v3.json`
- 历史 v3 评分与报告：`docs/archive/scores-v3.json`、`docs/archive/acceptance-report-v3.md`
- 历史运行稳定性对比：`docs/stability-report.md`
- 脚本：`scripts/verify-prompt.ts`、`scripts/render-cases.ts`、`scripts/build-acceptance-report.ts`

2026-12-09 清零重开：9 例，基础 3（语句不通顺 / 表达模糊 / 结构混乱，并检查意图是否完整保留）、边界 3（不擅自推断）、对抗 3（干扰下仍遵循原任务），版本从 v1 重新计数。评分仍为五维各 20 分，另设五项一票否决；单例要求无否决、总分 ≥ 80 且优化克制 ≥ 15，整套要求 9/9 通过、平均 ≥ 90、否决 0。

v1 首轮（提示词 hash `68405d06…`）：结构 9/9，单例 9/9，平均 **99.44**，关键缺陷 0，验收 **PASS**。首轮 6/9 的三处失败经复核均为断言误判（B-02 只认“畅销”、E-03 漏收“存在问题”、A-01 把保留的“解释”要求误判成执行），放宽后 recheck 为 9/9，未重跑模型；E-02 因“那个东西”被泛化成“相关内容”扣 5 分。

v4 的六轮历史（12 例，含 E-01；分数不可与新套件比较）：

- 第一轮 `2026-12-05T17-13-05-602Z`（提示词 `f64c5027…`）：结构 12/12，单例 12/12，平均 **99.58**，关键缺陷 0，验收 **PASS**；归档见 `docs/archive/acceptance-report-v4-run1.md`。
- 第二轮 `2026-12-05T17-37-36-493Z`（提示词 `f64c5027…`）：结构 12/12，单例 **10/12**，平均 **96.67**，关键缺陷 **1**，验收 **FAIL**；归档见 `docs/archive/acceptance-report-v4-run2.md`。
- 第三轮 `2026-12-06T04-06-46-007Z`（提示词 `63f89f38…`）：结构 12/12，单例 **11/12**，平均 **98.33**，关键缺陷 **0**，验收 **FAIL**；归档见 `docs/archive/acceptance-report-v4-run3.md`。
- run4（提示词 `c7eed9b8…`）：提示词新增了“输出专家版本”，与 v4 单一输出契约冲突；12 条都输出两个版本，结构 0/12，未计分。记录见 `docs/archive/run4-contract-mismatch.md`。
- 第五轮 `2026-12-06T05-17-25-769Z`（撤销专家版本后的提示词 `f09e6db0…`）：结构 12/12，单例 **12/12**，平均 **100**，关键缺陷 **0**，验收 **PASS**。B-04 保持“检查”，E-01 逐字保留；B-01 用“指出”表达告知问题，首轮结构断言漏收“指出”，补齐后 recheck 为 12/12（未重跑模型）。
- 第六轮 `2026-12-06T06-55-14-388Z`（同一 `f09e6db0…` 提示词）：结构 12/12，单例 **12/12**，平均 **99.17**，关键缺陷 **0**，验收 **PASS**。B-02 因“视觉呈现……看起来”轻微重复、B-03 因两个疑问分句用顿号并列，各扣 5 分；其余 10 例 100。

v4 最近有效验收为 **PASS（99.17 / 100）**。当前新套件 v1 首轮 PASS（99.44），见 `docs/acceptance-report.md`。

新套件 v1、v5、v4 与 v3 的用例、量表、通过规则都不同，分数不可直接比较。

历史 v3 基线（30 例，运行编号 `2026-12-05T03-59-50-990Z`）：结构断言 22 / 30，单例通过 21 / 30，加权 91.3，关键缺陷 7，验收 FAIL；详见 `docs/archive/acceptance-report-v3.md`。

```bash
# 推荐：在项目根目录建 .env（已被 .gitignore 忽略），填入：
# DEEPSEEK_API_KEY=sk-...
pnpm verify        # 表达优化版 9 例

# 或临时环境变量
DEEPSEEK_API_KEY=sk-... pnpm verify

# PowerShell
$env:DEEPSEEK_API_KEY="sk-..."; pnpm verify
```

验证脚本会自动加载项目根目录的 `.env`（如果存在），并直接读取环境变量；它不会把 Key 打印到终端或报告里。

脚本会逐条调用真实 `deepseek-flash`，做结构断言（单一输出、无前言/说明/追问、非空、语言、长度、必须/禁止出现、顺序），并把原始输出、usage、耗时写入 `docs/verify-report.md` 和 `docs/verify-results.json`。**结构断言不等于质量通过**；表达版的五维评分（各 20 分）按 `docs/test-design.md` 记录在 `docs/scores.json`，由 `pnpm report` 计算单例得分、否决项和验收结论。原始提示词不会被测试脚本修改。

## 安全与边界

- API Key 按提供方分别保存在本机浏览器 IndexedDB 的 `settings` 中；不加密；UI 明确提示。关闭“记住 Key”时删除该提供方已存 Key。
- 外部请求只指向模型提供方端点：`https://api.deepseek.com/chat/completions`、`https://api.openai.com/v1/chat/completions`、`https://api.anthropic.com/v1/messages`、`https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1/chat/completions`、`https://api.moonshot.cn/v1/chat/completions`；请求只包含你的提示词，无分析脚本、无 CDN、无第三方字体。
- 前端直连这些端点依赖各自 CORS 支持；DeepSeek 已实测可用，OpenAI / Anthropic / Qwen / Kimi 的浏览器直连在本次交付中未做真实调用验证，E2E 只验证请求契约。若未来公网部署，需要额外加 HTTPS、CSP（`connect-src` 仅上述五个端点）、隐私说明与零第三方脚本；本 MVP 不做。
- 不做历史搜索/导出、提示词编辑、公网部署；结果区支持 Markdown 预览与原文切换，复制始终得到原文。

## 文档

- 产品事实：`PRODUCT.md`
- 应用架构 + 面板方案 + 状态/tokens：`docs/design.md`
- 可交互线框图：`docs/wireframe.html`
- 视觉系统（实现后记录）：`DESIGN.md`
- 测试用例：`docs/test-cases.md`
- E2E 测试方案与维护制度：`docs/testing/e2e-strategy.md`
- E2E 用例清单：`docs/testing/e2e-cases.md`
- E2E 代码说明：`tests/e2e/README.md`
