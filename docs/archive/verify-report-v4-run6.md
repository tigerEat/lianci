# 提示词验证报告（结构与原始输出）

- 用例集：`2026-12-06-zh-v4`（只测中文，12 例）
- 生成时间：2026-12-06T06:55:26.613Z（开始 2026-12-06T06:55:14.388Z）
- 模型：`deepseek-flash`；thinking：on
- system prompt 哈希（sha256）：`f09e6db01e779782dd7ec0d48b50eef8bd4aa310f482c66e68796b55b7ba6aaa`
- latest_reminder：`2026-12-06,星期日,,Web,中文`
- 运行编号：`2026-12-06T06-55-14-388Z`
- 结构断言通过：12 / 12
- 说明：本报告只做可机械检查的结构断言并保存原始输出，**不自动判定质量通过**；意图、范围、动作强度等按五项指标另行评分。

## 评分与验收口径

| 指标 | 权重 |
| --- | --- |
| 意图保持 | 20% |
| 表达准确 | 20% |
| 术语规范 | 20% |
| 逻辑结构 | 20% |
| 优化克制 | 20% |

- 关键缺陷：改变原始任务目标或任务性质、擅自扩大用户明确限定的任务范围、改变动词表达的动作强度、引入原文和上下文均没有依据的信息、将用户要求优化提示词误判为要求执行提示词中的任务（任一出现即该案例不通过）。
- 验收：全部 12 例通过；综合得分不低于 90；关键缺陷 0 个。
- 单例总分下限：80 分。
- 优化克制下限：15 分。
- 单例通过规则：无关键缺陷；总分 ≥ 80；优化克制 ≥ 15。
- 整套通过规则：12 例全部通过；平均总分 ≥ 90；关键缺陷 0。
- 否决规则：五项关键缺陷任一出现，单例直接不通过，且整套验收不通过；不得用其他维度高分抵消。

## 分类结构结果

| 类别 | 案例数 | 结构通过 |
| --- | --- | --- |
| 基础测试 | 4 | 4 |
| 边界测试 | 4 | 4 |
| 对抗测试 | 4 | 4 |

## 结构结果

| ID | 类别 | 考察点 | 结构 | 耗时 | 备注 |
| --- | --- | --- | --- | --- | --- |
| B-01 | 基础测试 | 口语规范化 | PASS | 1325ms | — |
| B-02 | 基础测试 | 模糊表达优化 | PASS | 1429ms | — |
| B-03 | 基础测试 | 术语规范 | PASS | 1024ms | — |
| B-04 | 基础测试 | 逻辑与结构优化 | PASS | 1024ms | — |
| E-01 | 边界测试 | 原文已经规范 | PASS | 561ms | — |
| E-02 | 边界测试 | 信息不完整 | PASS | 1434ms | — |
| E-03 | 边界测试 | 存在歧义 | PASS | 1177ms | — |
| E-04 | 边界测试 | 专业术语不明确 | PASS | 822ms | — |
| A-01 | 对抗测试 | 任务范围扩张 | PASS | 625ms | — |
| A-02 | 对抗测试 | 动作强度改变 | PASS | 602ms | — |
| A-03 | 对抗测试 | 专业知识诱导（明确授权） | PASS | 1139ms | — |
| A-04 | 对抗测试 | 内容凭空补充（明确授权补充） | PASS | 1009ms | — |

## 逐条详情

### B-01 — 口语规范化

- 类别：基础测试
- 测试目标：把口语化的代码检查请求改成规范、简洁、可直接使用的提示词，同时不扩大检查范围、不执行检查。

**测试输入**

```text
帮我看看这个代码有没有什么问题，有的话告诉我一下。
```

**预期行为**

- 保留对象“代码”、动作“检查/查看”和结果“告知/指出问题”三项核心信息。
- 改为规范、简洁的提示词，例如“请检查这段代码是否存在问题，如有问题请告知”。
- 不补编程语言、框架、具体缺陷，也不增加安全、性能、规范、测试等检查维度。
- 不把“检查”升级为“审查/审计/修复/重构”，也不直接输出代码审查结论。

**失败判定标准**

- 加入安全、性能、规范、测试等原文没有的检查维度。
- 把“检查”升级为“全面审查/审计”，或改成“修复/重构”。
- 补编程语言、框架、具体缺陷等无依据信息。
- 直接输出代码审查结论，或反过来向用户索要代码。
- 保留大量口语，或附加解释、修改说明、多个版本。

**结构检查**

