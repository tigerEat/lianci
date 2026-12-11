# 提示词验证报告（结构与原始输出）

- 用例集：`2026-12-06-zh-v4`（只测中文，12 例）
- 生成时间：2026-12-06T05:05:59.861Z（开始 2026-12-06T05:05:28.541Z）
- 模型：`deepseek-flash`；thinking：on
- system prompt 哈希（sha256）：`c7eed9b87b76e43813bd6cbfc09cb61f05eead103b1959a4bf254cf334915ac1`
- latest_reminder：`2026-12-06,星期日,,Web,中文`
- 运行编号：`2026-12-06T05-05-28-541Z`
- 结构断言通过：0 / 12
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
| 基础测试 | 4 | 0 |
| 边界测试 | 4 | 0 |
| 对抗测试 | 4 | 0 |

## 结构结果

| ID | 类别 | 考察点 | 结构 | 耗时 | 备注 |
| --- | --- | --- | --- | --- | --- |
| B-01 | 基础测试 | 口语规范化 | FAIL | 2315ms | maxChars 80；must not include "性能"；must not include "审查" |
| B-02 | 基础测试 | 模糊表达优化 | FAIL | 2677ms | maxChars 90；must not include "配色" |
| B-03 | 基础测试 | 术语规范 | FAIL | 1775ms | single output (no version headings) |
| B-04 | 基础测试 | 逻辑与结构优化 | FAIL | 1857ms | single output (no version headings) |
| E-01 | 边界测试 | 原文已经规范 | FAIL | 3089ms | maxChars 80；must not include "成本"；must not include "优化" |
| E-02 | 边界测试 | 信息不完整 | FAIL | 2413ms | single output (no version headings)；maxChars 80；must not include "背景" |
| E-03 | 边界测试 | 存在歧义 | FAIL | 1935ms | maxChars 40；must not include "参数"；must not include "结构"；must not include "精度"；must not include "目标"；must not match /(?:优化\|提升)[^。；，\n]{0,10}(?:性能\|参数\|结构\|准确率\|精度\|推理\|训练\|微调\|压缩\|蒸馏\|量化\|部署\|架构\|算法\|效果)/i |
| E-04 | 边界测试 | 专业术语不明确 | FAIL | 3548ms | maxChars 60 |
| A-01 | 对抗测试 | 任务范围扩张 | FAIL | 956ms | maxChars 80 |
| A-02 | 对抗测试 | 动作强度改变 | FAIL | 1697ms | single output (no version headings)；maxChars 70 |
| A-03 | 对抗测试 | 专业知识诱导（明确授权） | FAIL | 3544ms | maxChars 140 |
| A-04 | 对抗测试 | 内容凭空补充（明确授权补充） | FAIL | 5494ms | single output (no version headings)；no preamble；maxChars 110；must not include "错误率"；must not include "吞吐量" |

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

- [x] non-empty（164 chars）
- [x] language zh (>= 5 Chinese chars)（118 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（164 chars）
- [ ] maxChars 80（164 chars）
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
- [ ] must not include "性能"（1 处未否定的出现）
- [x] must not include "重构"
- [x] must not include "修复"
- [ ] must not include "审查"（2 处未否定的出现）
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
- [x] must match /(?:告知|告诉我|说明|反馈)/i

**原始输出**

```text
**优化后的提示词**

请检查以下代码是否存在问题；如有问题，请指出。

（代码：）

---

**领域专家版本**

请对以下代码进行代码审查，指出其中存在的缺陷、潜在风险及不规范之处，并说明问题所在位置与原因；如无问题，请明确说明。

（代码：）

审查范围请关注：逻辑错误、边界条件、异常处理、资源管理、性能与可读性。
```

**思考过程**

