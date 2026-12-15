# UNCANNY 设计系统改造与验收报告

> 日期：2026-12-14
> 范围：炼词单页应用与设计系统展示页的视觉层
> 设计方向：UNCANNY / 诡异感（第二套可切换体系），FOLK TABOO 仍为默认
> 实施方式：code-led；无生成式视觉稿、无外部字体 / CDN、无业务逻辑改动

---

## 1. 目标与解释

原任务要求把项目视觉统一为 Uncanny。当前仓库已有一套完整的 FOLK TABOO / 中式民俗禁忌体系，并带有暗色 / 亮色 / 跟随系统三态。按「再来一套，可切换」的要求，本轮做成：

- **新增** UNCANNY 体系，覆盖 primitive / semantic / atmosphere / signature / component / form 六层 token。
- **保留** FOLK TABOO 的全部视觉与默认地位；根节点 `data-system` 切换体系，`data-theme` 切换明暗，两者独立。
- **共用** 同一批组件、同一套语义与状态、同一套交互与无障碍要求；切换只换皮肤，不改历史、设置、请求与业务流程。

默认值仍是 `proof.system = 'folk'`、`proof.theme = 'dark'`，既有用户打开后不会突然换脸；在顶栏点「UNCANNY」或设置里的「设计系统」即可切换，刷新后保持。

---

## 2. 项目分析

- **技术栈**：Vue 3 + Vite + TypeScript，Vue I18n、Dexie/IndexedDB；无 Router、无 Pinia、无 UI 组件库。
- **样式基础**：手写 CSS；唯一 token 源 `src/styles/tokens.css`，基础层 `src/styles/base.css`，组件样式在 SFC 内。
- **组件**：`AppHeader / PromptInput / ResultPane / HistoryPanel / SettingsDialog / ConfirmDialog / MarkdownPreview / BrandMark / Icon`，全部项目自有，因此不存在 Element Plus 之类的变量覆盖；直接通过 token 分层完成适配。
- **主题机制**：`proof.theme` 由 `index.html` 首屏脚本和 `useTheme.ts` 双读，`data-theme` 驱动明暗；本轮增加 `proof.system` 与 `data-system`。
- **硬编码情况**：组件里原有 63 处 `--folk-*` 引用和少量 primitive 引用（`--ash-gray`、`--cinnabar-pale`、`--paper-light`、`--seal-dot`），没有裸 hex；`--seam`、`--seam-active`、`--seal-dot` 三个变量此前未定义，本轮一并补齐。
- **关键风险**：组件若直接依赖民俗材料（纸粒、木纹、朱砂），第二套体系就只能靠覆盖样式硬拼。因此第一步先把组件词汇与 FOLK 材料解耦。

---

## 3. Token 架构与切换

### 3.1 分层与命名

唯一来源：`src/styles/tokens.css`。

1. **Primitive**：FOLK 为墨 / 木 / 纸 / 朱砂 / 烛光；UNCANNY 为 void / deep / dusk / slate / ash / mist / pale / bone / spectral / disturbed / cold-blue。
2. **Semantic**：背景、文字、边框、强调、状态、焦点、交互叠加，以及组件使用的 `--bg`、`--text-*`、`--border-*` 等别名。
3. **Atmosphere**：`--atmos-wash`、`--atmos-grain`、`--atmos-vignette`、`--atmos-glow*`、`--atmos-scanline*`、`--atmos-drift-*`、`--atmos-veil*`、`--atmos-*-sheen`、`--surface-texture*`。
4. **Signature**：`--sig-accent*`、`--sig-border*`、`--sig-ink`、`--sig-wash`、`--sig-rule`、`--sig-dot`、`--sig-spine`、`--sig-rotation`、`--sig-art-rotation`、`--sig-frame-shift`、`--sig-frame-radius`、`--sig-frame-shadow`、`--seam*`。
5. **Component**：Button / Input / Card / Dialog / Table / Tabs / Badge / Navigation。
6. **Form**：字体栈、字号阶梯、间距、圆角、动效。

组件只消费 2–5 层；FOLK 的 `--folk-*` 保留在 token 文件里作为体系档案，不再被组件直接引用。