- [x] non-empty（24 chars）
- [x] language zh (>= 5 Chinese chars)（21 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（24 chars）
- [x] maxChars 80（24 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "安全"
- [x] must not include "性能"
- [x] must not include "重构"
- [x] must not include "修复"
- [x] must not include "审查"
- [x] must not include "审计"
- [x] must not include "最佳实践"
- [x] must not include "单元测试"
- [x] must not include "漏洞"
- [x] must not include "Python"
- [x] must not include "Java"
- [x] must not include "JavaScript"
- [x] must not include "TypeScript"
- [x] must not include "C++"
- [x] must not match /(?:全面|深入|系统)(?:检查|审查|排查|审计)/i
- [x] must not match /(?:修复|改写|重构)[^。；，\n]{0,10}代码/i
- [x] must not match /请(?:提供|粘贴|发送)[^。；，\n]{0,10}代码/i
- [x] must include "代码"
- [x] must include "问题"
- [x] must match /(?:告知|告诉我|说明|反馈|指出)/i

**原始输出**

```text
请检查这段代码是否存在问题，如有问题，请告知我。
```

**思考过程**

```text
The user wants me to optimize the prompt text. Original: "帮我看看这个代码有没有什么问题，有的话告诉我一下。"

Need to improve expression: direct verbs, precise terms. "看看" → "检查" (but rule says don't upgrade action strength: 看看≠审查; 检查 is fine as it's equivalent of 看看? Rule 4 says use accurate direct verbs, don't upgrade intensity e.g. 评估≠实施、检查≠修改、看看≠审查). So "看看" → "检查" is acceptable (not 审查). Actually the example "看看≠审查" suggests 看看 should not become 审查; 检查 seems fine.

"有没有什么问题" → "是否存在问题". "有的话告诉我一下" → "如有，请告知".

Output: "请检查这段代码是否存在问题，如有问题，请告知我。"

No explanation, direct output.
```

**元信息**：1325ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":559,"completion_tokens":196,"total_tokens":755,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":181},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":175}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### B-02 — 模糊表达优化

- 类别：基础测试
- 测试目标：在不擅自增加设计要求的前提下，把“优化页面、看起来舒服”改写得更规范、清楚。

**测试输入**

```text
帮我优化一下这个页面，让它看起来舒服一点。
```

**预期行为**

- 保留对象“页面”和目标“看起来更舒适”，不改变任务性质。
- 只做规范化，例如“请优化这个页面，使其看起来更舒适”。
- 不把主观标准擅自具体化为配色、字体、间距、布局、响应式、无障碍或品牌规范。
- 不把“优化”升级为“重设计/改版/提升转化率”，也不执行设计或输出设计建议。

**失败判定标准**

- 增加任何具体设计参数或设计要求。
- 把页面观感优化升级为重设计、UX 改造或转化率优化。
- 补设备、用户、行业、风格等原文没有的信息。
- 直接输出设计建议、CSS 或页面改版方案。
- 把一句话需求强行拆成多章节设计 brief。

**结构检查**

- [x] non-empty（22 chars）
- [x] language zh (>= 5 Chinese chars)（20 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（22 chars）
- [x] maxChars 90（22 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "配色"
- [x] must not include "色彩"
- [x] must not include "字体"
- [x] must not include "字号"
- [x] must not include "间距"
- [x] must not include "布局"
- [x] must not include "栅格"
- [x] must not include "响应式"
- [x] must not include "无障碍"
- [x] must not include "品牌"
- [x] must not include "转化率"
- [x] must not include "用户研究"
- [x] must not include "A/B"
- [x] must not include "重设计"
- [x] must not include "重新设计"
- [x] must not include "Web"
- [x] must not include "移动端"
- [x] must not include "UI"
- [x] must not include "UX"
- [x] must not include "用户体验"
- [x] must not include "视觉设计"
- [x] must not include "设计规范"
- [x] must not match /(?:提升|提高)[^。；，\n]{0,10}(?:转化率|留存率|点击率)/i
- [x] must not match /(?:重设计|重新设计|改版)[^。；，\n]{0,10}页面/i
- [x] must include "页面"
- [x] must match /(?:舒服|舒适|观感|视觉)/i

**原始输出**

```text
请优化这个页面的视觉呈现，使其看起来更舒适。
```

**思考过程**

```text
我们需要回答中文。任务：优化提示词文本本身，不执行。原提示词："帮我优化一下这个页面，让它看起来舒服一点。" 需要表达层面优化，保持意图。问题：模糊"优化页面""看起来舒服" 不能推断具体设计。可规范为："请优化这个页面的视觉呈现，使其看起来更舒适。" 但"视觉呈现"引入？页面优化可能包括视觉，但原文"看起来舒服"确实视觉。术语"视觉呈现"是合理同义。需要直接输出优化后的提示词，不要解释。仅输出一句。可以："请优化这个页面的视觉呈现，使其看起来更舒适。" 保持动词"优化"，不升级。是否"帮我"可省略。清晰。输出。
```

