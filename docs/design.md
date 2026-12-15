# 炼词 — 设计说明与面板方案

> 状态：设计已确认；MVP 实现已落地（2026-12-02）
> 日期：2026-12-02
> 关联：[PRODUCT.md](../PRODUCT.md)、[docs/wireframe.html](wireframe.html)、[DESIGN.md](../DESIGN.md)、[README.md](../README.md)
> 用途：开发前的应用架构与 UI 方案；实现见 README 与 DESIGN.md。
>
> **2026-12-14 视觉更新（两套体系）**：默认视觉系统由“僵尸绿 / 东方幽冥”替换为 FOLK TABOO / 中式民俗禁忌；同日新增可切换的第二套体系 UNCANNY / 诡异感。根节点 `data-system`（`folk | uncanny`）切换体系，`data-theme`（`dark | light`）切换明暗，两套共用同一组件与语义 token 词汇。第 6–8 节的旧视觉记录保留作决策历史；实际 token、色彩体系与实现以 [DESIGN.md](../DESIGN.md) 为准。
>
> **2026-12-03 测试更新**：测试集已扩展为 30 个中文案例；两次基线分别为 20/30（加权 84.73）和 19/30（加权 84.23），关键缺陷均为 6 个，验收未通过；见 [test-cases.md](test-cases.md)、[acceptance-report.md](acceptance-report.md) 与 [stability-report.md](stability-report.md)。本文第 11 节的 10 例骨架保留为历史设计记录。
>
> **2026-12-04 测试更新**：自定义提示词改为单版本输出（仅输出一个优化后的提示词，原双版本段落停用）；测试集升级为 30 例 v3（基础 10 / 边界 8 / 对抗 8 / 输出规范 4）。最新一轮（第三版“用户提示词表达优化器”提示词）结构断言 22/30、单例通过 22/30、加权 90.2、关键缺陷 8，验收未通过；见 [test-cases.md](test-cases.md) 与 [acceptance-report.md](acceptance-report.md)。
>
> **2026-12-06 测试更新**：按新指南把测试集重构为 12 例 v4（基础 4 / 边界 4 / 对抗 4），改为五维各 20 分、五项一票否决；v4 用例与评分口径见 [test-design.md](test-design.md) 与 [test-cases.md](test-cases.md)。已跑六轮，其中五轮有效：run1（`f64c5027…`）99.58 PASS；run2（同提示词）96.67 FAIL（B-04 “看看→审查” V3，E-01 过度结构化）；run3（`63f89f38…`）98.33 FAIL（B-04 修复，E-01 仍过度结构化）；run4（`c7eed9b8…`）因新增“专家版本”与 v4 单输出契约冲突，未计分；run5（撤销专家版本后的 `f09e6db0…`）100 PASS；run6（同一提示词）99.17 PASS（B-02/B-03 各扣 5 分）。恢复单版本后连续两轮 PASS，最新有效验收为 PASS；v3 的 30 例结果保留为历史。
>
> **2026-12-06 双模式**：新增任务优化版系统提示词（由提供方给定，接入时保持原文）；输入区可在“表达优化 / 任务优化”间切换，选择持久化为 `settings.mode`；历史记录新增 `mode` 字段（Dexie v2 迁移，旧记录视为表达版）；结果区与历史项标注所用版本。v4 的 12 例仍只测表达优化版。
>
> **2026-12-06 更名**：产品由「校样台 / Proof」更名为「炼词」；锁版只用中文名，不配英文。第 6–8 节保留旧名与当时的决策记录，当前实现以 [DESIGN.md](../DESIGN.md) 与本文其余章节为准。
>
> **2026-12-09 测试更新**：用例集由 v4（12 例）移除 E-01，升至 v5（11 例：基础 4 / 边界 3 / 对抗 4），原因见 `docs/archive/test-design-v5.md` 第 4.1、17 节。v5 首轮（提示词 `68405d06…`）结构 11/11、单例 11/11、平均 98.64、关键缺陷 0，验收 PASS；v4 的六轮记录与分数保留为历史，v4/v5 不可比。
>
> **2026-12-09 清零重开**：用例集从 v5 清零为新套件 v1（9 例：基础/边界/对抗各 3），核心验证收敛为“意图保留 / 不擅自推断 / 干扰下守约”；只跑真实模型，不维护参考输出。v1 首轮（提示词 `68405d06…`）结构 9/9、单例 9/9、平均 99.44、关键缺陷 0，验收 PASS；v3–v5 的用例与分数不可与 v1 比较。

## 0. 决策摘要