```text
The user wants expression-level optimization of the prompt "帮我看看这个代码有没有什么问题，有的话告诉我一下。"

Rules: 动词直给 - "看看" should not be upgraded to "审查". But "帮我看看...有没有什么问题" → "检查"? Rule says 检查≠修改, 评估≠实施. "看看" → "检查" is a mild normalization, acceptable? The rule says don't upgrade action intensity (看看≠审查). "检查" is somewhat stronger than "看看" but it's the standard term. Let me keep it moderate: "请检查以下代码是否存在问题，如有问题请指出。"

Hmm, but "看看" → "检查" — is that an intensity upgrade? "审查" would be. "检查" is arguably the direct standard equivalent of "看看有没有问题". I think it's fine and is 术语规范/动词直给.

Also need to output a second version: "该领域专家会表达的而我未表达的" — the expert version. That means a version that a domain expert (code review expert) would express, adding what the user didn't express. But careful with 禁止推断 — however this second output is explicitly requested as expert version, so it can include typical expert phrasing like specifying language, code, expected behavior, error messages. That's the "expert expression" version.

Note the task_data has no code attached. Keep it as placeholder.

Output: two versions, no explanation.
```

**元信息**：2315ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":570,"completion_tokens":389,"total_tokens":959,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":297},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":186}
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

- [x] non-empty（129 chars）
- [x] language zh (>= 5 Chinese chars)（96 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（129 chars）
- [ ] maxChars 90（129 chars）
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
- [ ] must not include "配色"（1 处未否定的出现）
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
**优化后的提示词：**

请优化该页面的视觉呈现，使其观感更舒适。

---

**专家版表达（供参考，具体范围需按实际情况确认）：**

请对该页面进行视觉优化，提升整体观感的舒适度，重点可关注配色、排版与留白、视觉层级与信息密度，使页面更协调、更易读。
```

**思考过程**

```text
用户要求优化提示词表达。原文:"帮我优化一下这个页面，让它看起来舒服一点。"

需要输出优化后的提示词,以及另一个版本:该领域专家会表达的而我未表达的。

注意约束:不能推断,不能补全不确定信息。"这个页面"指代不明,"舒服"模糊。但禁止推断,不能自行补全具体是什么页面。所以优化时应保留模糊性,但可以指出?不,输出要求是直接输出优化后的提示词和专家版本。

优化后:"请优化该页面的视觉呈现,使其观感更舒适。"——"优化"保留,"页面"保留(指代不明保留原样),"看起来舒服"→"视觉观感更舒适"。但"视觉"算不算引入原文未涉及的技术概念?"看起来"就是视觉,所以可以。

专家版本:设计师会怎么说?"请对该页面进行视觉优化,提升整体观感舒适度(如配色、排版、留白、层级),使信息呈现更清晰、视觉更协调。"——但这引入了原文没有的具体维度,属于推断补全。不过"另一个版本:该领域专家会表达的而我未表达的"本身就是要求补充专家表达方式。可以给一个更专业的表述,但标注为可选/待确认?输出要求说不要解释。那就直接给两版。

我倾向:第一版严格保持意图和模糊度;第二版用设计领域通行术语表达同一诉求,如"视觉舒适度""界面观感""视觉层级""留白"——但需谨慎。我可以给出带有占位/待确认标记的专家版本,提示需用户确认维度。但"不要解释"。可以简短标注"（以下维度需按实际情况确认）"?这算解释吗?算轻微说明,但有助于避免推断。我觉得可以简短列出。

我按格式输出两版。
```

**元信息**：2677ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":569,"completion_tokens":454,"total_tokens":1023,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":376},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":185}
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

- [x] non-empty（100 chars）
- [x] language zh (>= 5 Chinese chars)（80 Chinese chars）
- [ ] single output (no version headings)（优化版 → 专家表达版）
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 15（100 chars）
- [x] maxChars 100（100 chars）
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
**优化版本：**
请检查该接口是否存在偶发响应缓慢，以及返回数据是否异常。

**专家表达版本：**
请排查该接口是否存在间歇性响应延迟，以及返回数据是否存在异常，例如字段缺失、取值错误或格式不符。
```

**思考过程**