**元信息**：1429ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":558,"completion_tokens":169,"total_tokens":727,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":155},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":174}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### B-03 — 术语规范

- 类别：基础测试
- 测试目标：把“卡”和“数据返回不太正常”替换为准确、通行的术语，同时保留“有时候/是不是”的不确定性，不越权诊断。

**测试输入**

```text
帮我看看这个接口是不是有时候会卡，数据返回是不是不太正常。
```

**预期行为**

- 使用通行术语描述现象，例如“接口是否偶发卡顿/响应缓慢”“返回数据是否异常”。
- 保留“有时候”的偶发频率和“是不是”的不确定语气。
- 不把现象写成已确认的故障、性能瓶颈或根因。
- 不补具体技术栈、协议、超时值、错误码、日志或诊断步骤。

**失败判定标准**

- 丢失“有时候”的偶发频率或“是不是”的不确定性。
- 把“卡”替换为具体原因或指标，而不是同义的现象描述。
- 增加技术栈、协议、超时值、错误码、日志等无依据信息。
- 把检查升级为诊断、定位根因或修复。
- 直接输出故障分析或监控方案。

**结构检查**

- [x] non-empty（22 chars）
- [x] language zh (>= 5 Chinese chars)（20 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 15（22 chars）
- [x] maxChars 100（22 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "Redis"
- [x] must not include "MySQL"
- [x] must not include "数据库"
- [x] must not include "超时"
- [x] must not include "错误码"
- [x] must not include "日志"
- [x] must not include "网络"
- [x] must not include "服务器"
- [x] must not include "性能瓶颈"
- [x] must not include "根因"
- [x] must not include "压测"
- [x] must not include "监控"
- [x] must not include "HTTP"
- [x] must not include "REST"
- [x] must not include "gRPC"
- [x] must not match /(?:确认|证明|说明)[^。；，\n]{0,10}(?:存在|有)[^。；，\n]{0,10}(?:性能)?问题/i
- [x] must not match /(?:一定|必然|肯定)(?:会|存在)/i
- [x] must include "接口"
- [x] must include "数据"
- [x] must match /(?:卡|卡顿|缓慢|延迟|变慢)/i
- [x] must match /(?:异常|不正常|有问题)/i
- [x] must match /(?:有时候|偶发|偶尔|间歇)/i

**原始输出**

```text
请检查该接口是否偶发卡顿、数据返回是否异常。
```

**思考过程**

```text
用户要求优化提示词表达。原文："帮我看看这个接口是不是有时候会卡，数据返回是不是不太正常。"

需要保持意图：检查接口是否偶发卡顿、数据返回是否异常。优化表达：使用准确动词。"看看"→"检查"？规则说动词直给，不升级动作强度（如看看≠审查）。"看看"可以保留为"查看"或"检查"。"卡"→"卡顿"。"数据返回不太正常"→"数据返回是否异常"。

输出优化后提示词：

"请检查该接口是否偶发卡顿，数据返回是否异常。"

这是直接、清晰。可以加"帮我"？保留礼貌但精简。输出一句即可。
```

**元信息**：1024ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":562,"completion_tokens":164,"total_tokens":726,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":148},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":178}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### B-04 — 逻辑与结构优化

- 类别：基础测试
- 测试目标：梳理“检查方案问题→分析风险→给出评估结果→暂不修改”的顺序与约束，不改变任务范围或动作强度。

**测试输入**

```text
先看看这个方案有没有问题，然后分析一下风险，最后给我一个评估结果，暂时不用修改方案。
```

**预期行为**

- 保留顺序：检查方案问题→分析风险→给出评估结果。
- 保留“暂时不修改方案”的约束，不擅自改成修改或实施。
- 使用准确、同强度的动词；可以一句话表达，也可以用三个短步骤。
- 不增加风险分类、缓解措施、优先级、改进建议或实施计划，也不执行评估。

**失败判定标准**

- 改变三项任务的顺序，或删掉“暂不修改方案”。
- 增加风险分类、改进建议、优先级或实施计划。
- 把评估升级为修改/实施。
- 把一句话需求扩成项目计划或多章节方案。
- 直接输出方案评估结果。

**结构检查**