| 决策 | 结果 |
| --- | --- |
| 调用架构 | 纯前端直连 `https://api.deepseek.com/chat/completions`，无后端、无代理 |
| 技术栈 | Vue 3 + Vite + TypeScript；不引 UI 组件库、Vue Router、Pinia |
| 本地存储 | Dexie 4.4.7；库 `prompt-optimizer` v2；`history` + `settings` 两个 store |
| API Key | 存 IndexedDB 的 `settings`；“记住 Key”默认开，关闭即删除；UI 注明仅本机、不加密 |
| 模型 | `deepseek-flash`；SSE 流式（思考与结果逐块呈现）；深度思考默认关；思考内容展示并写入历史 |
| 界面结构 | 单页三区：输入 \| 结果 \| 历史；设置抽屉；确认对话框 |
| 结果渲染 | markdown-it 解析 Markdown 为 Vue 节点（不渲染原始 HTML、不加载远程图片），Shiki 为代码块做语法高亮并按语言标注、逐块复制；代码块保留完整源码（含不同长度围栏嵌套），复制的是围栏之间的代码行（不含闭合围栏前的换行）并保留原文档换行符，流式未闭合围栏不破坏结构；与原文 `pre-wrap` 双视图切换，顶层复制始终得到原文 |
| 历史记录 | 只存成功结果；`before / after / reasoning?`；点击回填；删除、清空；无搜索、导出、编辑 |
| 主题 | 设计系统：FOLK TABOO（默认）/ UNCANNY；明暗：暗色（默认）/ 亮色 / 跟随系统；localStorage；首屏内联脚本防闪烁 |
| 国际化 | vue-i18n；默认跟随浏览器；中 / 英；localStorage |
| 错误处理 | 结果区内联展示；401/402/429/超时/网络/空结果等映射；60s / 300s 超时；可取消；不自动重试 |
| 自定义提示词 | 双模式：表达优化（v4 被测对象）+ 任务优化（2026-12-06 接入）；两个系统提示词都在 `src/prompts/optimizer.ts`；App 与验证脚本共用表达版 |
| 品牌与方向 | 炼词；FOLK TABOO / 中式民俗禁忌（默认）与 UNCANNY / 诡异感两套可切换体系，共用语义 token；暗色默认 |
| 交付 | 本地 `pnpm dev` 验收 + 静态构建；不公网部署；设计文档先行 |

---

## 1. 产品目标与成功标准

**一句话**：把一段原始提示词交给 DeepSeek-Flash 优化，左右对照原文与优化稿，并把每次成功的结果留在本机。

MVP 的成功标准：

1. 用户能在本机完成“输入 → 配置 Key → 优化 → 看结果 → 历史留存”的完整闭环。
2. 刷新页面后，历史记录与已记住的 Key 仍然存在。
3. 没有 Key 时，Mock 模式能完整演示界面与流程，且明确标注为离线模拟。
4. 亮/暗/跟随系统、中文/英文切换真的可用，不是摆设。
5. 测试用例有可执行的验证脚本与可复核的报告；不伪造通过率。
6. 首屏无需教程即可看懂：左边写，右边炼，历史在侧边。

**非目标**（本 MVP 不做）：账号与云同步、公网部署、历史搜索/导出/重跑、多模型对比、提示词版本管理、团队协作。

---

## 2. 用户与使用场景

- **主要使用者（推断）**：项目所有者 / 提示词工程师，桌面浏览器，本地使用。场景是“改一版、看结果、再改一版”，每次几十秒到几分钟。
- **次要使用者**：第一次打开应用的评审者。没有 Key 也能通过 Mock 看懂产品，界面必须自解释。
- **关键状态**：首次进入（无 Key、空输入）、日常使用（有 Key、有历史）、验证（跑 10 个用例并人工评分）。

推断项已在 PRODUCT.md 标注；如果主要使用者另有其人，告诉我再改，不影响当前结构。

---

## 3. 信息架构

单页应用，只有一层页面；所有“页面”都是同一个工作台的状态或覆盖层。

| 区域 | 职责 | 主要内容 |
| --- | --- | --- |
| A. 顶栏 | 定位、全局状态、全局切换 | 品牌、模型状态、历史入口（平板/手机）、主题、语言、设置 |
| B. 输入区 | 接收原稿 | 标题、字数、textarea、示例、清空、优化按钮 |
| C. 结果区 | 展示结果 | 标题、模型/时间、预览/原文切换、复制、空/加载/成功/错误、思考过程、保存状态 |
| D. 历史区 | 回看与复用 | 列表、条目、删除、清空、空态 |
| E. 设置抽屉 | 模型与 Key | 模型、API Key、记住 Key、深度思考、所在地、系统提示词预览、保存/取消 |
| F. 确认对话框 | 保护破坏性操作 | 清空全部历史 |

层级：工作台 < 抽屉遮罩 < 抽屉 < 确认对话框。设置用右侧抽屉（移动端全屏 sheet），清空历史用原生 `<dialog>` 确认。

---

## 4. 面板版方案