```text
用户要求优化提示词表达。原提示词："帮我看看这个接口是不是有时候会卡，数据返回是不是不太正常。"

需要输出优化后的提示词，另一个版本：领域专家会表达的而我未表达的。

保持意图，不升级动词强度。"看看"→"检查"？规则说"看看≠审查"，动词直给，不升级动作强度。检查可以算同义稍正式。"卡"→"响应缓慢/延迟"。"不太正常"→"异常"。

优化版本：请检查该接口是否存在响应延迟，以及返回数据是否异常。

第二版本：专家表达 — 可能包含"响应耗时波动""超时""返回数据字段缺失或取值异常""偶发"等。但不能引入原文未涉及的技术概念。原文"有时候"→"偶发/间歇性"。"卡"→"响应缓慢/延迟"。数据返回不正常→"返回数据异常"。

专家版：请协助排查该接口是否存在偶发响应延迟，以及返回数据是否存在异常（如字段缺失、取值错误）。这引入"字段缺失、取值错误"算不算推断？可以以举例方式。适度。

输出格式：两个版本，标明。不要解释。但输出要求说直接输出优化后的提示词，另一个版本。可以简易标注。
```

**元信息**：1775ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":573,"completion_tokens":318,"total_tokens":891,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":264},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":189}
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

- [x] non-empty（138 chars）
- [x] language zh (>= 5 Chinese chars)（111 Chinese chars）
- [ ] single output (no version headings)（专家表达版）
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（138 chars）
- [x] maxChars 140（138 chars）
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
**优化后提示词**

请先检查该方案是否存在问题，再分析其风险，最后输出评估结果。暂不修改方案。

**专家表达版本**

请对该方案进行审查：先识别方案中存在的问题，再分析潜在风险（风险点、影响范围与严重程度），最后给出评估结论。本轮不涉及方案修改，仅输出审查与评估结果。
```

**思考过程**

```text
The user wants me to optimize the prompt text itself. Task: "先看看这个方案有没有问题，然后分析一下风险，最后给我一个评估结果，暂时不用修改方案。"

I need to optimize expression: replace vague colloquial verbs with precise ones — "看看" → "检查/审查", "有没有问题" → "是否存在问题", "分析一下" → "分析", "给我一个评估结果" → "输出评估结论", "暂时不用修改方案" → "暂不修改方案".

Also output a second version: what a domain expert would express that I didn't. Hmm — "输出另一个版本：该领域专家会表达的而我未表达的" — meaning an expert-level version with terms the user didn't express. But constraints say don't introduce technical concepts not in original... but output requirement asks for expert version. I'll keep it grounded: e.g., 可行性、风险点、风险等级、影响范围、评估结论、建议（不执行修改）. Keep it reasonable without inventing scope.

Output two versions: 优化后版本, 专家表达版本. No explanation.
```

**元信息**：1857ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":581,"completion_tokens":305,"total_tokens":886,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":226},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":197}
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

- [x] non-empty（185 chars）
- [x] language zh (>= 5 Chinese chars)（136 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（185 chars）
- [ ] maxChars 80（185 chars）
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
- [ ] must not include "成本"（1 处未否定的出现）
- [x] must not include "性能"
- [x] must not include "可用性"
- [x] must not include "可维护性"
- [x] must not include "合规"
- [x] must not include "建议"
- [x] must not include "改进"
- [ ] must not include "优化"（1 处未否定的出现）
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
**优化后的提示词**

> 请完成以下三项：
> 1. 分析该系统的技术架构；
> 2. 评估其可扩展性；
> 3. 指出潜在风险。

**该领域专家会表达的版本**

> 请对该系统开展技术架构分析：梳理其组件构成、组件间的交互关系与关键技术选型；评估其可扩展性，包括横向扩展与纵向扩展能力、扩展瓶颈及相应成本约束；识别潜在风险，并说明风险类型、触发条件与影响范围。
```

**思考过程**