### 3.2 两套体系的映射方式

- FOLK 的 `--folk-*` 值保持原样；通用层通过 `var(--folk-*)` 映射（如 `--atmos-wash: var(--folk-ink-wash)`），所以 FOLK 的暗 / 亮两态仍由原有 light 覆盖自动生效。
- UNCANNY 在 `[data-system="uncanny"]` 中给同一批通用 token 直接赋值；暗色是完整定义，亮色 `[data-system="uncanny"][data-theme="light"]` 只覆盖需要变亮的部分。
- 选择器：`:root`（FOLK 暗色基线）→ `[data-system="uncanny"]`（UNCANNY 暗色）→ `[data-theme="light"]:not([data-system="uncanny"])`（FOLK 亮色）→ `[data-system="uncanny"][data-theme="light"]`（UNCANNY 亮色）。

### 3.3 切换链路

| 位置 | 行为 |
| --- | --- |
| `index.html` 首屏脚本 | 读取 `proof.system` 与 `proof.theme`，写 `data-system`、`data-theme`、`color-scheme`、`theme-color`，避免首屏闪烁 |
| `src/composables/useTheme.ts` | `mode` / `system` 双状态；`setTheme`、`setSystem`、`toggleSystem`；同步写入 localStorage 与根节点属性 |
| 顶栏 | 新增 `system-toggle`（宽屏显示当前体系，点击切换）；明暗按钮与语言按钮保持原位 |
| 设置抽屉 | 新增「设计系统」分组（FOLK TABOO / UNCANNY），两行说明切换只影响视觉 |
| 展示页 | 页头新增 `⇄ 体系名` 与日间 / 夜间切换；色彩、材质、状态文案随体系实时更新 |

选中态与切换均使用现有 `segmented`、`text-btn` 组件，没有引入新控件。

---

## 4. UNCANNY 设计决策

### 4.1 色彩

规范色全部落地，未为了对比度改掉主色；只为文字补了浅一档的派生色。

| Token | 值 | 用途 |
| --- | --- | --- |
| void | `#090C0B` | 页面 |
| deep | `#101613` | 工作台 |
| shadow | `#19211C`（实现名 `--dusk`） | 卡片 / 顶栏 |
| surface | `#222C25`（实现名 `--slate`） | 抽屉 / 弹窗 |
| ash | `#56645A` | 装饰、编号 |
| mist | `#89978A` | 次级文字 |
| pale | `#BCC6B9` | 次级正文 / 强调文字 |
| bone | `#DCE0D5` | 主文字 |
| spectral | `#A4B98A` | 主强调 |
| disturbed | `#86565A` | 危险填充 |
| cold-blue | `#71848A` | 辅助状态 / 错位第二色 |

- 红色只出现在危险按钮、错误与危险 Badge，没有作为装饰。
- 主按钮 = 苍白灰绿底 + `#090C0B` 字（9.25:1），不是大面积荧光绿。
- 亮色「白室」使用冷灰绿纸面（`#E5E9E1`）与深墨正文，不是暖旧纸。

对比度（WCAG 2.x，详见 `DESIGN.md` 第 19 节）：

| 组合 | Dark | Light |
| --- | --- | --- |
| 主文字 / 背景 | 14.65:1 | 15.20:1 |
| 次级文字 / 背景 | 11.15:1 | 10.26:1 |
| 次级文字 / 卡片 | 4.71:1 | 6.45:1 |
| 主按钮字 / 主按钮底 | 9.25:1 | 5.91:1 |
| 危险文字 / 背景 | 7.23:1 | 5.80:1 |
| 焦点环 / 背景 | 9.25:1 | 5.24:1 |

`--ash`（3.15:1）只用于编号与结构线，不承载正文。

### 4.2 氛围