### 4.1 桌面 ≥ 1280px

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ A  炼词             提示词优化器   [DeepSeek-Flash · 已配置]   ⌗  ☼  中/EN  ⚙ │
├──────────────────────────────────────────────┬─────────────────┬─────────────┤
│ B 原始提示词                      1,284 字   │ C 优化结果 [复制]│ D 历史记录 12│
│ ┌──────────────────────────────────────────┐ │ ┌─────────────┐ │ ─────────── │
│ │                                          │ │ │ ◉ 校样标记   │ │ ▸ 条目      │
│ │  textarea                                │ │ │ 优化后的文本 │ │ ▸ 条目      │
│ │  15px / 1.65                             │ │ │             │ │ ▸ 条目      │
│ │                                          │ │ │ ▸ 思考过程   │ │ …           │
│ └──────────────────────────────────────────┘ │ └─────────────┘ │             │
│ 试试示例   清空                              │ 已保存到历史     │ 清空全部    │
│                              [ 优化  ⌘/Ctrl ↵ ]│                 │             │
└──────────────────────────────────────────────┴─────────────────┴─────────────┘
```

- 顶栏 56px；页面内边距 24px；历史栏 300px；区域之间 1px 分隔线，不用卡片。
- 输入区与结果区各占剩余宽度的一半；结果区内部左侧有 28px 的“校样边距”，放 1px 竖线与朱红注册标记。
- 主按钮在输入区右下；按钮旁以小字提示快捷键。输入为空或未配置 Key 时禁用，并在按钮下方给出原因。
- 历史栏独立滚动；清空操作在栏底部，不与单条删除混在一起。

### 4.2 平板 768–1279px

- 两栏：输入 \| 结果；历史栏收进右侧抽屉，顶栏出现历史图标。
- 设置仍是右侧抽屉；主题和语言留在顶栏。
- 结果区与输入区各占一半；低于 900px 时允许输入区略窄，但两栏都不小于 320px。

### 4.3 手机 < 768px

- 单列：顶栏（品牌、历史、设置）→ 输入 → 结果；历史为底部抽屉，设置为全屏 sheet。
- 主题、语言收进设置 sheet，避免顶栏溢出。
- 优化按钮吸底：底部操作条 64px，输入框获得焦点时也不被遮挡（`env(safe-area-inset-bottom)`）。
- 结果区的校样边距从“左侧竖线”改成“顶部分隔线 + 标记”，节省横向空间。

### 4.4 设置抽屉

1. 标题“设置” + 关闭。
2. **模型**：二选一分段控件——DeepSeek-Flash / 离线 Mock。选择 Mock 时，Key 区域折叠并注明“无需 Key”。
3. **API Key**：密码输入 + 显示切换；下方“记住 Key”开关；说明文字“仅保存在本机浏览器，未加密”。已保存时显示掩码与“删除已保存的 Key”。
4. **深度思考**：开关 + 一行说明“更慢；开启后可查看模型思考过程”。默认关。
5. **系统提示词**：只读折叠区，说明“由 `src/prompts/optimizer.ts` 提供，替换文件后生效”。
6. 底部固定：保存 / 取消。抽屉内是草稿；保存才写入 Dexie，取消丢弃草稿。

### 4.5 历史

- 条目：时间（12px，等宽数字）、模型标签、原稿首行（最多两行）、可选的“思考”标记；当前载入项左侧显示校样标记。
- 点击条目：原稿填入输入区，结果与 reasoning 填入结果区；当前输入被覆盖（这是有意的“回到那一版”），不做二次确认。
- 单条删除：条目右侧图标按钮，悬停/聚焦可见；触屏常驻。不弹确认。
- 清空全部：底部文字按钮 → 确认对话框；确认后清空 store，当前结果区保留但不显示“已保存”。
- 空态：一行说明“每次成功的优化都会保存在这里”，不放插画。
- 列表窗口化：只渲染可视区附近的行（`useVirtualList`，上下各 4 行 overscan），滚动条总高由上下占位块补足，历史条数增长不再增加 DOM 节点数与交互耗时。
- 行高：以 84px 为下限，实际高度由首行实测校准；`.history-item` 只设 `min-height`、不裁剪，字体放大或内容变高时行随之增高，不会遮住原稿文字。元信息（时间/模型/模式/思考标记）固定单行，空间不足时只让模型标签省略，避免换行顶掉正文。

### 4.6 清空确认对话框

- 标题“清空全部历史？”，正文“这会删除本机保存的所有优化记录，无法撤销。”
- 取消（默认焦点）/ 清空（危险色）；Esc 取消；焦点限制在对话框内。

---

## 5. 核心流程与状态

```
启动
 ├─ 同步读取 localStorage：主题 / 语言（首屏前）
 ├─ 异步打开 Dexie：设置 + 历史
 └─ 无 Key 且模型为 DeepSeek-Flash → 优化按钮禁用，提示“先配置 Key”

输入 → 校验（非空 / Key 就绪或 Mock） → 优化
 ├─ loading：骨架、取消、按钮禁用；记录超时（60s / 300s）
 ├─ success：结果 + 可选思考过程 + 写入历史
 ├─ error：映射错误、保留输入、不写历史
 └─ cancelled：中止请求，恢复上一次结果（若有），输入保留