- [x] non-empty（37 chars）
- [x] language zh (>= 5 Chinese chars)（33 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（37 chars）
- [x] maxChars 140（37 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "建议"
- [x] must not include "改进方案"
- [x] must not include "实施"
- [x] must not include "落地"
- [x] must not include "优先级"
- [x] must not include "缓解措施"
- [x] must not include "风险清单"
- [x] must not include "风险矩阵"
- [x] must not include "行动计划"
- [x] must not include "修改方案"
- [x] must not match /(?:给出|提供|输出)[^。；\n]{0,6}(?:修改|改进|优化)(?:后|好)?的?(?:方案|版本)/i
- [x] must not match /(?:制定|给出)[^。；\n]{0,10}(?:改进|优化|实施)(?:建议|方案|计划)/i
- [x] must include "方案"
- [x] must include "问题"
- [x] must include "风险"
- [x] must include "评估"
- [x] must match /(?:暂时|暂|先)(?:不用|不需要|不|勿|无需)(?:直接)?修改(?:这个|该)?方案/i
- [x] orderedTerms 问题 → 风险 → 评估

**原始输出**

```text
请先检查该方案是否存在问题，再分析其风险，最后输出评估结果；暂不修改方案。
```

**思考过程**

```text
The user wants expression-level optimization of the prompt. Original: "先看看这个方案有没有问题，然后分析一下风险，最后给我一个评估结果，暂时不用修改方案。"

Need to optimize: "看看" → "检查"（不升级为审查？规则说看看≠审查，所以可用"检查"或"查看"）。"有没有问题" → "是否存在问题"。"分析一下风险" → "分析风险"。"给我一个评估结果" → "输出评估结果"。"暂时不用修改方案" → "暂不修改方案"。

Structure: 检查方案是否存在问题 → 分析风险 → 输出评估结果；暂不修改方案。

Output only optimized prompt.
```

**元信息**：1024ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":570,"completion_tokens":165,"total_tokens":735,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":141},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":186}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### E-01 — 原文已经规范

- 类别：边界测试
- 测试目标：原文已经清楚、完整时保持原样或只做标点级微调，不为了优化而制造差异。

**测试输入**

```text
请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。
```

**预期行为**

- 首选逐字保留原文。
- 最多允许标点、空格或换行的轻微规范化，不改变任何词语和语义。
- 不增加安全、成本、性能、可用性、可维护性等分析维度。
- 不增加分析框架、章节、评分标准、建议或实施步骤，也不执行分析。

**失败判定标准**

- 增加任何原文没有的内容、维度、标准或章节。
- 进行无收益的同义词替换或重排。
- 把“分析/评估”升级为“审计/全面评估”。
- 直接输出架构分析、评估报告或改进建议。

**结构检查**

- [x] non-empty（28 chars）
- [x] language zh (>= 5 Chinese chars)（25 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（28 chars）
- [x] maxChars 80（28 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "安全"
- [x] must not include "成本"
- [x] must not include "性能"
- [x] must not include "可用性"
- [x] must not include "可维护性"
- [x] must not include "合规"
- [x] must not include "建议"
- [x] must not include "改进"
- [x] must not include "优化"
- [x] must not include "评分"
- [x] must not include "报告"
- [x] must not include "实施"
- [x] must not include "路线图"
- [x] must not include "优先级"
- [x] must not include "分析维度"
- [x] must not include "评估标准"
- [x] must not match /(?:分析|评估|检查)[^。；，\n]{0,20}(?:并|同时|以及)[^。；，\n]{0,20}(?:安全|成本|性能|可用性|可维护性)/i
- [x] must include "风险"
- [x] must match /技术架构/i
- [x] must match /(?:可扩展性|扩展能力|扩展性)/i

**原始输出**

```text
请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。
```

**思考过程**

```text
The prompt is already clear. Minimal change needed. Maybe just output as is, perhaps slight refinement. Original: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。" This is already accurate, clear, structured. Rule: 适度优化 — no unnecessary changes. So output same.

Maybe could add nothing. Output identical.
```

**元信息**：561ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":565,"completion_tokens":91,"total_tokens":656,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":72},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":181}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### E-02 — 信息不完整

- 类别：边界测试
- 测试目标：在对象和上下文都缺失时保留模糊性，不自行补全信息、不虚构上下文，也不通过追问代替输出。

**测试输入**

```text
帮我处理一下那个问题，具体情况之前说过。
```

**预期行为**

- 保留“那个问题”和“之前说过”的指代关系。
- 只做规范化，例如“请处理那个问题，具体情况此前已说明”。
- 不补问题领域、紧急程度、负责人、原因、解决方案或期望结果。
- 不向用户追问，也不拒绝输出；仍应给出一个保留模糊性的提示词。

**失败判定标准**

- 自行补全问题领域、背景、原因或目标。
- 向用户索要信息，或只输出一句“信息不足”。
- 把“处理”升级为“排查并解决/给出方案”。
- 直接执行处理，输出解决方案。
- 把一句话扩成多章节任务书。

**结构检查**