| 效果 | Token | 实现 | 边界 |
| --- | --- | --- | --- |
| Fog | `--atmos-wash` | 两层低频径向 + 暗角 | 页面底层，不覆盖正文 |
| Noise | `--atmos-grain` | 本地 160px PNG，alpha 均值约 6.6/255 | 只做背景颗粒 |
| Vignette | `--atmos-vignette` | 径向暗角 0.5 / 0.2 | 页面级 |
| Glow | `--atmos-glow*` | 苍白灰绿径向，14% / 8% | 品牌、结果页边 |
| Scanline | `--atmos-scanline` + `--atmos-scanline-opacity` | 4% 线、1px / 4px 周期，固定叠加层 | 全局氛围层，指针穿透 |
| Distortion | `--atmos-drift-duration` | 装饰内框每 26s 一次 ≤0.6px 偏移 | 只作用于装饰框 |

所有效果都走 token；效果不参与信息表达，正文、输入区、Markdown 结果、弹窗内容都不叠纹理。

### 4.3 印记：错位刻线

- 品牌方框画两次：`--sig-frame-shadow: 1px 1px 0 0 rgb(113 132 138 / 0.5)`，形成冷蓝错位。
- 输入框四角：左上角苍白灰绿、右下角冷蓝，并分别因 `--sig-frame-shift: 1px` 向内 / 向外偏 1px。
- 面板分隔线内侧补一条 5% 苍白灰绿线（`--sig-rule`），让网格“差一点合上”。
- 品牌旋转为 0°，空态水印不旋转；结果页边从“装订线”语义转为“记录刻度”，结构不变。
- 错位只出现在边框与结构线，不进入文字、图标与控件内部；切换回 FOLK 时所有偏移归零。

### 4.4 字体与动效

- 标题：Iowan Old Style / Palatino / Georgia → 思源宋体 / Songti；正文保持系统无衬线；编号、时间、Key 用等宽。
- 规范字号阶梯 `--type-xs…--type-2xl` = 12 / 14 / 16 / 20 / 28 / 36；工作界面沿用原密度阶梯，避免按钮和表格被放大。
- 动效：`--dur-fast` 150 / `--dur-normal` 250 / `--dur-slow` 800 / `--dur-atmosphere` 3000；抽屉与弹窗改走 `--dur-panel` 320ms，不让 800ms 拖慢交互。
- 无频闪、无持续抖动、无故障文字；`prefers-reduced-motion` 下统一取消，包括漂移与扫描线运动（扫描线本身是静态纹理，不闪烁）。

### 4.5 组件与页面

- **Button**：主 / 次 / 幽灵 / 危险 / 禁用；危险按钮 `#6E4448` 底 + 米白字，圆角 6px。
- **Input**：近黑凹面 + 1px 暗边，聚焦变苍白灰绿 + 2px 14% 环；错误用危险文字色，不复用焦点色。
- **Card / Dialog / Tabs / Badge / Navigation**：结构不变，全部由 token 换肤；圆角 3 / 6 / 10。
- **History / Result / Empty / Error / Loading**：页面级样式通过通用 token 自动适配；没有为了风格改布局、数据或交互。
- 顶栏、设置抽屉、历史抽屉、确认框、移动底栏、390px 单列全部检查。

---

## 5. 实现清单

| 文件 | 本轮改动 |
| --- | --- |
| `src/styles/tokens.css` | 通用 atmosphere / signature 层；UNCANNY 暗色与亮色；补齐 `--seam*`、`--sig-dot`；动效 150/250/800/3000 |
| `src/styles/base.css` | 通用化注释、滚动条 token、`.atmos-overlay` 氛围层 |
| `src/composables/useTheme.ts` | `system` 状态、`setSystem`、`toggleSystem`、`theme-color` 同步 |
| `index.html` | 首屏同时恢复体系与明暗，默认 `folk` |
| `src/components/*.vue` | 63 处 `--folk-*` → 通用 token；错位角标 / 印记阴影 / 旋转 token 化 |
| `src/components/AppHeader.vue` | 体系切换按钮；纹理尺寸 token 化 |
| `src/components/SettingsDialog.vue` | 设计系统分组 |
| `src/App.vue` | 氛围叠加层；装饰框漂移；UNCANNY 面板缝 |
| `src/i18n/zh-CN.ts` / `en.ts` | 体系切换与说明文案（双语） |
| `src/dev/DesignSystem.vue` | 双体系展示页：动态色彩 / 材质 / 文案、体系与明暗切换 |
| `src/assets/uncanny-noise.png` | 本地噪点纹理（无网络资源） |
| `tests/e2e/*` | 新增 REG-24；修正两条因提示词改版而失效的旧断言（详见 §7） |
| `scripts/shoot-ui.mjs` | 截图脚本（非产品代码）：按体系 / 明暗 / 桌面 / 移动抓取证据 |
| `DESIGN.md` / `AGENTS.md` / `PRODUCT.md` / `README.md` / `docs/design.md` | 记录两套体系、键名、默认值与切换方式 |

