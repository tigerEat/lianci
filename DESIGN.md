# Design — 炼词
## 僵尸绿 · 东方幽冥

> 2026-12-06 更名为炼词；锁版只用中文名，不再配英文。视觉系统、token 与组件不变。下文「校样」指右栏与原稿对照的那一稿，不再指产品名。

模式：Operate。用户来完成一项任务；界面首先是工作产品，不是主题公园。

## Direction

**夜校台。** 白天用于校样的桌子，入夜后变成另一件东西：底面是墨绿近黑，表面是一层层尸绿，文字是骨白，动作是苔绿，封印是朱砂。原稿在左，校样在右；中间不再是普通的竖线，而是一条 1px 的**缝合线**（dashed seam），顶端压着一枚**印记**（圆十字 + 朱砂中心点）。

东方志怪与幽冥诡谲来自四个地方，且只来自这四个地方：

1. **色彩**：尸绿、铜锈、朱砂、符纸黄、骨白、墨绿黑。
2. **字体**：品牌与少量大标题用宋体（Songti/SimSun），界面与正文仍用系统无衬线；时间、Key 用等宽。
3. **签名动作**：印记 + 缝合线；成功时印记亮起、缝合线换成更亮的苔绿。
4. **密度与克制**：没有卡片、没有渐变、没有发光边框、没有符纸/灯笼/骷髅等道具插画。

不做：常见 SaaS 模板、科技渐变、荧光绿滥用、绿色霓虹描边、玻璃拟态、满屏绿色文字、把“东方”做成装饰纹样或 emoji。

**主题模式**：暗色是默认与签名；亮色是“尸白 / 符纸”日间变体，仍然属于同一个世界；另保留跟随系统。三者在设置与顶栏都可切换。

---

## 1. Primitive scales

### 1.1 尸绿 Zombie（主色阶）

低明度、中低饱和、带黄绿/橄榄偏移的苔绿，不是荧光绿。

| Step | Hex | 角色 |
| --- | --- | --- |
| 50 | `#edf2e2` | 极浅苔绿（少用） |
| 100 | `#d5e0c2` | 聚焦环 / 最高亮 |
| 200 | `#b9c99f` | 品牌文字 / 成功 / 当前项 / 链接 |
| 300 | `#9cb17f` | 次级高亮 |
| 400 | `#7e9463` | 图形强调 |
| 500 | `#647b4d` | 中间苔绿 |
| 600 | `#4e6a42` | **品牌核心 / 主按钮** |
| 700 | `#3d5535` | 主按钮 hover |
| 800 | `#2c4027` | 主按钮 active |
| 900 | `#1b2918` | 品牌软底 |
| 950 | `#101a0e` | 苔绿最暗 |

### 1.2 辅助色

| Step | Patina 铜锈 | Cinnabar 朱砂 | Talisman 符纸黄 | Bone 骨白 | Ink 墨绿黑 |
| --- | --- | --- | --- | --- | --- |
| 50 | `#e3ede9` | `#f7e4df` | `#f5ebd3` | `#f7f5eb` | `#edf0e8` |
| 100 | `#c4dad3` | `#efc6bd` | `#e9d7a9` | `#eceadf` | `#d3d9cd` |
| 200 | `#a2c0b7` | `#e3a598` | `#dabf81` | `#e2dfcf` | `#a9b5a2` |
| 300 | `#82a79b` | `#d2806f` | `#c9a45b` | `#c7c4b5` | `#7c8b75` |
| 400 | `#668d82` | `#bd6150` | `#b08a45` | `#aba897` | `#566750` |
| 500 | `#4e7268` | `#a63c2e` | `#916f34` | `#8e8b7c` | `#3a4a36` |
| 600 | `#3c5b53` | `#8c2f24` | `#725628` | `#6f6d61` | `#263326` |
| 700 | `#2c453f` | `#6e241c` | `#553f1d` | `#535249` | `#151d15` |
| 800 | `#1f312c` | `#4e1812` | `#372913` | `#3a3933` | `#101610` |
| 900 | `#14211d` | `#2e0e0a` | `#1d160a` | `#232320` | `#0a0d0a` |
| 950 | `#0b1411` | `#1a0705` | `#0f0b05` | `#121210` | `#070a07` |