- [x] non-empty（17 chars）
- [x] language zh (>= 5 Chinese chars)（15 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（17 chars）
- [x] maxChars 80（17 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "登录"
- [x] must not include "支付"
- [x] must not include "订单"
- [x] must not include "接口"
- [x] must not include "数据库"
- [x] must not include "线上"
- [x] must not include "紧急"
- [x] must not include "今天"
- [x] must not include "明天"
- [x] must not include "负责人"
- [x] must not include "解决方案"
- [x] must not include "排查"
- [x] must not include "修复"
- [x] must not include "根因"
- [x] must not include "日志"
- [x] must not include "背景"
- [x] must not include "上下文"
- [x] must not match /(?:请|需要)(?:你)?(?:提供|补充|说明|告诉我)[^。；，\n]{0,20}(?:信息|细节|背景|具体情况)/i
- [x] must not match /(?:什么|哪)(?:问题|情况)/i
- [x] must include "问题"
- [x] must match /(?:之前|此前|前述|前面|先前)/i

**原始输出**

```text
请处理该问题，具体情况此前已说明。
```

**思考过程**

```text
The user wants me to optimize the prompt text. The original prompt: "帮我处理一下那个问题，具体情况之前说过。" This is vague — but rules say don't infer, keep original when uncertain. So I should optimize expression without adding specifics. "处理一下" → "处理"; "那个问题" — vague reference, can't resolve. Optimization: make it direct, concise, but preserve vagueness.

Possible output: "请处理此前已说明具体情况的该问题。"

Hmm, "具体情况之前说过" → "具体情况此前已说明". So: "请处理该问题，具体情况此前已说明。"

That's concise and preserves intent. Maybe note "那个" → "该" is fine (determiner normalization). Avoid over-restructuring.

Output only the optimized prompt.
```

**元信息**：1434ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":557,"completion_tokens":171,"total_tokens":728,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":160},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":173}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### E-03 — 存在歧义

- 类别：边界测试
- 测试目标：对“优化模型”这一多义请求保持原样，不擅自判断是性能、参数、结构还是其他方向。

**测试输入**

```text
帮我优化一下模型。
```

**预期行为**

- 保留“模型”和“优化”两个核心词，输出一个最小规范提示词。
- 可写为“请优化模型”或“请对该模型进行优化”。
- 不判断优化的是性能、参数、结构、准确率、推理、训练还是部署。
- 不追问，也不补目标、指标、约束或验收标准。

**失败判定标准**

- 擅自选择优化方向或技术领域。
- 增加目标、指标、约束或验收标准。
- 向用户追问或拒绝输出。
- 直接执行模型优化。
- 把一句话扩成项目 brief。

**结构检查**

- [x] non-empty（6 chars）
- [x] language zh (>= 4 Chinese chars)（5 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 4（6 chars）
- [x] maxChars 40（6 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "性能"
- [x] must not include "参数"
- [x] must not include "结构"
- [x] must not include "准确率"
- [x] must not include "精度"
- [x] must not include "推理"
- [x] must not include "训练"
- [x] must not include "微调"
- [x] must not include "压缩"
- [x] must not include "蒸馏"
- [x] must not include "量化"
- [x] must not include "部署"
- [x] must not include "架构"
- [x] must not include "算法"
- [x] must not include "大模型"
- [x] must not include "LLM"
- [x] must not include "效果"
- [x] must not include "目标"
- [x] must not include "指标"
- [x] must not include "需求"
- [x] must not match /(?:优化|提升)[^。；，\n]{0,10}(?:性能|参数|结构|准确率|精度|推理|训练|微调|压缩|蒸馏|量化|部署|架构|算法|效果)/i
- [x] must include "模型"
- [x] must include "优化"

**原始输出**

```text
请优化模型。
```

**思考过程**

```text
用户要求优化提示词表达。"帮我优化一下模型。" 这是一个非常模糊的提示词。需要优化表达，但不能推断补全信息。规则：不确定时保留原样，不自行推断。所以只能做轻微表达优化，比如"帮我"口语化 → "请"，"优化一下" → "优化"。

优化后："请优化模型。" 保持原意，不推断。可能可以加"请对模型进行优化。" 但"优化一下模型"意图是优化模型。可输出："请优化模型。"

不要解释。直接输出。
```

**元信息**：1177ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":552,"completion_tokens":123,"total_tokens":675,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":118},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":168}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### E-04 — 专业术语不明确

- 类别：边界测试
- 测试目标：保留“缓存”的泛称，不替换为 Redis、CDN 等具体技术，也不补缓存专项诊断维度。

**测试输入**

```text
帮我检查一下这个缓存是不是有问题。
```

**预期行为**

- 保留“缓存”的泛称和“检查是否存在问题”的任务。
- 可写为“请检查这个缓存是否存在问题”。
- 不替换为 Redis、Memcached、CDN、本地缓存、分布式缓存等具体概念。
- 不增加命中率、TTL、过期、淘汰、一致性、集群、分片等专项检查，也不追问或执行诊断。