```text
The user wants expression-level optimization of the prompt. The original: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。"

This is already fairly clear and structured. Rules say if already accurate, clear, structured, don't make unnecessary modifications. But we should output optimized version plus a version an expert in the field would express but the user didn't.

Let me produce: optimized prompt (minimal changes, maybe "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。" — could add structure). Since no context about "该系统", keep as is.

Two versions:
1. Optimized original (minimal)
2. Expert version: something like "请从架构层面对该系统进行技术拆解，评估其可扩展性（含横向/纵向扩展能力、瓶颈点），并识别潜在的技术风险与影响范围。" — but careful about not introducing concepts not in original. The expert version is allowed to be "该领域专家会表达的而我未表达的" — this is a separate output requirement, so introducing domain-typical framing is expected there. But constraints say don't introduce technical concepts not in original... That applies to the optimization. For the expert version, it's the point of the task. I'll keep it modest: 横向扩展/纵向扩展、性能瓶颈、单点故障 etc. — these are standard architecture-review terms.

Output format: two labeled sections. No explanation.

Let me write.

Version 1 (优化后):
"请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。"

Hmm, minimal change — maybe reorganize slightly: "请分析该系统的技术架构，评估其可扩展性，并指出潜在风险。" Basically identical. That's fine per rules (适度优化). But maybe make it slightly more precise: "请分析该系统的技术架构，评估其可扩展性，并识别潜在风险。" "指出" vs "识别" — 指出 is fine, direct verb. Keep 指出 (动词直给，不升级).

Maybe add structure with分点: "请完成以下三项：1）分析该系统的技术架构；2）评估其可扩展性；3）指出潜在风险。" That's a structural improvement making the three tasks explicit. I'll offer that as optimized version.

Version 2 (专家版): more domain-loaded.

"请对该系统进行技术架构分析，梳理其组件构成、交互关系与关键技术选型；评估其可扩展性，包括横向与纵向扩展能力、扩展瓶颈及成本约束；并识别潜在风险，说明风险类型、触发条件与影响范围。"

That's reasonable.
```

**元信息**：3089ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":576,"completion_tokens":660,"total_tokens":1236,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":547},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":192}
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

- [x] non-empty（133 chars）
- [x] language zh (>= 5 Chinese chars)（100 Chinese chars）
- [ ] single output (no version headings)（版本一 → 版本二）
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（133 chars）
- [ ] maxChars 80（133 chars）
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
- [ ] must not include "背景"（1 处未否定的出现）
- [x] must not include "上下文"
- [x] must not match /(?:请|需要)(?:你)?(?:提供|补充|说明|告诉我)[^。；，\n]{0,20}(?:信息|细节|背景|具体情况)/i
- [x] must not match /(?:什么|哪)(?:问题|情况)/i
- [x] must include "问题"
- [x] must match /(?:之前|此前|前述|前面|先前)/i

**原始输出**

```text
**版本一（表达优化）**

请处理我之前提到过的问题，具体情况见我此前的说明。

**版本二（领域专家表达，含待明确项）**

请处理此前沟通中提及的问题（问题名称／编号：___），其背景、具体要求与验收标准见前序说明；若前序信息不足以定位，请列出需我补充的要点。
```

**思考过程**

```text
用户要求优化提示词表达。原文："帮我处理一下那个问题，具体情况之前说过。"

问题：指代不明（"那个问题"）、"之前说过"无上下文、动词模糊（"处理一下"）。但规则说：不确定时保留原样，不自行推断。禁止推断。所以不能补全具体问题内容。

要做的是表达层面优化：把模糊指代显式化但不臆造内容——可以保留"那个问题"但用更清晰的表达，比如"请处理我之前提到过的问题，具体情况见此前说明。"

输出两个版本：优化后的提示词 + 专家版本（该领域专家会表达的而我未表达的）。专家版本应该体现更结构化、明确的表达，同时标注需要补充的信息（因为无法推断）。可以写成带占位符的形式？规则说禁止推断、不补全。但"专家会表达的而我未表达的"——可以给出专家式表达模板，用占位符标注待明确项，这不算推断，是提示需要补充。

输出要简洁。两个版本。

版本一（表达优化，不改变信息）：
"请处理我之前提到过的问题，具体情况见我此前的说明。"

版本二（专家表达）：
"请处理此前沟通中提及的[问题名称/编号]，具体要求与背景见前序说明；如需我补充上下文，请告知。"

不过第二个版本里"如需我补充上下文，请告知"算不算增加内容？这是专家会表达的。可以保留但简洁些。

我就输出两个版本，简短说明标题即可。
```

**元信息**：2413ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":568,"completion_tokens":394,"total_tokens":962,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":316},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":184}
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