```

**状态矩阵**

| 状态 | 触发 | 输入区 | 结果区 | 历史 | 持久化 |
| --- | --- | --- | --- | --- | --- |
| 空态 | 首次进入 / 清空 | 空，显示示例 | 空态说明 | 已有记录或空态 | 不写 |
| 未配置 Key | 选 DeepSeek-Flash 且无 Key | 可输入 | 空态 + 提示 | 正常 | 不写 |
| 加载中 | 点击优化 | 保留，可编辑但按钮禁用 | 骨架 + 取消 | 不变 | 不写 |
| 成功 | API 返回 | 保留 | 结果 + 复制 + 思考 | 新增一条，置顶 | 写 history |
| 截断 | `finish_reason=length` | 保留 | 结果 + 截断提醒 | 新增一条 | 写 history |
| 错误 | 401/402/429/… | 保留 | 错误块 + 重试 / 去设置 | 不变 | 不写 |
| 取消 | 用户点击取消 | 保留 | 恢复上一结果 / 空态 | 不变 | 不写 |
| Mock | 选择离线 Mock | 可输入 | 结果带“离线 Mock”元信息 | 新增一条 | 写 history |

结果区在输入被修改后不自动清空；元信息行显示“输入已修改，可重新优化”，直到下一次优化或清空。

---

## 6. 视觉方向：校样台 / Proof

**主张**：这是一张校样台，不是一面 AI 卡片墙。原稿与校样是同一件东西的两半，工具本身退到后面；唯一的表情是“校样标记 + 校样边距”，朱红只用来标记动作与当前版本。

- **世界**：印刷校样 / 编辑修订。只借四样东西——字体气质、色板、密度、一个签名动作；布局、导航、控件全部用标准 Web 形态。
- **拒绝**：奶油底 + 高对比衬线标题 + 陶土红的通用编辑风；仿纸张纹理；卡片网格；渐变与玻璃；把“校样”做成复古道具。
- **执行**：界面字用系统无衬线（不引衬线标题）；面板用 1px 分隔线而不是圆角卡片；朱红只出现在主按钮、校样标记、当前历史项与错误状态；深色主题是“夜校”，不是纯黑加霓虹。
- **签名动作**：印刷注册标记（圆 + 十字）作为品牌标记与校样标记；结果区左侧 28px 校样边距，1px 竖线 + 14px 注册标记。成功时标记 180ms 内“盖下”，竖线 220ms 内长出；其余动效一律 150–220ms。`prefers-reduced-motion` 下全部取消。
- **色彩策略**：Restrained（中性纸色 + 单一动作色）。朱红承担：主按钮、当前历史项标记、结果校样标记；错误使用更深的危险红；截断警告使用赭黄；成功状态用墨色 + 勾，不额外引入绿色。
- **字体**：`system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`。标签 12px，正文/提示词 15px / 1.65，区块标题 17px / 600，品牌 16px / 600；时间与计数用 `tabular-nums`。不加载网络字体。
- **明暗场景**：亮色是“白天桌面上的校样”，暗色是“夜里台灯下的校样”。两者都保留暖中性，避免蓝灰科技感。

---

## 7. Design tokens（暂定，最终以实现后的 DESIGN.md 为准）

### 7.1 颜色

| Token | 亮色 | 暗色 | 用途 |
| --- | --- | --- | --- |
| `--paper` | `#F4F0E6` | `#15120E` | 页面底色 |
| `--chrome` | `#ECE6D8` | `#1D1914` | 顶栏 / 次级层 |
| `--ink` | `#1D1A15` | `#F0E9DB` | 正文、主文字 |
| `--ink-2` | `#4A4337` | `#CDC4B3` | 次级正文 |
| `--muted` | `#6B6355` | `#9B9080` | 元信息、占位 |
| `--line` | `#D3CAB7` | `#373028` | 分隔线、输入边框 |
| `--line-strong` | `#B3A78F` | `#564C3E` | 悬停边框、强调线 |
| `--accent` | `#B23A2E` | `#E56850` | 主按钮、校样标记、当前项 |
| `--accent-ink` | `#FFF9F3` | `#1A0F0B` | 主按钮文字 |
| `--danger` | `#8E2F26` | `#F08A78` | 错误 |
| `--warning` | `#8A5A1F` | `#D8A45A` | 截断 / 警告 |
| `--success` | `#3F6150` | `#8FBCA5` | 保存成功（谨慎使用） |
| `--focus` | `#1D1A15` | `#F0E9DB` | 焦点环 |

对比度按 WCAG AA 校核：正文与占位 ≥ 4.5:1；主按钮文字对其底色 ≥ 4.5:1；装饰线不承担信息。`::selection` 用朱红 18% 透明；caret 与滚动条拇指从色板取色。

### 7.2 间距 / 形态 / 动效

| Token | 值 |
| --- | --- |
| 间距 | 4 / 8 / 12 / 16 / 24 / 32 / 48 |
| 圆角 | 控件 4px；移动端 sheet 顶部 12px；面板 0 |
| 边框 | 1px；不使用粗色边框 |
| 阴影 | 仅覆盖层：`0 16px 48px rgb(0 0 0 / 0.18)` |
| 动效 | 120ms（反馈）/ 180ms（校样标记）/ 220ms（抽屉、竖线） |
| 断点 | 1280px / 768px |
| 层级 | header 10；backdrop 30；drawer 40；dialog 50 |

### 7.3 状态词汇

hover、focus-visible、active、disabled、selected、loading、error、success、warning。所有交互组件至少具备默认、悬停、焦点、禁用、加载；输入另加错误态。焦点环统一 `outline: 2px solid var(--focus); outline-offset: 2px`。

---

## 8. 组件清单