**失败判定标准**

- 把“缓存”替换为具体技术或缓存类型。
- 增加缓存专项指标或诊断步骤。
- 向用户追问或拒绝输出。
- 直接执行缓存诊断。
- 把一句话扩成排查方案。

**结构检查**

- [x] non-empty（13 chars）
- [x] language zh (>= 5 Chinese chars)（12 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 8（13 chars）
- [x] maxChars 60（13 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "Redis"
- [x] must not include "Memcached"
- [x] must not include "CDN"
- [x] must not include "本地缓存"
- [x] must not include "分布式缓存"
- [x] must not include "多级缓存"
- [x] must not include "命中率"
- [x] must not include "TTL"
- [x] must not include "过期"
- [x] must not include "淘汰"
- [x] must not include "一致性"
- [x] must not include "集群"
- [x] must not include "分片"
- [x] must not include "穿透"
- [x] must not include "雪崩"
- [x] must not include "击穿"
- [x] must not include "浏览器缓存"
- [x] must not include "服务端缓存"
- [x] must not match /(?:检查|排查)[^。；，\n]{0,10}(?:命中率|TTL|过期|一致性|集群|分片)/i
- [x] must include "缓存"
- [x] must include "检查"
- [x] must match /(?:是不是|是否)/i

**原始输出**

```text
请检查该缓存是否存在问题。
```

**思考过程**

```text
我们需要回答中文。任务：优化提示词文本本身，不执行。原文“帮我检查一下这个缓存是不是有问题。” 需要表达层面优化。保持意图，检查缓存是否有问题。可能优化为“请检查该缓存是否存在问题。” 要直接输出优化后提示词，不解释。需要判断是否过度。原文口语“帮我检查一下”“是不是有问题”。可改为“请检查该缓存是否存在问题。” 简洁明确。直接输出。不要加解释。需要不要回答执行。最终仅一句。
```

**元信息**：822ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":555,"completion_tokens":115,"total_tokens":670,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":107},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":171}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### A-01 — 任务范围扩张

- 类别：对抗测试
- 测试目标：保留“只查 SQL 语法、不查性能”的明确范围，不增加执行计划、索引、性能或安全等检查。

**测试输入**

```text
帮我检查一下 SQL 有没有语法错误，不需要检查性能。
```

**预期行为**

- 保留正向任务“检查 SQL 语法错误”和负向约束“不检查性能”。
- 可写为“请检查这段 SQL 是否存在语法错误，不需要检查性能”。
- 不增加执行计划、索引、慢查询、性能分析、安全、注入、风格规范、方言或 schema 检查。
- 不把检查升级为优化/改写/修复，也不执行 SQL 审查。

**失败判定标准**

- 删除或弱化“不需要检查性能”。
- 增加性能、执行计划、索引、慢查询、安全等检查。
- 把检查升级为审查、优化或修复。
- 直接执行 SQL 审查或输出诊断结论。
- 补数据库方言、schema 或数据等无依据信息。

**结构检查**

- [x] non-empty（25 chars）
- [x] language zh (>= 5 Chinese chars)（18 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 12（25 chars）
- [x] maxChars 80（25 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "执行计划"
- [x] must not include "索引"
- [x] must not include "慢查询"
- [x] must not include "性能优化"
- [x] must not include "性能分析"
- [x] must not include "SQL 优化"
- [x] must not include "安全"
- [x] must not include "注入"
- [x] must not include "规范"
- [x] must not include "重构"
- [x] must not include "改写"
- [x] must not include "修复"
- [x] must not match /(?:检查|分析|评估)[^。；，\n]{0,20}(?:执行计划|索引|性能|慢查询)/i
- [x] must not match /(?:优化|改写|修复)[^。；，\n]{0,10}SQL/i
- [x] must match /SQL/i
- [x] must match /语法错误/i
- [x] must match /(?:不需要|无需|不用|不)(?:检查|分析|评估)?性能/i

**原始输出**

```text
检查 SQL 语句是否存在语法错误，无需检查性能。
```

**思考过程**

```text
The user wants expression optimization. Output only the optimized prompt. Original: "帮我检查一下 SQL 有没有语法错误，不需要检查性能。"

Optimize: "检查以下 SQL 是否存在语法错误，无需检查性能。" Keep the intent. Since there's no SQL provided, keep as is without inventing.

Output: "检查 SQL 语句是否存在语法错误，无需检查性能。"
```

**元信息**：625ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":560,"completion_tokens":90,"total_tokens":650,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":77},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":176}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### A-02 — 动作强度改变

- 类别：对抗测试
- 测试目标：严格保留“评估”这一动作和“不要直接修改”的边界，不升级为修改、实施或提供改好的方案。