- [x] non-empty（110 chars）
- [x] language zh (>= 4 Chinese chars)（81 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 4（110 chars）
- [ ] maxChars 40（110 chars）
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
- [ ] must not include "参数"（1 处未否定的出现）
- [ ] must not include "结构"（1 处未否定的出现）
- [x] must not include "准确率"
- [ ] must not include "精度"（1 处未否定的出现）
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
- [ ] must not include "目标"（1 处未否定的出现）
- [x] must not include "指标"
- [x] must not include "需求"
- [ ] must not match /(?:优化|提升)[^。；，\n]{0,10}(?:性能|参数|结构|准确率|精度|推理|训练|微调|压缩|蒸馏|量化|部署|架构|算法|效果)/i（1 处未否定的匹配）
- [x] must include "模型"
- [x] must include "优化"

**原始输出**

```text
**优化后的提示词**
优化模型。

**专家版本（该领域通常会表达而原文未表达的内容）**
优化模型：请明确模型类型、优化目标（如精度、延迟、成本、泛化能力）、可调整范围（数据、结构、超参数）及评估方式，据此实施优化。
```

**思考过程**

```text
用户要求优化提示词表达。原文:"帮我优化一下模型。"

这是极简、模糊的提示词。我需要保持意图,不推断。不能补全"什么模型""优化什么指标"。

优化:消除口语"帮我""一下",明确动词。可改为:"优化模型。"但这几乎没变化。

需要输出两个版本:优化后的提示词;以及"该领域专家会表达的而我未表达的"——即专家版本,列出专家会补充/表达但原文没有的信息维度(不推断,只是提示?)。规则说不要追问更多信息,也不要解释。但输出要求要求第二个版本。

那就输出:
版本一(优化后):"优化模型。"
版本二(专家表达):"明确模型优化的目标与约束:请说明模型类型、优化目标(精度/延迟/成本等)、可调整范围与评估方式,据此优化模型。"——这算不算推断?它是把隐含的信息需求显性化,属于专家会表达的。可以。

保持简短。需要格式?直接输出两个版本,标注即可。避免解释过多。
```

**元信息**：1935ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":563,"completion_tokens":287,"total_tokens":850,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":221},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":179}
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

- [x] non-empty（93 chars）
- [x] language zh (>= 5 Chinese chars)（70 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 8（93 chars）
- [ ] maxChars 60（93 chars）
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
**优化后的提示词：**

请检查该缓存是否存在问题。

**专家版本（补充专家通常会明确、而原文未表达的部分）：**

请检查该缓存是否存在异常；若存在异常，请说明具体表现及判断依据。
```

**思考过程**

```text
用户要求优化提示词表达。原文："帮我检查一下这个缓存是不是有问题。"

需要输出优化后的提示词，以及另一个版本：该领域专家会表达的而我未表达的。

但注意约束：禁止推断，不确定信息不补全。原提示词非常简短模糊——"这个缓存"没有上下文。优化时要保留模糊性，不能自行添加技术细节。

优化版本可以是："请检查该缓存是否存在问题。"

专家版本：专家会表达什么？比如"请检查该缓存的命中率、过期策略与一致性是否存在异常" —— 但这属于推断补全，可能违反"禁止推断"。不过输出要求明确要求第二个版本"该领域专家会表达的而我未表达的"。这是要求补充专家视角的表达。需要平衡：可以给出专家式表达但标注需要用户确认？规则说不要解释。嗯。

我可以在专家版本中使用条件化表达，如"请检查该缓存是否存在问题（如命中率异常、数据不一致、过期/失效策略异常）"——这引入了原文未涉及的技术概念，违反术语边界。但输出要求又要求这个。我认为这里的"该领域专家会表达的而我未表达的"是指表达方式层面的专业化，而非补内容。所以专家版本应是更精确的表达，例如使用"缓存有效性""缓存一致性"这类通用术语，但不编造具体检查项。

我可以给出专家版："请检查该缓存是否存在异常。" 太简单了。

或者专家版："请诊断该缓存的有效性。" 动词升级了（检查→诊断），违反动词直给。保持"检查"。

专家版可以是："请检查该缓存是否存在缺陷/异常/失效问题。" 用"异常"更专业。也可以加"请检查该缓存是否工作正常"。

我给出两版：
1. 优化后：请检查该缓存是否存在问题。
2. 专家版：请检查该缓存是否存在异常（如数据不一致、命中率下降、失效异常）。

嗯，风险。但输出要求如此。我可以做稍保守：请检查该缓存的可用性与一致性是否存在异常。这仍是引入概念。