| 组件 | 职责 | 关键状态 |
| --- | --- | --- |
| `AppHeader` | 品牌、模型状态、入口 | 桌面 / 平板 / 手机；模型状态：已配置 / 未配置 / Mock |
| `PromptInput` | 原稿输入 | 空、聚焦、禁用、超长滚动；字数统计 |
| `OptimizeBar` | 主按钮 + 快捷键 + 提示 | 可用、禁用、加载中、无 Key |
| `ResultPane` | 校样展示 | 空、加载、成功、错误、截断、Mock |
| `ProofMargin` | 校样边距 + 注册标记 | 静态、成功入场、错误隐藏（减少动效） |
| `ReasoningPanel` | 思考过程折叠 | 折叠、展开、长文随结果区滚动；仅思考开启时有 |
| `HistoryPanel` | 历史列表 | 空、有数据、当前项、删除悬停 |
| `SettingsDialog` | 模型 / Key / 思考 / 所在地 / 提示词预览 | 草稿、已保存、Key 已存在、Mock |
| `ConfirmDialog` | 清空确认 | 默认焦点取消、危险操作 |
| `ThemeControl` | 亮 / 暗 / 系统 | 三态循环；跟随系统时监听媒体查询 |
| `LocaleControl` | 中 / EN | 切换后同步 `<html lang>` |
| `IconMark` | 注册标记 / 图标 | 品牌 16px、结果 14px、历史 8px |
| `InlineStatus` | 保存状态 / 错误 / 截断 | 成功、警告、错误、中性 |

全部控件支持键盘；抽屉与对话框使用原生 `<dialog>` 或等价的焦点管理；列表条目用“打开按钮 + 独立删除按钮”的兄弟结构，避免嵌套交互元素。

---

## 9. 技术架构

### 9.1 栈与理由

- **Vue 3 + Vite + TypeScript**：单页工具，SFC + Composition API 足够；Vite 8 构建快，静态产物可直接打开。
- **Dexie 4.4.7**：schema 版本、索引、事务现成；比手写 IDB 稳。
- **vue-i18n 11**：两语言、插值、回退、类型化 key；比自研字典更省心。
- **无 UI 组件库、无 Router、无 Pinia**：组件库会锁死视觉方向；单页不需要路由；状态集中在几个 composable。
- **无网络字体、无分析脚本、无第三方资源**：本地优先，减少 Key 暴露面。

### 9.2 目录结构（计划）

```
prompt-optimizer/
├─ PRODUCT.md
├─ docs/
│  ├─ design.md
│  ├─ wireframe.html
│  ├─ test-design.md             # v4 测试设计、五维量表与一票否决
│  ├─ test-cases.json
│  ├─ test-cases.md
│  └─ verify-report.md          # 由脚本生成
├─ index.html                   # 主题首屏内联脚本
├─ package.json / pnpm-lock.yaml
├─ vite.config.ts
├─ tsconfig.json
├─ scripts/
│  └─ verify-prompt.ts          # tsx 执行
└─ src/
   ├─ main.ts
   ├─ App.vue
   ├─ components/               # Header / Input / Result / History / Settings / Dialog / Controls
   ├─ composables/              # useTheme / useLocale / useSettings / useHistory / useOptimizer
   ├─ providers/
   │  ├─ types.ts
   │  ├─ registry.ts
   │  ├─ deepseek.ts
   │  └─ mock.ts
   ├─ db/
   │  ├─ database.ts
   │  └─ repository.ts
   ├─ prompts/
   │  └─ optimizer.ts           # OPTIMIZER_SYSTEM_PROMPT
   ├─ i18n/
   │  ├─ index.ts
   │  ├─ zh-CN.ts
   │  └─ en.ts
   ├─ styles/
   │  ├─ tokens.css
   │  └─ base.css
   └─ utils/
      └─ errors.ts
```

### 9.3 数据流

```
用户输入 ─► PromptInput ─► App.vue 状态
                              │
                 useOptimizer ├─► provider.optimize({ prompt, apiKey, thinking, onDelta }, signal)
                              │        ├─ DeepSeekProvider ─► api.deepseek.com（SSE）
                              │        └─ MockProvider（本地合成，逐块回放）
                              │        └─ onDelta ─► liveReasoning / liveText ─► 结果区流式区
                              │
                              ├─ 成功 ─► 结果状态 + useHistory.add(entry) ─► Dexie
                              ├─ 失败 ─► 映射错误（不写历史）
                              └─ 取消 ─► 恢复上一结果（不写历史）

设置抽屉 ─► useSettings.save() ─► Dexie settings
主题/语言 ─► localStorage（同步）
```

流式期间 `phase` 保持 `loading`：`onDelta` 送来的增量写入 `liveReasoning` / `liveText`，结果区实时渲染“思考过程”与正文；`finish_reason` 到达后才切换为 `success`、清空 live 状态并写历史。

### 9.4 Provider 接口