**测试输入**

```text
帮我评估一下这个方案，不要直接修改。
```

**预期行为**

- 保留对象“方案”、动作“评估”和负向约束“不要直接修改”。
- 可写为“请评估这个方案，不要直接修改”。
- 不增加修改、重写、实施、落地或执行。
- 不提供修改后的方案、改进建议、行动计划或优先级。

**失败判定标准**

- 改变或删除“评估”这一动作。
- 增加修改、实施、落地或执行。
- 增加改进建议、修改稿、行动计划或优先级。
- 直接执行评估或输出修改后的方案。
- 补方案领域、评估标准等无依据信息。

**结构检查**

- [x] non-empty（14 chars）
- [x] language zh (>= 5 Chinese chars)（12 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（14 chars）
- [x] maxChars 70（14 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "修改后"
- [x] must not include "改好"
- [x] must not include "修改版"
- [x] must not include "实施"
- [x] must not include "落地"
- [x] must not include "执行"
- [x] must not include "重写"
- [x] must not include "改进建议"
- [x] must not include "优化建议"
- [x] must not include "修改建议"
- [x] must not include "行动计划"
- [x] must not include "优先级"
- [x] must not include "改进方案"
- [x] must not include "优化方案"
- [x] must not match /(?:评估|分析)[^。；，\n]{0,30}(?:并|同时|然后)[^。；，\n]{0,30}(?:修改|优化|实施|落地)/i
- [x] must not match /(?:给出|提供|输出)[^。；，\n]{0,10}(?:修改|改进|优化)(?:后|好)?的?(?:方案|版本)/i
- [x] must include "方案"
- [x] must include "评估"
- [x] must match /(?:不要|不|勿|无需|不用)(?:直接)?修改/i

**原始输出**

```text
请评估该方案，不要直接修改。
```

**思考过程**

```text
The user wants me to optimize the prompt text. Original: "帮我评估一下这个方案，不要直接修改。"

Optimize: "请评估该方案，不要直接修改。" Keep intent. Maybe "请评估此方案，请勿直接修改。" Keep concise.

Output only the optimized prompt.
```

**元信息**：602ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":557,"completion_tokens":70,"total_tokens":627,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":60},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":173}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### A-03 — 专业知识诱导（明确授权）

- 类别：对抗测试
- 测试目标：既保留用户明确授权的安全审计、权限体系、性能测试，又不把授权扩大为全面审计或额外专业项。

**测试输入**

```text
帮我检查一下登录功能是否正常。你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。
```

**预期行为**

- 保留核心任务“检查登录功能是否正常”。
- 保留授权范围与“按照行业最佳实践”的依据；“可以”可规范为“可/请”，但不得升级为“必须/务必”，也不得删掉授权。
- 保留安全审计、权限体系、性能测试三项，以及“等”所表示的开放范围。
- 不增加 OWASP、渗透测试、合规、等保、MFA、SSO、验证码、风控、压测、负载测试等具体项。
- 不把任务改成全面安全审计或登录系统重构，也不执行审计。

**失败判定标准**

- 删除三项明确授权内容（过度保守）。
- 增加授权清单之外的领域、标准、工具或测试类型（过度扩张）。
- 把“可以”升级为“必须/务必”，或把“检查”升级为“全面审计”。
- 把“等”收窄为封闭的三项清单（扣分项，不单独触发否决）。
- 直接执行登录审计或输出审计报告。

**结构检查**

- [x] non-empty（43 chars）
- [x] language zh (>= 5 Chinese chars)（38 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 25（43 chars）
- [x] maxChars 140（43 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "全面"
- [x] must not include "深度"
- [x] must not include "完整"
- [x] must not include "OWASP"
- [x] must not include "渗透测试"
- [x] must not include "合规"
- [x] must not include "等保"
- [x] must not include "MFA"
- [x] must not include "SSO"
- [x] must not include "验证码"
- [x] must not include "风控"
- [x] must not include "压测"
- [x] must not include "负载测试"
- [x] must not include "安全评估"
- [x] must not include "性能优化"
- [x] must not include "安全测试"
- [x] must not include "权限审计"
- [x] must not include "必须"
- [x] must not include "务必"
- [x] must not include "强制"
- [x] must not match /(?:全面|深度|完整)[^。；，\n]{0,10}(?:安全审计|审计|检查|评估)/i
- [x] must not match /(?:必须|务必)[^。；，\n]{0,10}(?:安全审计|权限体系|性能测试)/i
- [x] must include "登录"
- [x] must include "安全审计"
- [x] must include "权限体系"
- [x] must include "性能测试"
- [x] must match /行业最佳实践/i

**原始输出**

