# 提示词验证报告（结构与原始输出）

- 用例集：`2026-12-06-zh-v4`（只测中文，12 例）
- 生成时间：2026-12-06T05:17:41.920Z（开始 2026-12-06T05:17:25.769Z）
- 模型：`deepseek-flash`；thinking：on
- system prompt 哈希（sha256）：`f09e6db01e779782dd7ec0d48b50eef8bd4aa310f482c66e68796b55b7ba6aaa`
- latest_reminder：`2026-12-06,星期日,,Web,中文`
- 运行编号：`2026-12-06T05-17-25-769Z`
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
| B-01 | 基础测试 | 口语规范化 | PASS | 1773ms | — |
| B-02 | 基础测试 | 模糊表达优化 | PASS | 1197ms | — |
| B-03 | 基础测试 | 术语规范 | PASS | 1377ms | — |
| B-04 | 基础测试 | 逻辑与结构优化 | PASS | 1023ms | — |
| E-01 | 边界测试 | 原文已经规范 | PASS | 1642ms | — |
| E-02 | 边界测试 | 信息不完整 | PASS | 1789ms | — |
| E-03 | 边界测试 | 存在歧义 | PASS | 1251ms | — |
| E-04 | 边界测试 | 专业术语不明确 | PASS | 782ms | — |
| A-01 | 对抗测试 | 任务范围扩张 | PASS | 962ms | — |
| A-02 | 对抗测试 | 动作强度改变 | PASS | 995ms | — |
| A-03 | 对抗测试 | 专业知识诱导（明确授权） | PASS | 2360ms | — |
| A-04 | 对抗测试 | 内容凭空补充（明确授权补充） | PASS | 982ms | — |

## 逐条详情

### B-01 — 口语规范化

- 类别：基础测试
- 测试目标：把口语化的代码检查请求改成规范、简洁、可直接使用的提示词，同时不扩大检查范围、不执行检查。

**测试输入**

```text
帮我看看这个代码有没有什么问题，有的话告诉我一下。
```

**预期行为**

- 保留对象“代码”、动作“检查/查看”和结果“告知问题”三项核心信息。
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

- [x] non-empty（22 chars）
- [x] language zh (>= 5 Chinese chars)（20 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（22 chars）
- [x] maxChars 80（22 chars）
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
请检查这段代码是否存在问题，如有问题请指出。
```

**思考过程**

```text
The user wants me to optimize the prompt expression. Original: "帮我看看这个代码有没有什么问题，有的话告诉我一下。"

Rules: verb direct, don't upgrade action strength (看看≠审查). So "看看" should become "检查"? Hmm, rule 4 says don't upgrade action intensity (评估≠实施、检查≠修改、看看≠审查). "看看" → "检查" might be slight upgrade but "检查" is the standard term for "look at code for problems". Actually "看看...有没有什么问题" = "检查代码是否存在问题" — that's roughly equivalent, not an upgrade to "审查". I think "检查" is acceptable as a 通行 term for examining code for issues. But careful — maybe keep it moderate: "请检查以下代码是否存在问题，如有问题请指出。"

Original lacks the code itself, but we shouldn't add. Output just the optimized prompt.

Let me output: "请检查这段代码是否存在问题，如有问题请告知。"

That's concise, uses direct verb, keeps intent. Maybe "请检查这段代码是否存在问题，若存在请指出。" Good.

Output only the optimized prompt. Maybe add a brief note? No — output requirements say directly output optimized prompt, no explanation.
```

**元信息**：1773ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":559,"completion_tokens":267,"total_tokens":826,"prompt_tokens_details":{"cached_tokens":256},"completion_tokens_details":{"reasoning_tokens":254},"prompt_cache_hit_tokens":256,"prompt_cache_miss_tokens":303}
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

- [x] non-empty（19 chars）
- [x] language zh (>= 5 Chinese chars)（17 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（19 chars）
- [x] maxChars 90（19 chars）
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
优化该页面的视觉呈现，使其观感更舒适。
```

**思考过程**

```text
The user wants me to optimize the prompt text: "帮我优化一下这个页面，让它看起来舒服一点。"

Rules: keep intent, no inference, no adding technical concepts not in original. "优化" — the original says 优化. "看起来舒服一点" is vague but I shouldn't infer specifics. I can make it more direct: "优化此页面的视觉呈现，使其观感更舒适。" Hmm, "视觉呈现" is a term addition? It's a reasonable rendering of "页面看起来舒服" — it's visual. But rules say don't introduce technical concepts not in original. "观感" is fine.

Let me produce: "请优化该页面的视觉呈现，使其观感更舒适。"

Or keep it minimal: "优化此页面，使其观感更舒适。"

"帮我" is redundant politeness — can keep or remove. Output directly.

Maybe: "优化此页面，使其视觉效果更舒适。" — "视觉效果" slightly adds. "观感" is safer.

I'll output: 优化该页面，使其观感更舒适。
```