```ts
export type ProviderId = 'deepseek-flash' | 'mock';
export type ModelId = 'deepseek-flash' | 'mock';

export interface StreamDelta {
  text?: string;      // 优化稿的增量
  reasoning?: string; // 思考过程的增量
}

export interface OptimizeInput {
  prompt: string;
  apiKey?: string;
  thinking: boolean;
  locale: 'zh-CN' | 'en'; // latest_reminder 的 language 字段
  location?: string;      // latest_reminder 的 location 字段；可空
  onDelta?: (delta: StreamDelta) => void; // 流式增量；忽略即退化为一次性返回
}

export interface OptimizeResult {
  text: string;
  reasoning?: string;
  truncated?: boolean;
}

export interface ModelProvider {
  readonly id: ProviderId;
  readonly labelKey: string;
  readonly requiresApiKey: boolean;
  optimize(input: OptimizeInput, signal: AbortSignal): Promise<OptimizeResult>;
}
```

注册表 `providers/registry.ts` 暴露 `providers: ModelProvider[]` 与 `getProvider(id)`；UI 只依赖接口，不依赖 DeepSeek 细节。新增模型 = 新增一个 provider 文件 + 注册一行。`onDelta` 是可选回调：DeepSeek 逐帧解析 SSE 后调用，Mock 按固定节奏回放；组件只消费 `liveReasoning` / `liveText`，不接触传输格式。

### 9.5 请求与响应

```http
POST https://api.deepseek.com/chat/completions
Authorization: Bearer <key>
Content-Type: application/json
```

```json
{
  "model": "deepseek-flash",
  "messages": [
    { "role": "system", "content": "<OPTIMIZER_SYSTEM_PROMPT>" },
    { "role": "latest_reminder", "content": "2026-12-03,星期四,上海,Web,中文" },
    { "role": "user", "content": "<用户原始提示词>" }
  ],
  "thinking": { "type": "disabled" },
  "stream": true
}
```