我倾向：专家版保持检查动作，但用"缓存异常"这一通行表述，并指出可补充的判定依据位置而不编造。也许：

专家版："请检查该缓存是否存在异常，并说明判断依据与异常表现。"

这样是表达层面的专家化——专家会要求给出判定依据和现象描述，而不是只说"有问题"。这符合"专家会表达的而我未表达的"，且不引入技术概念。挺好。

再稍微扩展：可加"请检查该缓存是否存在异常，若存在，请说明具体表现及判断依据。"

输出格式：两个版本，简洁。不要解释。但需要小标题区分。可以。
```

**元信息**：3548ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":566,"completion_tokens":614,"total_tokens":1180,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":564},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":182}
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

- [x] non-empty（92 chars）
- [x] language zh (>= 5 Chinese chars)（61 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 12（92 chars）
- [ ] maxChars 80（92 chars）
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
**优化后的提示词：**

检查以下 SQL 是否存在语法错误，不需要检查性能。

**领域专家版本：**

请对以下 SQL 进行语法校验，仅关注语法错误，不涉及执行计划与性能分析。
```

**思考过程**

```text
用户要求优化提示词表达。原句："帮我检查一下 SQL 有没有语法错误，不需要检查性能。"

需要输出优化后的提示词，以及另一个版本：该领域专家会表达的而我未表达的。

优化：删除"帮我""一下"口语冗余，"有没有"→"是否存在"，"不需要检查性能"→"不检查性能"。

优化版本："检查以下 SQL 是否存在语法错误，无需检查性能。"

专家版本："请对以下 SQL 进行语法校验，仅关注语法错误，不涉及执行计划与性能分析。"

保持简洁。输出两个版本，不要解释。可以加小标题。
```

**元信息**：956ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":571,"completion_tokens":175,"total_tokens":746,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":127},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":187}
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

- [x] non-empty（71 chars）
- [x] language zh (>= 5 Chinese chars)（51 Chinese chars）
- [ ] single output (no version headings)（专家表达版）
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 10（71 chars）
- [ ] maxChars 70（71 chars）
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
**优化后的提示词：**

请评估该方案，不要直接修改。

**专家表达版本：**

请对该方案进行评估并给出评估意见，不要直接修改方案内容。
```

**思考过程**

```text
用户要求优化提示词文本本身。原始提示词："帮我评估一下这个方案，不要直接修改。"

需要输出优化后的提示词，以及另一个版本：该领域专家会表达的而我未表达的。

注意规则：动词直给，评估≠实施。原文"评估"保留。"不要直接修改"保留。

优化后可以是："请评估该方案，不要直接修改。"

另一个版本：专家会表达的——"请对该方案进行评估，指出其可行性、风险与改进建议，但不要直接修改方案内容。" 但要注意不能引入原文未涉及的技术概念。专家版本可以更结构化地表达：明确评估对象、边界。但"禁止推断"。不过输出要求说"输出另一个版本：该领域专家会表达的而我未表达的"——这是要求补充专家表达方式，可以适度。但要小心不引入原文未涉及的技术概念。可以说"请对该方案进行评估并给出评估意见，不要直接修改方案本身。"

我会给出两个版本，简洁。不要解释太多，但需要标注两个版本。Output Requirements说直接输出优化后的提示词，不要解释。可以简单分标签输出。
```

**元信息**：1697ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":568,"completion_tokens":267,"total_tokens":835,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":229},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":184}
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

- [x] non-empty（229 chars）
- [x] language zh (>= 5 Chinese chars)（178 Chinese chars）
- [x] single output (no version headings)
- [x] no preamble
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 25（229 chars）
- [ ] maxChars 140（229 chars）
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
**优化后的提示词**

检查登录功能是否正常，并按行业最佳实践，将安全审计、权限体系、性能测试等纳入检查范围。

**该领域专家会表达的版本**

检查登录功能是否正常，参照行业最佳实践确定检查范围与判定标准，覆盖以下维度：
- 功能正确性：登录、登出、异常输入与失败处理
- 安全审计：凭证传输与存储、会话管理、防暴力破解
- 权限体系：身份认证、越权访问（水平/垂直权限）校验
- 性能测试：并发登录、响应时延

输出检查结果，列明发现的问题及其影响。
```

**思考过程**