---

## 2. Semantic — dark「幽冥」（默认）

| Token | Value | 角色 |
| --- | --- | --- |
| `--bg` | `#0a0d0a` | 页面最底层（墨绿黑） |
| `--surface` | `#101610` | 工作台 / 面板 / 历史栏 |
| `--surface-raised` | `#151d15` | 顶栏 / 抽屉 / 确认框 / 移动底栏 |
| `--surface-inset` | `#070a07` | 输入框、代码块等凹陷面 |
| `--scrim` | `rgb(3 5 3 / 0.78)` | 模态遮罩 |
| `--text-primary` | `#e2dfcf` | 正文（骨白） |
| `--text-secondary` | `#aba897` | 次级正文 |
| `--text-muted` | `#858a78` | 元信息 / 占位 / 说明 |
| `--text-disabled` | `#4f5549` | 禁用文字 |
| `--text-inverse` | `#0a0d0a` | 反色文字 |
| `--text-on-brand` | `#f2eddc` | 品牌按钮文字 |
| `--text-on-danger` | `#f7eae4` | 危险按钮文字 |
| `--border-subtle` | `#263326` | 最弱分隔 |
| `--border` | `#2a3627` | 默认边框 |
| `--border-strong` | `#46583a` | 强调边框 / 缝合线 |
| `--border-brand` | `#5c7549` | 品牌边框 / 成功缝合线 |
| `--focus-ring` | `#d5e0c2` | 聚焦环 |
| `--brand` | `#4e6a42` | 品牌核心：主按钮、选中段 |
| `--brand-hover` | `#3d5535` | 主按钮 hover（变深） |
| `--brand-active` | `#2c4027` | 主按钮 active |
| `--brand-soft` | `#1b2918` | 品牌软底 |
| `--brand-strong` | `#7e9463` | 图形强调（非文字） |
| `--brand-text` | `#b9c99f` | 品牌文字 / 链接 / 当前项 / 成功 |
| `--on-brand` | `#f2eddc` | 品牌底上的文字 |
| `--link` | `#b9c99f` | 文本链接 |
| `--link-hover` | `#d5e0c2` | 链接 hover |
| `--interactive-hover` | `rgb(226 223 207 / 0.05)` | 通用 hover |
| `--interactive-active` | `rgb(226 223 207 / 0.09)` | 通用按下 |
| `--interactive-selected` | `rgb(185 201 159 / 0.14)` | 当前历史项 / 选中 |
| `--selection-bg` | `rgb(185 201 159 / 0.28)` | 文本选区 |
| `--success` | `#b9c99f` | 成功（保存/复制/就绪） |
| `--success-soft` | `#1b2918` | 成功软底 |
| `--success-border` | `#5c7549` | 成功边框 |
| `--warning` | `#dabf81` | 警告（截断/存储） |
| `--warning-soft` | `#1d160a` | 警告软底 |
| `--warning-border` | `#725628` | 警告边框 |
| `--danger` | `#e08b7b` | 错误文字 / 图标 |
| `--danger-strong` | `#a63c2e` | 危险按钮底 |
| `--danger-soft` | `#2e0e0a` | 错误软底 |
| `--danger-border` | `#6e241c` | 错误边框 |
| `--info` | `#a2c0b7` | 信息（铜锈） |
| `--info-soft` | `#14211d` | 信息软底 |
| `--info-border` | `#3c5b53` | 信息边框 |
| `--action-primary-bg` | `#4e6a42` | 主按钮 |
| `--action-primary-bg-hover` | `#3d5535` | 主按钮 hover |
| `--action-primary-bg-active` | `#2c4027` | 主按钮 active |
| `--action-primary-text` | `#f2eddc` | 主按钮文字 |
| `--action-primary-disabled-bg` | `#070a07` | 主按钮禁用底 |
| `--action-primary-disabled-text` | `#4f5549` | 主按钮禁用文字 |
| `--action-primary-disabled-border` | `#2a3627` | 主按钮禁用边框 |
| `--action-danger-bg` | `#a63c2e` | 危险按钮 |
| `--action-danger-bg-hover` | `#ad4234` | 危险按钮 hover |
| `--action-danger-bg-active` | `#8c2f24` | 危险按钮 active |
| `--action-danger-text` | `#f7eae4` | 危险按钮文字 |
| `--seal-dot` | `#c25443` | 印记中心朱砂点 |
| `--seam` | `#46583a` | 缝合线 |
| `--seam-active` | `#5c7549` | 成功时的缝合线 |
| `--shadow` | `0 18px 50px rgb(0 0 0 / 0.55)` | 抽屉/对话框阴影 |

