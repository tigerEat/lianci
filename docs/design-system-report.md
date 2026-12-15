# FOLK TABOO 设计系统改造报告

> 日期：2026-12-14
> 范围：炼词单页应用的 UI 视觉系统与设计展示页
> 设计方向：FOLK TABOO · 中式民俗禁忌
> 实施方式：代码主导（code-led）；无生成式视觉稿、无外部字体、无业务逻辑改动

---

## 1. 项目现状分析

- **技术栈**：Vue 3 + Vite + TypeScript；Dexie / IndexedDB；vue-i18n；手写 CSS。
- **组件基础**：没有 UI 组件库、没有 Router、没有 Pinia。按钮、输入、抽屉、弹窗与历史列表均为项目自有组件；因此本次没有 Element Plus 之类的变量覆盖，而是直接重建分层 token 与组件样式。
- **现有布局**：单页三区工作台（原始提示词 / 优化结果 / 历史侧栏），1280px 以上显示历史侧栏；767px 以下转为单列 + 固定底部操作栏。设置与历史使用抽屉，清空确认使用原生 `<dialog>`。
- **主题现状**：已有暗色、亮色、跟随系统三态；`proof.theme` 由 `index.html` 首屏脚本与 `useTheme.ts` 共同读取。本次保留主题机制，只替换色板与材质。
- **多窗口 / 多环境**：只有一个 Web 页面和本地静态构建，无桌面壳、无多窗口。设计展示页作为第二个 Vite entry，不进入产品导航。
- **主要尺寸**：1440 / 1280 / 1024 / 768 / 390 均验证；无横向溢出。
- **约束**：不引第三方字体或图片；不增加业务功能；不改请求、存储、数据结构与交互流程；保留全部 E2E 选择器。

---

## 2. 设计系统落地

### 2.1 Token 分层

唯一 token 源：`src/styles/tokens.css`。

1. **Primitive**：墨、旧木、旧纸、骨白、香灰、朱砂、烛光、状态色。
2. **Semantic**：背景、文字、边框、强调、状态、焦点、交互叠加。
3. **Folk**：纸粒、木纹、墨迹、印记底、装订线、烛光、抽屉书脊、当前档案底色。
4. **Component**：Button / Input / Card / Dialog / Table / Tabs / Badge / Navigation 组件变量。
5. **Light**：同一套语义在旧纸日间主题下的覆盖值。

组件只消费 semantic / folk / component 层；SFC 中不写裸 hex 或裸 `rgb()`。

### 2.2 色彩

- 暗色：`#151210` 页面、`#1D1815` 工作台、`#241C18` 面板、`#30251F` 抽屉；`#D9CBB0` 正文、`#B9A47C` 次级、`#A08C73` 元信息。
- 朱砂：`#963F32`；主按钮文字 `#F0E3CA`（5.42:1）。
- 状态：成功 `#8C9D7E`、警示 `#BE8241`、危险文字 `#C07867`、信息 `#8B9A91`。
- 亮色：`#DED2BD` 旧纸底、`#241B14` 干墨正文、`#8C3B2E` 朱砂强调。
- 为了满足 WCAG，正文级 muted 使用 `--ash-light`，规范初稿的 `--ash-gray` 只保留给装饰编号。原因和比值写进 `DESIGN.md`。

### 2.3 字体

- 标题 / 品牌：思源宋体（Source Han Serif SC）→ Songti SC / STSong / SimSun → serif。
- 正文 / 控件：思源黑体 → PingFang SC / Microsoft YaHei → 系统 sans。
- 数据 / 编号：JetBrains Mono → Consolas → 系统 mono。
- 不加载网络字体；不把宋体用于按钮、表单和长正文；字号使用固定 rem/px 阶梯，不做流体标题。

### 2.4 材质与氛围