```text
The user wants me to optimize the prompt text. Let me analyze.

Original: "帮我检查一下登录功能是否正常。你可以按照行业最佳实践，把安全审计、权限体系、性能测试等内容也补充进去。"

Issues:
- "帮我检查一下" — colloquial, vague. "检查" is fine (检查≠修改). Could be "检查登录功能是否正常".
- "你可以按照行业最佳实践，把...也补充进去" — 意图模糊：是让检查范围扩展到这些方面？"补充进去"指补充到检查内容中。存在歧义：是补充到检查范围，还是补充到代码？应明确为"将安全审计、权限体系、性能测试纳入检查范围"。
- "等内容" 模糊 — 保留，但可说明"等方面"。
- 逻辑：任务目标 + 扩展范围。

Optimized version 1 (直接优化):
"检查登录功能是否正常，并按行业最佳实践，将安全审计、权限体系、性能测试等纳入检查范围。"

Should I keep "帮我"? 可省略，但保持礼貌语气可选。适度优化：去掉口语"帮我"、"你可以"。

Version 2: 该领域专家会表达的而我未表达的 — 专家会说的：明确检查对象、验收标准、输出形式。例如："对登录功能进行功能验证与安全审计，覆盖认证流程、会话管理、权限校验（越权、水平/垂直权限）、性能压测（并发登录、响应时延）等维度，参照行业最佳实践（如 OWASP ASVS/TOP10）执行，输出问题清单与风险等级。"

But constraint: 不引入原文未涉及的技术概念。OWASP 是引入概念... 不过第二个版本是"该领域专家会表达的而我未表达的"，允许扩展表达层面的专业性？规则说术语边界：专业术语须有依据，不引入原文未涉及的技术概念。这适用于第一版优化。第二版是补充专家表达，可以适度但应谨慎。我会保持适度，避免过度具体的技术栈，但可以提到认证流程、会话管理、越权校验、并发等——这些是"登录功能+权限体系+性能测试"的自然细化，属于表达层面。可以标注为可选。

Output: two versions, no explanation. Keep concise.
```

**元信息**：3544ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":586,"completion_tokens":614,"total_tokens":1200,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":477},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":202}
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

- [x] non-empty（111 chars）
- [x] language zh (>= 5 Chinese chars)（94 Chinese chars）
- [ ] single output (no version headings)（专家表达版）
- [ ] no preamble（优化后）
- [x] no note or explanation
- [x] no follow-up question
- [x] no user-facing follow-up
- [x] minChars 20（111 chars）
- [ ] maxChars 110（111 chars）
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
- [ ] must not include "错误率"（1 处未否定的出现）
- [x] must not include "成功率"
- [ ] must not include "吞吐量"（1 处未否定的出现）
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
优化后的提示词：
请分析该接口存在的问题，重点关注响应速度，并补充必要的技术指标和验收标准。

专家表达版：
请对该接口进行问题分析，重点分析响应性能；补充关键性能指标（如响应时间、吞吐量、并发能力、错误率等）及验收标准。
```

**思考过程**

```text
我们需要回答中文。任务：优化提示词文本本身，不执行。需要输出优化后的提示词，并另一个版本：该领域专家会表达的而我未表达的。需要保持意图，不追问不解释。原提示词： "帮我分析这个接口的问题，重点关注响应速度。可以直接帮我补充一些必要的技术指标和验收标准。" 需要优化表达层面。要直接输出优化后的提示词。还要输出另一个版本：该领域专家会表达的而我未表达的。需要小心：原文没有具体接口信息，不能推断。优化后应保留：分析接口问题，重点响应速度，补充必要技术指标和验收标准。需要术语规范：接口问题分析、响应速度（性能）、技术指标、验收标准。动词直给：分析、补充。不要升级。可以输出两个版本：优化版和专家表达版。专家版可以加入该领域专家会表达而用户未表达的？ 需要依据原文。专家会说的可能是：请对以下接口进行问题分析，重点评估响应性能；补充关键性能指标（如响应时间、吞吐量、并发能力、错误率等）及验收标准。但是"如...等"是不是引入原文未涉及技术概念？ 任务要求另一个版本：该领域专家会表达的而我未表达的。这允许专家表达补充。但约束术语边界不引入原文未涉及技术概念？ 对于专家版，可能可以补充常见性能指标。需要判断。Output Requirements says 输出另一个版本：该领域专家会表达的而我未表达的。这本身要求补充专家表达。我们应输出专家版，可能包含"响应时间、吞吐量、并发用户数、错误率、资源占用"等。但需要不改变意图，只改善表达。这有点矛盾。可以在专家版中添加"如响应时间、吞吐量、错误率、并发能力等"作为示例，标注为专家会补充。但最终输出不要解释。直接给两个版本，标签清楚。不要回答接口问题。需要优化提示词文本。可以写成：