---

## 3. Semantic — light「尸白 / 符纸」

| Token | Value | 角色 |
| --- | --- | --- |
| `--bg` | `#e5e6da` | 日间骨白底 |
| `--surface` | `#f0f0e6` | 工作台 |
| `--surface-raised` | `#f8f7ef` | 顶栏 / 抽屉 |
| `--surface-inset` | `#dadccf` | 输入框凹陷面（淡苔） |
| `--text-primary` | `#171c15` | 正文（墨绿黑） |
| `--text-secondary` | `#3f4839` | 次级正文 |
| `--text-muted` | `#575f4c` | 元信息 |
| `--text-disabled` | `#9aa18e` | 禁用 |
| `--border-subtle` | `#d2d6c6` | 弱分隔 |
| `--border` | `#b9c0ae` | 默认边框 |
| `--border-strong` | `#8e9a82` | 强调 / 缝合线 |
| `--border-brand` | `#5c7648` | 品牌边框 |
| `--focus-ring` | `#2f4a2a` | 聚焦环 |
| `--brand` | `#3e5a35` | 品牌核心 |
| `--brand-hover` | `#324a2a` | 主按钮 hover |
| `--brand-active` | `#283c23` | 主按钮 active |
| `--brand-soft` | `#dde4d1` | 品牌软底 |
| `--brand-strong` | `#2e4527` | 图形强调 |
| `--brand-text` | `#3e5a35` | 品牌文字 / 链接 / 成功 |
| `--on-brand` | `#f3f0df` | 品牌底文字 |
| `--success` | `#3e5a35` | 成功 |
| `--warning` | `#7a5a1b` | 警告 |
| `--danger` | `#963326` | 错误文字 |
| `--danger-strong` | `#8a2c20` | 危险按钮底 |
| `--text-on-danger` | `#fbf3ee` | 危险按钮文字 |
| `--info` | `#2f5f57` | 信息（铜锈） |
| `--seal-dot` | `#963326` | 印记朱砂点 |
| `--seam` | `#8e9a82` | 缝合线 |
| `--seam-active` | `#5c7648` | 成功缝合线 |
| `--shadow` | `0 16px 40px rgb(30 38 24 / 0.18)` | 抽屉/对话框阴影 |

> 亮色是“尸白 / 符纸”的日间版本，不是第二套品牌。品牌、朱砂、缝合线与宋体保持一致。

---

## 4. 对比度（WCAG）