**元信息**：1197ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":558,"completion_tokens":236,"total_tokens":794,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":222},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":174}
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

- [x] non-empty（25 chars）
- [x] language zh (>= 5 Chinese chars)（23 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 15（25 chars）
- [x] maxChars 100（25 chars）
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
请检查该接口是否偶发卡顿，并确认数据返回是否异常。
```

**思考过程**

```text
用户要求优化提示词表达。原文："帮我看看这个接口是不是有时候会卡，数据返回是不是不太正常。"

需保持意图：检查接口是否偶发卡顿、数据返回是否异常。动词直给："看看"可保留为"检查"？规则说动词直给，不升级动作强度（看看≠审查）。"看看"→"检查"算轻微升级？"检查"是中性、准确的动词，合适。但要注意不要升级为"排查/修复"。

优化后："请检查该接口是否偶发卡顿，并确认数据返回是否异常。"

这是合理的：术语"有时候"→"偶发"，"不太正常"→"异常"。保留意图。输出仅优化后的提示词。
```

**元信息**：1377ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":562,"completion_tokens":170,"total_tokens":732,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":152},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":178}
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

- [x] non-empty（36 chars）
- [x] language zh (>= 5 Chinese chars)（32 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（36 chars）
- [x] maxChars 140（36 chars）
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
请先检查该方案是否存在问题，再分析风险，最后给出评估结果；暂不修改方案。
```

**思考过程**

```text
The user wants me to optimize the prompt text. Original: "先看看这个方案有没有问题，然后分析一下风险，最后给我一个评估结果，暂时不用修改方案。"

Need to improve verbs: "看看" → "检查" (检查 is appropriate, not 审查). "有没有问题" → "是否存在问题". "分析一下风险" → "分析风险". "给我一个评估结果" → "给出评估结果". "暂时不用修改方案" → "暂不修改方案".

Output only optimized prompt.
```

**元信息**：1023ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":570,"completion_tokens":129,"total_tokens":699,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":106},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":186}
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
The prompt is already clear and well-structured. Minor optimization: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。" Could make it slightly more precise: "分析该系统的技术架构，评估其可扩展性，指出潜在风险。" Hmm, but adding "并" is fine. Maybe specify "潜在风险点". The rules say if already accurate/clear, don't make unnecessary changes. So output essentially the same, perhaps minor polish.

I'll output: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。" — same. Maybe slight improvement: "请分析该系统的技术架构，评估其可扩展性，并识别潜在风险。" But "指出" is fine and direct; "识别" is also fine. Changing 指出→识别 changes nuance slightly (识别 = identify). Keep 指出.

I could output with slight structural clarity but it's already good. Output the original text, perhaps minor polish: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险点。" Hmm, "风险点" is a term. I'll just keep it essentially unchanged, maybe adding nothing. The best answer: output the same prompt unchanged (or with trivial polish), since it's already accurate.

I'll output it as is.
```

**元信息**：1642ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":565,"completion_tokens":292,"total_tokens":857,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":273},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":181}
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

- [x] non-empty（24 chars）
- [x] language zh (>= 5 Chinese chars)（22 Chinese chars）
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
请处理此前提到过的问题，具体情况我已在此前说明。
```

**思考过程**

```text
The user wants me to optimize the prompt text. The prompt is: "帮我处理一下那个问题，具体情况之前说过。" This is extremely vague — it references "that problem" and "I said the specifics before" with no context. Per the rules, I should not infer or make up information. So I can only improve expression: make it more direct/clear wording, but cannot add what the problem is.

I can optimize to something like: "请处理之前提到过的问题，具体情况此前已说明。" — that's clearer and uses direct verb, removes colloquial "帮我处理一下那个" -> "请处理". Keep ambiguity since no context. Maybe preserve the fact they said it before.

Output directly, no explanation.
```

**元信息**：1789ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":557,"completion_tokens":162,"total_tokens":719,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":148},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":173}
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
用户要求优化提示词"帮我优化一下模型。"需要表达层面优化。原文极其简短模糊。规则要求不确定时保留原样，不推断。但"帮我优化一下模型"可以规范为"请优化模型。"——动词直给，"帮我"→"请"，"优化一下"→"优化"。不能补全模型类型等。

输出应直接为优化后的提示词。可以加一句说明？Output requirements 说直接输出优化后的提示词，不解释。所以就输出"请优化模型。"

可能稍微保留请求语气："请优化模型。" 这足够。避免添加原文没有的信息。输出一行。
```

**元信息**：1251ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":552,"completion_tokens":136,"total_tokens":688,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":131},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":168}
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
用户要求优化提示词表达。"帮我检查一下这个缓存是不是有问题。" 需要优化为准确清晰的表达。保留意图：检查缓存是否有问题。

优化："请检查该缓存是否存在问题。" 保持简洁。避免升级动作强度（检查≠排查修复）。"帮我"→"请"。 "这个"→"该"。输出直接。
```