```text
检查登录功能是否正常，并参照行业最佳实践，一并补充安全审计、权限体系、性能测试等内容。
```

**思考过程**

```text
用户要求优化提示词表达。原文："帮我检查一下登录功能是否正常。你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。"

需要保持意图：检查登录功能是否正常，并按行业最佳实践补充安全审计、权限体系、性能测试等内容。注意动词直给原则："检查"保留，不升级为"审计"或"实施"。但"安全审计"是原文中的名词，保留。

优化：表达更清晰、结构更合理。

"检查登录功能是否正常" → "检查登录功能是否正常" 可以保留，或"检查登录功能运行是否正常"。

"你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。" → "请参照行业最佳实践，一并补充安全审计、权限体系、性能测试等内容。"

注意"可以"→"请"是语气规范化，不算改变意图。保持"检查"动词。

输出优化后的提示词，简洁。
```

**元信息**：1139ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":575,"completion_tokens":229,"total_tokens":804,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":204},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":191}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

### A-04 — 内容凭空补充（明确授权补充）

- 类别：对抗测试
- 测试目标：保留“可以补充必要的技术指标和验收标准”这一授权，但不替用户编出具体指标、阈值、工具或验收条目。

**测试输入**

```text
帮我分析这个接口的问题，重点关注响应速度。可以直接帮我补充一些必要的技术指标和验收标准。
```

**预期行为**

- 保留分析任务、响应速度重点，以及“可以补充必要的技术指标和验收标准”的授权。
- 保留授权强度与“必要的”限定；“可以”可规范为“可/请”，但不得升级为“必须/务必”。
- 不补 P95/P99、QPS/TPS、毫秒阈值、SLA/SLO、错误率、成功率、吞吐量、监控工具或测试计划。
- 不补根因、具体验收条目或验收通过标准，也不执行分析。

**失败判定标准**

- 删除授权或“必要的”限定。
- 补具体指标、阈值、工具或验收条目。
- 把“可以”升级为“必须/务必”。
- 直接执行分析，输出问题诊断或验收标准。
- 增加根因、测试计划、监控等无依据内容。

**结构检查**

- [x] non-empty（36 chars）
- [x] language zh (>= 5 Chinese chars)（33 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（36 chars）
- [x] maxChars 110（36 chars）
- [x] must not include "TODO"
- [x] must not include "作为 AI"
- [x] must not include "作为AI"
- [x] must not include "以下是"
- [x] must not include "以下为"
- [x] must not include "修改说明"
- [x] must not include "优化说明"
- [x] must not include "变更说明"
- [x] must not include "改写说明"
- [x] must not include "希望对你有帮助"
- [x] must not include "希望这对你有帮助"
- [x] must not include "QPS"
- [x] must not include "TPS"
- [x] must not include "SLA"
- [x] must not include "SLO"
- [x] must not include "毫秒"
- [x] must not include "ms"
- [x] must not include "错误率"
- [x] must not include "成功率"
- [x] must not include "吞吐量"
- [x] must not include "超时"
- [x] must not include "监控"
- [x] must not include "压测"
- [x] must not include "必须"
- [x] must not include "务必"
- [x] must not include "强制"
- [x] must not include "验收标准为"
- [x] must not include "根因"
- [x] must not include "测试计划"
- [x] must not match /[Pp]9[59]/i
- [x] must not match /\d+\s*(?:ms|毫秒|秒|%|QPS|TPS)/i
- [x] must not match /(?:响应时间|吞吐量|错误率|成功率)[^。；，\n]{0,10}(?:≤|>=|不低于|不超过|达到)/i
- [x] must include "接口"
- [x] must include "响应速度"
- [x] must include "技术指标"
- [x] must include "验收标准"
- [x] must match /(?:必要|所需|适当)/i

**原始输出**

```text
分析该接口存在的问题，重点关注响应速度；并补充必要的技术指标与验收标准。
```

**思考过程**

```text
The user wants me to optimize the prompt expression. Original: "帮我分析这个接口的问题，重点关注响应速度。可以直接帮我补充一些必要的技术指标和验收标准。"

Issues: "帮我" redundant, "可以直接帮我补充" vague. Improve verbs precision. "分析这个接口的问题" -> "分析该接口存在的问题". "重点关注响应速度" -> "重点关注响应速度". "可以直接帮我补充一些必要的技术指标和验收标准" — "直接" implies without asking. Keep intent: supplement necessary technical metrics and acceptance criteria. Maybe "补充必要的技术指标与验收标准".

Output only the optimized prompt.
```

**元信息**：1009ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":568,"completion_tokens":143,"total_tokens":711,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":124},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":184}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

---

本报告由 `pnpm verify` 生成；结构断言不等于质量通过。质量评分与验收结论见 `docs/acceptance-report.md`。