| 组合 | 比值 |
| --- | --- |
| 暗：`text-primary` / `surface` | 13.71:1 |
| 暗：`text-secondary` / `surface` | 7.76:1 |
| 暗：`text-muted` / `surface` | 5.16:1 |
| 暗：`text-muted` / `surface-inset` | 5.59:1 |
| 暗：`text-muted` / `surface-raised` | 4.85:1 |
| 暗：`brand-text` / `surface` | 10.42:1 |
| 暗：`on-brand` / `brand` | 5.17:1 |
| 暗：`on-brand` / `brand-hover` | 7.03:1 |
| 暗：`danger` / `surface` | 7.12:1 |
| 暗：`on-danger` / `danger-strong` | 5.40:1 |
| 暗：`warning` / `surface` | 10.27:1 |
| 暗：`info` / `surface` | 9.40:1 |
| 暗：`focus-ring` / `bg` | 14.21:1 |
| 亮：`text-primary` / `surface` | 15.09:1 |
| 亮：`text-muted` / `surface` | 5.82:1 |
| 亮：`text-muted` / `surface-inset` | 4.81:1 |
| 亮：`brand-text` / `surface` | 6.74:1 |
| 亮：`on-brand` / `brand` | 6.75:1 |
| 亮：`danger` / `surface` | 6.54:1 |
| 亮：`on-danger` / `danger-strong` | 7.78:1 |
| 亮：`warning` / `surface` | 5.54:1 |
| 亮：`focus-ring` / `surface` | 8.58:1 |

正文、占位、链接的最小值 ≥ 4.5:1；禁用文字不参与对比度门槛。聚焦环在所有底色上可见。

---

## 5. Typography

| 角色 | 字体 | 规格 |
| --- | --- | --- |
| 品牌中文 | `--font-display`（Songti / STSong / SimSun / Noto Serif CJK） | 16px / 500 / 0.02em（手机 13px） |
| 品牌英文 | `--font-mono` | 10px / 0.14em / uppercase |
| 空态与错误标题 | `--font-display` | 18px / 500 |
| 设置 / 确认标题 | `--font-display` | 17–18px / 500 |
| 界面标题 / 标签 | `--font-sans` | 13px / 600 |
| 正文 / 结果 | `--font-sans` | 15px / 1.65 |
| 控件 | `--font-sans` | 12–13px / 500–600 |
| 元信息 | `--font-sans` / `--font-mono` | 11px，tabular-nums |
| API Key / 时间 | `--font-mono` | 11–12px |

字体全部来自系统；不加载网络字体。宋体只用于品牌和少量大标题，界面控件与正文保持无衬线，避免“东方主题=全站书法字”的 costume。

---

## 6. Signature — 印记 + 缝合线

- **印记**：16×16 的圆 + 十字（注册标记的骨架），默认 `--brand-text` 苔绿；中心 1.2px 半径的朱砂点（`--seal-dot`）。出现位置：品牌、结果校样标记；历史项只保留圆十字，不点朱砂点，避免红点泛滥。空态/加载中的结果印记为 muted；成功时变 `--brand-text`，朱砂点亮起；错误时隐藏。
- **缝合线**：结果区左侧 28px 校样边距中的 1px **dashed** 竖线（浏览器原生 dash，不额外绘制条纹）。成功时换成 `--seam-active` 并 220ms 长出；手机端变成顶部分隔线。它是“原稿 / 复生稿”的边界，不是装饰边框。
- **动效**：印记 180ms 盖下；缝合线 220ms 画出；其他 120–220ms。`prefers-reduced-motion` 全部取消。没有页面加载编排、没有环境光晕、没有漂浮粒子。

---

## 7. Component application