- `src/assets/paper-grain.png`：160×160 本地纸粒，alpha 极低，`soft-light`。
- `src/assets/wood-grain.png`：960×144 暗木纹，仅顶栏与展示页局部。
- CSS 墨迹 / 暗角 / 烛光：`--folk-ink-wash`、`--folk-candle-glow`。
- 纹理只出现在容器表面，不覆盖输入框、结果正文和控件。
- 无第三方图片、CDN、网络字体。

### 2.5 签名

- **朱砂印记**：断角方框 + 两道竖笔；品牌、结果页边、确认与设计展示使用。
- **装订线**：结果区左侧 1px dashed 竖线 + 6px 装订刻度；成功时由灰木色变朱砂并 240ms 画出。
- **古籍编号**：历史项左侧等宽两位编号；当前项编号变朱砂。
- **落印动效**：200ms；加载采用 1.9s 墨点呼吸，不用快速旋转。

---

## 3. 组件与页面改造

| 组件 / 区域 | 改造 |
| --- | --- |
| AppHeader | 62px 深木纹顶栏；断角方印品牌；状态标签；底边朱砂结构线 |
| PromptInput | 旧纸记录框；四角朱砂断角；左侧账页边线；分栏式 mode tabs；暖金 focus |
| ResultPane | 结果页边、装订线、落印；空态方印水印；流式思考 / 骨架 / 错误 / 成功标签重构 |
| HistoryPanel | 等宽编号、时间、模型、模式、思考标记；当前项 1px 朱砂线 + 旧纸底；空态“残缺秘录” |
| SettingsDialog | 封存文书抽屉；宋体标题；分栏式模型 / 外观 / 语言；深墨字段；危险链接 |
| ConfirmDialog | 居中封存确认函；朱砂顶部结构线；危险按钮；移动端双列操作 |
| MarkdownPreview | 宋体结果标题；木色行线；墨色代码块；旧纸链接下划线 |
| BrandMark | 断角方印，替代旧的圆十字注册标记 |
| Mobile | 单列布局；固定底部操作栏；历史 / 设置以 sheet 呈现；390px 无横向溢出 |
| 设计展示页 | `design-system.html` + `src/dev/DesignSystem.vue`；色彩、字体、材质、按钮、输入、Badge、Tabs、表格、档案卡、空态、Dialog、动效，可切日夜 |

未改动的业务行为：请求、SSE、Dexie、历史写入、取消 / 重试、设置保存、主题与语言持久化、全部 data-testid 与交互流程。

---

## 4. 文件清单

### 设计与文档

- `DESIGN.md` — FOLK TABOO 完整设计系统
- `PRODUCT.md` — 品牌视觉方向更新（FOLK TABOO 取代僵尸绿）
- `AGENTS.md` — 视觉约束措辞更新（印记 + 装订线）
- `README.md` — 视觉方向与设计展示页入口
- `docs/design.md` — 第三次视觉更新说明
- `docs/design-system-report.md` — 本报告
- `.impeccable/design.json` — 设计 token / 组件 / 叙事 sidecar
- `.gitignore` — 忽略本地审阅截图目录 `.impeccable/review/`

### Token 与样式

- `src/styles/tokens.css`
- `src/styles/base.css`
- `src/assets/paper-grain.png`
- `src/assets/wood-grain.png`

### 应用与组件

- `src/App.vue`
- `src/components/AppHeader.vue`
- `src/components/BrandMark.vue`
- `src/components/PromptInput.vue`
- `src/components/ResultPane.vue`
- `src/components/HistoryPanel.vue`
- `src/components/SettingsDialog.vue`
- `src/components/ConfirmDialog.vue`
- `src/components/MarkdownPreview.vue`
- `index.html`（favicon / theme-color / description）

### 展示页与构建入口

- `design-system.html`
- `src/dev/design-system.ts`
- `src/dev/DesignSystem.vue`
- `vite.config.ts`（多页面构建入口）

### 复核截图（本地审阅产物，已 gitignore）

- `.impeccable/review/desktop.png`
- `.impeccable/review/mobile.png`
- `.impeccable/review/desktop-light.png`
- `.impeccable/review/desktop-settings.png`
- `.impeccable/review/design-system.png`

---