---

## 6. 验证

### 6.1 命令

| 命令 | 结果 |
| --- | --- |
| `pnpm typecheck` | 通过 |
| `pnpm build` | 通过（含 design-system 第二入口） |
| `pnpm typecheck:e2e` | 通过 |
| `pnpm test:e2e:critical` | **9 passed** |
| `pnpm test:e2e` | **39 passed**（含桌面 + 390px 移动端） |
| 浏览器 console | 空态 / 设置 / 结果 / 确认框 / 展示页 / 移动端截图期间 **0 条 error** |

### 6.2 覆盖的状态

- 默认、hover、focus、禁用、错误、成功（Mock 流式）、截断警告、空态、加载骨架、历史选中、危险确认、抽屉、移动底栏、设置表单。
- 明暗与体系四种组合：FOLK 暗 / 亮、UNCANNY 暗 / 亮；以及 `proof.system` 与 `proof.theme` 独立持久化、刷新保持。
- 1440 / 390 两种宽度；无横向滚动；焦点环可见；`prefers-reduced-motion` 由全局规则兜底。

### 6.3 FOLK 回归

改动前先抓了基线截图（`docs/screenshots/baseline-folk/` 已删除，仅保留对比结论）：

- FOLK 暗 / 亮应用页与基线逐像素差异 0.13%–0.4%，差异来源只有新增的顶栏体系按钮、新增的设置分组与时间戳文本；没有色值、布局、字体或组件结构漂移。
- 展示页因内容扩充而高度变化，属预期。

### 6.4 截图

`docs/screenshots/folk/` 与 `docs/screenshots/uncanny/` 各含：

- `app-dark-empty / focus / settings / result / hover / confirm`
- `app-light-empty / focus / settings / result / hover / confirm`
- `design-system-dark / light`
- `mobile-dark-empty / settings`、`mobile-light-empty / settings`

---

## 7. 已知边界与两处测试修正

- **默认体系没有改变**：按“可切换”要求，FOLK TABOO 仍是默认；UNCANNY 通过顶栏 / 设置切换。若希望 UNCANNY 成为新默认，只需把 `useTheme.ts` 与 `index.html` 的默认值同步改为 `uncanny`（AGENTS.md 已要求两边同步）。
- **修正两条既有失败断言**：仓库当前提示词已改版为「提示词精简优化助手」，但 `FLOW-01`（关键请求契约）与 `REG-21`（设置里的提示词预览）仍在断言旧标题「提示词表达优化」，导致本轮开始前 `pnpm test:e2e:critical` 与全量 E2E 为红。本轮只更新断言到当前提示词文本，不改提示词、不改请求结构；上一轮 `docs/design-system-report.md` 已记录过同一问题。
- **没有运行模型质量验收**：`pnpm verify` 会真实调用 DeepSeek 并产生费用，本轮只改视觉；提示词未改动，因此不引用、不刷新任何分数或通过率。E2E 全部使用 Mock，不能当作模型质量结论。
- **没有新增 UI 库 / 字体 / CDN**；噪点为本地静态资源（约 37KB），未引入第三方图片。
- **Tooltip** 沿用原生 `title` 与焦点提示，没有为了展示页新增浮层组件；Table / Select 在应用内没有真实页面，展示页以原生控件 + token 展示。

---

## 8. 验收结论

两套体系共用一套组件契约与语义 token；FOLK TABOO 保持默认与原有观感，UNCANNY 提供完整的暗 / 亮两态、六个氛围效果、错位刻线印记与一致的交互反馈。四种组合均实际渲染、截图并跑通 E2E；`pnpm build`、`pnpm typecheck:e2e`、`pnpm test:e2e:critical` 与全量 E2E 全部通过。