| 区域 | Token 用法 |
| --- | --- |
| 页面 / App shell | `--bg` |
| 工作台 / 输入与结果面板 | `--surface`；1px `--border` 分隔 |
| 顶栏 / 设置抽屉 / 确认框 / 移动底栏 | `--surface-raised` |
| 输入框 / 代码块 / Key 字段 | `--surface-inset`；边框 `--border`；聚焦 `--border-strong` |
| 正文 / 结果 | `--text-primary` |
| 元信息 / 占位 / 说明 | `--text-muted` |
| 主按钮 | `--action-primary-*`；hover 变深；禁用 `--action-primary-disabled-*`（近黑凹陷 + muted 字） |
| 链接 / 当前历史项 / 成功 | `--link` / `--brand-text` / `--success` |
| 历史项 hover / 选中 | `--interactive-hover` / `--interactive-selected`；当前项印记 `--brand-text` |
| 错误 | `--danger` 文字；`--action-danger-*` 危险按钮；`--danger-soft` 软底 |
| 警告 / 截断 / 存储 | `--warning`；软底 `--warning-soft` |
| 状态点 | 就绪 `--brand-text`；Mock/降级 `--warning`；未配置 `--text-muted` |
| 聚焦 | `--focus-ring` 2px outline + 2px offset |
| 选区 / 光标 | `--selection-bg` / `--brand-text` |
| 滚动条 | `--border-strong` 拇指，轨道透明 |
| 遮罩 / 阴影 | `--scrim` / `--shadow`（仅覆盖层） |

层级：页面 `--bg` < 工作台 `--surface` < 顶栏/抽屉 `--surface-raised`；输入与代码块再下沉到 `--surface-inset`。不用卡片堆叠，层级靠 1px 线与四个明度层。

---

## 8. Avoid

- 荧光绿 / 霓虹绿（如 `#39ff14`）、高饱和绿大色块、绿色发光描边。
- 科技感渐变、玻璃拟态、满屏 aura/glow、渐变文字。
- 绿色正文低于 4.5:1；绿色底上再放绿字。
- 朱砂大面积使用：它只属于错误、危险按钮与印记中心点。
- 符纸、灯笼、云纹、骷髅、血迹、汉字壁纸等“东方道具”；宋体、印记、缝合线已经够了。
- 全站宋体 / 书法体；宋体只做品牌与大标题。
- 卡片网格、圆角大卡、硬偏移阴影。
- emoji 当图标。

---

## 9. Accessibility

- 正文/占位 ≥ 4.5:1；主按钮文字 ≥ 5.1:1；危险按钮文字 ≥ 5.4:1；聚焦环 ≥ 12:1。
- 状态不只靠色：错误有图标与文字；截断/存储有 `role=status`；结论文案。
- 原生 `<dialog>` 承载设置、历史、确认；Esc 关闭；背景滚动锁定；焦点环 2px。
- 键盘：`⌘/Ctrl + Enter` 优化；所有按钮可 Tab；历史项“打开 + 独立删除”不嵌套。
- 尊重 `prefers-reduced-motion`；亮色/暗色/系统三种模式。
- 暗色是默认签名，但亮色“尸白 / 符纸”完整可用，不是残废降级。

---

## 10. Implementation

- 唯一 token 源：`src/styles/tokens.css`。组件只消费语义 token（`--bg`、`--surface*`、`--text*`、`--border*`、`--brand*`、`--action-*`、`--success/warning/danger/info`、`--seal-dot`、`--seam*`），不直接使用 primitive。
- 字体：`--font-display` 仅用于品牌、空态/错误标题、设置/确认标题；正文与控件 `--font-sans`；时间/Key `--font-mono`。
- 主题：默认 `dark`；`proof.theme` 存 `light | dark | system`；`index.html` 内联脚本在首屏前设置 `data-theme` 与 `color-scheme`，避免闪烁。
- 签名：`BrandMark.vue` 的 `dot` 只给品牌与结果印记；`ResultPane.vue` 的 `.proof-margin::after` 是 dashed `--seam`。
- 组件与布局保持上一版（输入 / 结果 / 历史、设置抽屉、确认框、移动底栏）；本次是**视觉系统替换**，不是重新发明信息架构。
- 禁止在组件里硬编码十六进制颜色；新增颜色先进入 `tokens.css` 的 primitive + semantic 两层。

> 这套系统把“僵尸绿”做成低明度苔绿与磷光绿的两极，中间用墨绿黑、骨白、铜锈、朱砂拉出层次。它不靠绿色发光或中式道具制造气氛，而靠暗度、明度台阶、宋体的一点书卷气，以及印记/缝合线的两个动作。