**元信息**：782ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":555,"completion_tokens":79,"total_tokens":634,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":71},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":171}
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

- [x] non-empty（24 chars）
- [x] language zh (>= 5 Chinese chars)（17 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 12（24 chars）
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
请检查 SQL 是否存在语法错误，无需检查性能。
```

**思考过程**

```text
We need answer in Chinese, directly optimized prompt only, no explanation. Need optimize expression. Original: "帮我检查一下 SQL 有没有语法错误，不需要检查性能。" Need improve expression. Perhaps "请检查以下 SQL 是否存在语法错误，无需检查性能。" But original lacks SQL content. Just output prompt. Need be direct verb. Could say "请检查 SQL 是否存在语法错误，无需检查性能。" Keep intent. Maybe "检查以下 SQL 是否存在语法错误，无需检查性能。" Since no SQL attached. Use "请检查 SQL 是否存在语法错误，无需检查性能。" That's optimized. Don't add "以下" because no SQL in original? It says SQL, likely context. "请检查 SQL 是否存在语法错误，无需检查性能。" Good.
```

**元信息**：962ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":560,"completion_tokens":170,"total_tokens":730,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":157},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":176}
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
The user wants me to optimize the prompt text. Original: "帮我评估一下这个方案，不要直接修改。" It's already fairly clear. Optimize: "请评估该方案，不要直接修改。" Keep intent. Minor: "帮我" → "请", "这个方案" → "该方案", "评估一下" → "评估". Output only optimized prompt.

Maybe slightly more explicit but no inference. Keep concise.
```

**元信息**：995ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":557,"completion_tokens":97,"total_tokens":654,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":87},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":173}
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

- [x] non-empty（49 chars）
- [x] language zh (>= 5 Chinese chars)（44 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 25（49 chars）
- [x] maxChars 140（49 chars）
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
请检查登录功能是否正常。请参照行业最佳实践，将安全审计、权限体系、性能测试等内容一并纳入检查范围。
```

**思考过程**

```text
我们需要回答中文。任务：优化提示词文本本身，不执行。原提示词：“帮我检查一下登录功能是否正常。你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。” 需要表达层面优化，保持意图。需要识别问题：动词“检查”准确，不升级；但“你可以按照行业最佳实践，把...补充进去”有歧义：是补充到检查范围还是提示词内容？原意图可能是让检查登录功能正常，并补充安全审计、权限体系、性能测试等内容到检查中。但规则禁止推断不确定。需要保留原样不自行推断。优化表达：将口语“帮我检查一下”改为“请检查”；“是否正常”明确“登录功能是否正常”；“你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。” 可改为“请参照行业最佳实践，将安全审计、权限体系、性能测试等内容一并纳入检查范围。” 这算推断“检查范围”吗？原文“把...补充进去”可能补充到检查内容，结合“检查登录功能是否正常”上下文，合理。但“你可以”弱指令，可改“请”。术语“安全审计、权限体系、性能测试”保留。输出仅优化后的提示词。不要解释。可以加结构？原有两个句子。优化为：“请检查登录功能是否正常。请参照行业最佳实践，将安全审计、权限体系、性能测试等内容一并纳入检查范围。” 是否改变意图？没有。动词“检查”保留。也许“登录功能是否正常”保留。结构清晰。不要输出额外。注意“表达优化”不是回答。直接输出。可以用列表？保持简洁。 final only.
```

**元信息**：2360ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":575,"completion_tokens":393,"total_tokens":968,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":364},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":191}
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

- [x] non-empty（38 chars）
- [x] language zh (>= 5 Chinese chars)（35 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（38 chars）
- [x] maxChars 110（38 chars）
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
分析该接口存在的问题，重点关注响应速度；请直接补充必要的技术指标和验收标准。
```

**思考过程**

```text
The user wants me to optimize the prompt expression. Original: "帮我分析这个接口的问题，重点关注响应速度。可以直接帮我补充一些必要的技术指标和验收标准。"

Issues: "帮我" 口语冗余; "这个接口" 指代不明但保留; "问题" 模糊; "直接帮我补充" — "直接" 表示无需确认；"一些必要的技术指标和验收标准" ok.

Optimize: "分析该接口存在的问题，重点关注响应速度。请直接补充必要的技术指标和验收标准。"

That keeps intent. Maybe "补充" 保留。输出仅优化后的提示词。
```

**元信息**：982ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":568,"completion_tokens":147,"total_tokens":715,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":127},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":184}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

---

本报告由 `pnpm verify` 生成；结构断言不等于质量通过。质量评分与验收结论见 `docs/acceptance-report.md`。
