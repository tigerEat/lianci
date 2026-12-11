# v4 run4 契约冲突记录（未计分）

- 运行编号：`2026-12-06T05-05-28-541Z`
- 提示词哈希：`c7eed9b87b76e43813bd6cbfc09cb61f05eead103b1959a4bf254cf334915ac1`
- 结构断言：0 / 12
- 原因：当前 `OPTIMIZER_SYSTEM_PROMPT` 的 Output Requirements 新增：

  > - 输出另一个版本：该领域专家会表达的而我未表达的

  v4 的硬性输出契约是“只输出一个优化后的提示词”。本轮 12 条输出全部按新指令给出了两个版本（“优化后的提示词”+“领域专家版本”），因此结构断言全部失败。这不是模型在 v4 口径下的质量结果，而是**测试契约与提示词契约冲突**。

## 证据

- 原始结果：`docs/archive/verify-results-v4-run4-contract-mismatch.json`
- 结构报告：`docs/archive/verify-report-v4-run4-contract-mismatch.md`
- 运行快照：`docs/runs/2026-12-06T05-05-28-541Z.json`

## 处理

本轮不计入验收，不写入 `docs/scores.json`。当前有效验收恢复为 run3（提示词 `63f89f38…`，11/12，E-01 FAIL）。

## 待确认

1. 把“专家版本”移到任务增强版，表达版恢复单输出，继续使用 v4；或
2. 保留双版本作为新产品契约，另行设计 v5 的双版本测试与评分；或
3. 撤销新增行，恢复表达版单输出并按 v4 重跑。