## 5. 验收结果

| 检查项 | 结果 | 说明 |
| --- | --- | --- |
| `pnpm build` | PASS | 主页面与 `design-system.html` 均产出 |
| `pnpm typecheck` | PASS | vue-tsc 无错误 |
| `pnpm typecheck:e2e` | PASS | E2E 代码无类型错误 |
| 桌面 1440 / 1280 / 1024 / 768 | PASS | 横向溢出检查均为 0 |
| 移动 390 | PASS | 单列、底部操作栏、历史 sheet；横向溢出 0 |
| 设计展示页 1440 / 390 | PASS | 无横向溢出；日夜主题可切 |
| 对比度（关键组合） | PASS | 正文 / 次级 / muted / 按钮文字 / 状态文字均 ≥ 4.5:1；详见 `DESIGN.md` 第 9 节 |
| 键盘焦点 / reduced-motion | PASS | 保留焦点环与全局 reduced-motion 规则 |
| Impeccable detector | PASS | 检测目标返回空数组（无机械设计问题） |
| 全量 E2E | **36 / 38** | 2 条失败与 UI 无关，见下 |
| 关键 E2E | **8 / 9** | FLOW-01 与 REG-21 为同一既有提示词文本契约问题 |

### 未通过项（既有问题，不是本次 UI 改动引入）

1. `FLOW-01`（`tests/e2e/specs/business/optimize-deepseek.spec.ts:44`）：
   断言系统提示词包含「提示词表达优化」，但当前 `src/prompts/optimizer.ts` 的开头是「# 角色：提示词精简优化助手」。
2. `REG-21`（`tests/e2e/specs/regression/settings.spec.ts:41`）：
   同一系统提示词文本断言失败。

两条失败来自工作区中已存在的未提交提示词改动。本次没有修改 `src/prompts/optimizer.ts`，也没有为了让测试变绿而修改断言；按 `AGENTS.md`，这需要由提示词所有者决定「恢复文本」还是「更新测试契约」。

### 视觉复核

- 桌面：三栏工作台、木纹顶栏、旧纸 / 墨色层级、朱砂主操作、装订线、落印与历史编号均正常。
- 亮色：旧纸日间主题仍是同一本秘录，正文与 muted 对比达标。
- 移动：单列布局、底部操作栏、历史与设置 sheet、确认函均无溢出。
- 设计展示页：日夜切换、组件状态、表格与动效展示正常。
- 加载 / 错误：墨点呼吸、低对比骨架、错误标题、详情折叠与“重试 / 去设置”动作均保留。

### Finish review

- 本会话没有可用的独立 finish-reviewer 子代理，按 Impeccable 的 degraded 路径做了同会话隔离复核，并在此披露该替代。
- 证据：`desktop.png`、`mobile.png` 均为有效视口截图；桌面、移动、亮色、设置抽屉与展示页均已复核。
- 结论：**ship**。无材料级返工项。需要保持的是墨色 / 旧纸 / 朱砂的比例、正文无衬线、纹理不覆盖内容，以及结果页“印记 + 装订线”的克制签名。

---

## 6. 遗留与建议

1. **提示词 E2E 契约**：由所有者决定是否恢复「提示词表达优化」标题，或更新 FLOW-01 / REG-21 的断言；不应把这两条失败记作 UI 回归。
2. **字体**：当前使用系统回退栈，不打包思源字体；在未安装思源宋体 / 黑体的机器上会回退到 Songti / PingFang / Microsoft YaHei。若要严格的字面一致，需要先确认字体授权与打包体积。
3. **视觉回归**：截图保存在 `.impeccable/review/`，目前没有接入 CI；如需持续守护，可增加基于固定 viewport 的 Playwright 截图基线。
4. **设计展示页**：作为第二个 Vite entry 供设计 / 开发查看，未加入产品导航，不影响单页业务范围。
5. **复杂业务数据**：本次没有新增 Table / Select 业务控件；设计展示页中的表格与选择器是设计系统示例，不是新的业务功能。