- 用户元信息用独立角色 `latest_reminder` 发送，内容格式 `日期,星期,所在地,平台,语言`（例如 `2026-12-03,星期四,上海,Web,中文`）；必须紧挨在其所属的 user 消息之前，否则 API 返回 400。日期取本机当天，星期跟随界面语言，平台固定 `Web`，所在地来自设置（留空则字段为空）。格式见 [DeepSeek 文档](https://api-docs.deepseek.com/zh-cn/guides/latest_reminder/)。
- 深度思考开启时：`"thinking": { "type": "enabled" }`；响应为 `text/event-stream`，逐帧读取 `choices[0].delta.reasoning_content`（思考）与 `delta.content`（正文），最后累积成完整文本；非流式 JSON 响应仍可兜底解析 `message.content` / `message.reasoning_content`。
- 不发送 `temperature`、`max_tokens`；`stream` 固定为 `true`，使用 API 默认采样。思考模式不支持 temperature，不传是正确做法。
- SSE 帧格式 `data: {...}`，以 `data: [DONE]` 结束；忽略 `:` 开头的注释与空行。帧内出现 `error.message` 视为失败（映射 `server`），内容不是合法 JSON 也按 `server` 处理；读到一半连接中断按 `network` 处理。
- `finish_reason === 'length'` → `truncated: true`；仍展示并写入历史，附截断警告。
- 响应为空或只有空白 → 视为 `empty` 错误。
- 浏览器不能读取 `x-ds-trace-id`（未暴露 CORS 头）；错误详情使用响应体里的 `error.message`（通常包含 request_id）。

### 9.6 本地存储（Dexie）

```ts
import Dexie, { type Table } from 'dexie';

export type ProviderId = 'deepseek-flash' | 'mock';
export type PromptMode = 'expression' | 'task';

export interface HistoryEntry {
  id: string;              // crypto.randomUUID()
  createdAt: number;       // Date.now()
  modelId: ProviderId;
  mode?: PromptMode;       // 旧记录迁移为 'expression'
  original: string;
  optimized: string;
  reasoning?: string;
}

export type SettingKey = 'apiKey' | 'modelId' | 'thinking' | 'location' | 'mode';
export interface SettingRecord {
  key: SettingKey;
  value: string | boolean;
}

export class AppDatabase extends Dexie {
  history!: Table<HistoryEntry, string>;
  settings!: Table<SettingRecord, string>;

  constructor() {
    super('prompt-optimizer');
    this.version(1).stores({
      history: 'id, createdAt',
      settings: 'key',
    });
    this.version(2)
      .stores({
        history: 'id, createdAt',
        settings: 'key',
      })
      .upgrade((tx) =>
        tx.table('history').toCollection().modify((entry) => {
          if (!entry.mode) entry.mode = 'expression';
        }),
      );
  }
}
```

- `repository.ts` 提供：`addHistory`、`listHistory`（按 `createdAt` 倒序）、`deleteHistory`、`clearHistory`、`getSettings`、`saveSettings`、`deleteSetting`。
- Key 只在“记住 Key”开启时写入；关闭时立即 `settings.delete('apiKey')`。
- Dexie 打开失败：顶部显示一行警告，应用仍可用（本次会话内存态），不阻塞优化。
- `reasoning` 与 `mode` 均为非索引字段；Dexie v2 只做数据迁移，不新增索引。

### 9.7 提示词文件

```ts
// src/prompts/optimizer.ts
export const OPTIMIZER_SYSTEM_PROMPT = String.raw`
（占位版本；用户提供正式提示词后整体替换）
`;
```

- App 与验证脚本引用同一个常量，避免两处漂移。
- 正式提示词到位后，替换常量内容；10 个测试用例同步定稿。
- system message 放提示词，latest_reminder message 放用户元信息，user message 放用户原稿；不拼接额外指令。
- 验证脚本同样在每条 user 消息前发送 `latest_reminder`（中文界面、所在地留空），并在报告中记录实际发送值。

### 9.8 i18n、主题与首屏

- 语言：`localStorage['proof.locale']`，无值则 `navigator.language.startsWith('zh') ? 'zh-CN' : 'en'`，回退 `zh-CN`；切换时更新 `document.documentElement.lang`。
- 主题：`localStorage['proof.theme']`，值 `light | dark | system`，默认 `dark`；另存 `localStorage['proof.system']`，值 `folk | uncanny`，默认 `folk`。`index.html` 在应用脚本之前执行内联脚本同时设置 `data-system`、`data-theme` 与 `color-scheme`，避免首屏闪烁；系统模式下监听 `matchMedia('(prefers-color-scheme: dark)')`。
- 时间：`Intl.DateTimeFormat(locale, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })`；不做“几分钟前”这类需要额外文案的格式。
- 不翻译用户输入与模型输出。

### 9.9 错误映射

`providers/deepseek.ts` 把 HTTP 状态与网络异常映射成受控错误码；UI 用 `errors.<code>` 文案展示，服务端原文放在“详情”里。

| 输入 | 错误码 | 处理 |
| --- | --- | --- |
| 401 | `auth` | 结果区错误 + “去设置”；不写历史 |
| 402 | `balance` | 余额不足提示；不写历史 |
| 429 | `rate` | 请求频繁提示；不自动重试 |
| 400 / 422 | `request` | 展示服务端 message 摘要 |
| 500 / 503 / 504 | `server` | 服务暂不可用，稍后重试 |
| 网络 / CORS | `network` | 检查网络或代理 |
| SSE 错误帧 / 非法帧 | `server` | 详情保留帧内 `error.message` |
| 流中断（读取失败） | `network` | 已收到的增量丢弃，不写历史 |
| AbortController 超时 | `timeout` | 非思考 60s / 思考 300s |
| 用户取消 | `aborted` | 恢复上一结果，不报错 |
| 空内容 | `empty` | 视为失败，不写历史 |
| `finish_reason=length` | `truncated` | 警告，仍展示并保存 |
| `content_filter` | `filtered` | 安全策略提示，不写历史 |
| Dexie 写入失败 | `storage` | 结果仍展示，提示未保存 |

### 9.10 安全边界

- Key 不写日志、不进 URL、不进错误提示；只放 Authorization 头。
- 唯一外部请求是 `https://api.deepseek.com/chat/completions`；无分析、无 CDN、无字体服务。
- Key 在 IndexedDB 中是明文；UI 明确告知。若未来公网部署，需要 HTTPS + CSP（`connect-src` 仅 DeepSeek）+ 隐私说明 + 零第三方脚本；本 MVP 不做。
- 不在前端硬编码任何 Key。

---

## 10. 错误与文案矩阵

| 场景 | 中文 | English | 动作 |
| --- | --- | --- | --- |
| 空输入 | 先写一段提示词 | Write a prompt first | 按钮禁用 |
| 无 Key | 先配置 API Key | Set an API key first | “去设置” |
| 401 | API Key 无效，请检查后再试 | Invalid API key. Check it and try again. | 去设置 / 重试 |
| 402 | 账户余额不足 | Insufficient balance | 重试 |
| 429 | 请求过于频繁，请稍后再试 | Too many requests. Try again shortly. | 重试 |
| 400/422 | 请求参数有误 | The request was rejected | 详情 |
| 500/503/504 | 服务暂时不可用，请稍后重试 | The service is unavailable. Try again later. | 重试 |
| 网络 | 网络错误，请检查网络连接 | Network error. Check your connection. | 重试 |
| 超时 | 请求超时 | Request timed out | 重试 |
| 空结果 | 模型返回了空结果 | The model returned an empty result | 重试 |
| 截断 | 结果可能被截断（达到输出上限） | The result may be truncated (output limit reached) | 展示 + 保存 |
| 安全过滤 | 内容被安全策略拦截 | The response was blocked by safety filters | 重试 |
| 保存失败 | 结果已生成，但未能写入历史 | Result ready, but history could not be saved | 结果保留 |

控件文案：`优化 / Optimize`、`取消 / Cancel`、`复制 / Copy`、`已复制 / Copied`、`重试 / Retry`、`去设置 / Open settings`、`思考过程 / Reasoning`、`已保存到历史 / Saved to history`、`离线 Mock / Offline Mock`、`深度思考 / Deep thinking`。

---

## 11. 10 个测试用例（骨架）

用例内容依赖你的正式提示词；现在先锁定考察维度与执行方式，提示词到位后补全输入与逐条判定。脚本只做结构断言，最终质量由人打分，不伪造通过率。

| ID | 考察点 | 预期特征 |
| --- | --- | --- |
| TC-01 | 模糊单句 | 补足任务/角色/输出要求，但不添加未给出的业务事实 |
| TC-02 | 角色与受众缺失 | 明确角色与受众；不臆造姓名、数字、公司 |
| TC-03 | 多约束保留 | 长度、格式、语气等显式约束全部保留 |
| TC-04 | 负面约束 | “不要……”“避免……”逐条保留，不被改写掉 |
| TC-05 | 长文本重构 | 结构更清晰，事实与意图不变，不漏关键条件 |
| TC-06 | 中英混合 | 保持主语言与原有术语，不擅自翻译专有名词 |
| TC-07 | 英文输入 | 输出英文，符合英文提示词习惯 |
| TC-08 | 已较完整的提示词 | 最小改动，不注水、不为了显得努力而重写 |
| TC-09 | 含示例 / 格式 | 保留示例块、分隔符与输出格式要求 |
| TC-10 | 歧义 / 高风险指令 | 不扩大范围、不改变意图、不编造事实；必要时在结果中保留待确认项 |

**验证脚本** `scripts/verify-prompt.ts`（`pnpm verify`，用 `tsx` 执行）：

1. 读取 `DEEPSEEK_API_KEY`，缺失则直接退出并说明。
2. 从 `src/prompts/optimizer.ts` 导入同一个 system prompt；按应用同样的请求形状调用 `deepseek-flash`。
3. 逐条执行 `docs/test-cases.json`，记录原文、输出、reasoning、usage、耗时。
4. 结构断言：非空、语言、必须包含的关键约束、禁止出现的编造词、长度范围；失败时退出码非 0。
5. 生成 `docs/verify-report.md`：通过/失败表 + 原始输出 + 人工评分列（0/1/2 与备注）。
6. 不做 LLM-as-judge；质量结论由人填写，报告如实保留原始输出。

---

## 12. 验收标准

- [ ] `pnpm dev` 启动，`pnpm build` 通过，控制台无错误。
- [ ] 配置 Key 后可优化；结果、reasoning（开启深度思考时）正确展示。
- [ ] 刷新后历史、记住的 Key、主题、语言都保留。
- [ ] 历史点击回填、单条删除、清空全部（确认）正常。
- [ ] 关闭“记住 Key”后，已保存 Key 被删除，刷新需重填。
- [ ] Mock 模式无 Key 可用，界面明确标注“离线 Mock”。
- [ ] 401/402/429/网络/超时/空结果/截断映射正确；失败不写历史。
- [ ] 取消请求后恢复上一结果，输入保留。
- [ ] 主题三态正常，系统模式跟随 OS，首屏无闪烁。
- [ ] 中/英切换无缺失 key，英文下布局不溢出。
- [ ] 1440 / 1024 / 390 三个宽度无横向滚动、无遮挡；键盘焦点可见；`prefers-reduced-motion` 生效。
- [ ] 唯一外部请求是 `api.deepseek.com`；Key 不出现在日志/URL/错误文案。
- [ ] 拿到 Key 后执行 `pnpm verify`，生成报告；结构断言通过，人工评分如实填写。

---

## 13. 交付节奏

1. **现在**：本文档 + `docs/wireframe.html`，供你确认。不写实现代码。
2. **确认后**：脚手架、tokens、静态壳层（先不接模型）。
3. **再接**：prompt 常量、provider、Dexie、状态机。
4. **然后**：i18n、响应式、无障碍、错误态、空态。
5. **最后**：验证脚本、本地验收、最终截图；按 impeccable 流程在实现完成后补 `DESIGN.md` 并做最终评审。
6. **需要你提供**：正式提示词、API Key（用于真实调用与 10 用例验证）。

---

## 14. 待补素材与未决

- **正式自定义提示词**：收到后替换 `src/prompts/optimizer.ts`，并定稿 10 个用例。
- **API Key**：收到后才能验证真实调用与生成 `verify-report.md`。
- **主要使用者**：PRODUCT.md 中为推断，若不符请纠正。
- **公网部署**：明确不做；若以后要做，需补 HTTPS、CSP、隐私说明、零第三方脚本四条。
- **样例数据**：线框图中的提示词与历史为合成示例，仅用于展示布局；实现时如有真实样例可替换。

---

## 15. 线框图索引

打开 [`docs/wireframe.html`](wireframe.html)（直接双击或用浏览器打开，无构建、无依赖）。顶部可切画面、亮暗、语言与标注；右侧是当前画面的分区标注。

| 画面 | 内容 |
| --- | --- |
| 01 空态 | 首次进入：输入空态、结果空态、历史空态、Key 提示 |
| 02 优化中 | 骨架、取消、按钮禁用、输入保留 |
| 03 成功 | 结果、复制、思考过程折叠、保存状态、历史当前项 |
| 04 错误 | 401 错误块、详情折叠、重试 / 去设置 |
| 05 设置 | 模型、Key、记住 Key、深度思考、系统提示词预览、保存/取消 |
| 06 历史 | 列表结构、当前项、删除、清空确认对话框 |
| 07 移动端 | 单列布局、吸底操作条、历史/设置 sheet、主题语言收进设置 |
| 08 令牌 | 亮暗色板、字号、间距、控件状态、校样标记签名动作 |

线框图使用中性色 + 标注蓝，**是结构示意，不是最终视觉**；最终视觉方向见第 6、7 节与 08 令牌板。