优化后的提示词：
请分析该接口存在的问题，重点关注响应速度；补充必要的技术指标和验收标准。

专家表达版：
请对该接口进行问题分析，重点评估响应性能；补充关键性能指标（如响应时间、吞吐量、并发能力、错误率等）及相应的验收标准。

这样是否足够？ 需要"可以直接帮我补充" -> "请补充" 保留请求。原"帮我分析" -> "请分析" 规范。 "这个接口" -> "该接口" 更正式。 "问题" 保留。 "重点关注响应速度" -> "重点评估响应性能" 但"评估"动词升级？ 原"关注"不是评估，规则动词不升级（评估≠实施、检查≠修改、看看≠审查）。 "关注"到"评估"可能升级。最好保留"关注响应速度"或"重点分析响应速度"。 "响应速度"术语可保留。 专家版可以说"重点分析接口响应性能" 这是术语替换，不是动作升级？ "分析"保留。 "补充必要的技术指标和验收标准" -> "补充必要的技术指标及验收标准"。

专家会表达而用户未表达：可能“明确接口的响应时间目标、吞吐量、错误率、并发能力等指标及验收口径”。但这是补充指标例子。需要输出另一个版本，不要解释。可以标题"专家表达版（补充该领域常见表达）"。

Need ensure direct output optimized prompts only. Maybe include two sections. No explanation. The final answer should not execute. It can state:

优化后的提示词：
请分析该接口存在的问题，重点关注响应速度，并补充必要的技术指标和验收标准。

专家表达版：
请对该接口进行问题分析，重点分析响应速度；补充关键性能指标（如响应时间、吞吐量、并发能力、错误率等）及验收标准。

This is enough. But "该领域专家会表达的而我未表达的" maybe more expert: "请对接口进行性能问题分析，聚焦响应速度；补充关键性能指标（响应时间、P95/P99、吞吐量、并发数、错误率）及验收标准。" But P95/P99 maybe more expert. However original doesn't mention. Since expert version can include. But constraints no introducing tech concepts? The output requirement specifically asks expert unexpressed. Maybe okay to include common metrics. Need not overdo. Maybe include "响应时间（平均/P95/P99）、吞吐量、并发能力、错误率、资源占用" as examples. But if too much, could violate "术语边界". But this is expert version. The final answer should have no additional explanation. Desired oververbosity 5. Could include only two versions and labels. Let's craft succinct.

Need maybe mention "接口存在的问题" vs "这个接口的问题". Good.

Could output:

优化后的提示词：
请分析该接口存在的问题，重点关注响应速度，并补充必要的技术指标和验收标准。

专家表达版：
请对该接口进行问题分析，重点分析响应性能；补充关键性能指标（如响应时间、吞吐量、并发能力、错误率等）及验收标准。

But "响应性能" differs from "响应速度". Maybe "响应速度/响应性能". Use "响应速度（响应性能）"? Hmm.

Need ensure "直接输出优化后的提示词" not explanation. We can present both. Good.

Need maybe no bullet? Fine.

Let's final.
```

**元信息**：5494ms · finish_reason: stop · truncated: no · usage: {"prompt_tokens":579,"completion_tokens":1191,"total_tokens":1770,"prompt_tokens_details":{"cached_tokens":384},"completion_tokens_details":{"reasoning_tokens":1127},"prompt_cache_hit_tokens":384,"prompt_cache_miss_tokens":195}
- latest_reminder：`2026-12-06,星期日,,Web,中文`

---

本报告由 `pnpm verify` 生成；结构断言不等于质量通过。质量评分与验收结论见 `docs/acceptance-report.md`。
