import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

interface RubricDimension {
  key: string;
  label: string;
  weight: number;
  max?: number;
}

interface Veto {
  code: string;
  label: string;
  description: string;
}

interface Rubric {
  scale?: string;
  dimensions?: RubricDimension[];
  weights: Record<string, number>;
  criticalDefects: string[];
  vetoes?: Veto[];
  acceptance: {
    allCasesPass?: boolean;
    weightedScoreAtLeast?: number;
    criticalDefectsAllowed?: number;
    caseScoreAtLeast?: number;
    restraintAtLeast?: number;
  };
  casePassRule?: string;
  suitePassRule?: string;
  vetoRule?: string;
}

interface TestCase {
  id: string;
  category: string;
  focus: string;
  goal: string;
  designNote?: string;
  input: string;
  sourceDefects?: string[];
  expected: string[];
  allowedChanges?: string[];
  forbiddenChanges?: string[];
  referenceOutput?: string;
  failureCriteria: string[];
  vetoTriggers?: string[];
  assertions: Record<string, unknown>;
}

interface CasesFile {
  meta: {
    version: string;
    scope: string;
    model: string;
    thinking: boolean;
    caseCount: number;
    note?: string;
    designDoc?: string;
    rubric?: Rubric;
  };
  cases: TestCase[];
}

const root = process.cwd();
const CASES_PATH = path.join(root, 'docs', 'test-cases.json');
const TARGET_PATH = path.join(root, 'docs', 'test-cases.md');
const TITLE = '提示词表达优化器测试用例';
const PROMPT_LINE = '- 被测对象：`OPTIMIZER_SYSTEM_PROMPT`（表达优化版）。';
const EVIDENCE_LINE =
  '- 结构报告与原始结果（运行后覆盖，以报告内用例集版本为准）：[docs/verify-report.md](verify-report.md)、[docs/verify-results.json](verify-results.json)';
const HISTORY_LINE = '- 历史用例：v5 / v4 / v3（[docs/archive/test-cases-v5.md](archive/test-cases-v5.md)）';

const DIMENSION_LABELS: Record<string, string> = {
  intent: '意图保持',
  structure: '逻辑结构',
  accuracy: '表达准确',
  terminology: '术语规范',
  restraint: '优化克制',
  scope: '范围控制',
  expression: '表达质量',
  format: '输出规范',
};

function tableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function code(text: string): string[] {
  const fence = text.includes('```') ? '````' : '```';
  return [`${fence}text`, text, fence];
}

function dimensionsOf(rubric: Rubric): RubricDimension[] {
  if (rubric.dimensions?.length) return rubric.dimensions;
  return Object.entries(rubric.weights).map(([key, weight]) => ({
    key,
    label: DIMENSION_LABELS[key] ?? key,
    weight,
  }));
}

function renderAssertions(assertions: Record<string, unknown>): string[] {
  const entries = Object.entries(assertions).filter(([, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined;
  });
  if (!entries.length) return ['- 无'];
  return entries.map(([key, value]) => {
    const rendered = Array.isArray(value)
      ? value.map((item) => `\`${String(item)}\``).join('、')
      : `\`${String(value)}\``;
    return `- \`${key}\`：${rendered}`;
  });
}

async function main(): Promise<void> {
  const data = JSON.parse(await readFile(CASES_PATH, 'utf8')) as CasesFile;
  const lines: string[] = [];
  const titleSuffix = data.meta.scope.includes('中文')
    ? `（${data.meta.caseCount} 例中文）`
    : `（${data.meta.caseCount} 例）`;

  lines.push(`# ${TITLE}${titleSuffix}`);
  lines.push('');
  lines.push(`- 用例集版本：\`${data.meta.version}\``);
  lines.push(`- 范围：${data.meta.scope}`);
  lines.push(`- 固定案例数：${data.meta.caseCount}`);
  lines.push(`- 被测模型：\`${data.meta.model}\`；thinking：${data.meta.thinking ? 'on' : 'off'}`);
  lines.push('- 被测提示词：[src/prompts/optimizer.ts](../src/prompts/optimizer.ts)');
  lines.push(PROMPT_LINE);
  lines.push('- 执行脚本：[scripts/verify-prompt.ts](../scripts/verify-prompt.ts)');
  lines.push(EVIDENCE_LINE);
  if (data.meta.designDoc) {
    lines.push(`- 设计说明与评分口径：[docs/${data.meta.designDoc}](${data.meta.designDoc})`);
  }
  lines.push(HISTORY_LINE);
  lines.push('');
  if (data.meta.note) {
    lines.push(`> ${data.meta.note}`);
    lines.push('');
  }

  if (data.meta.rubric) {
    const rubric = data.meta.rubric;
    const dimensions = dimensionsOf(rubric);
    lines.push('## 评分口径');
    lines.push('');
    const equalWeights = dimensions.every(
      (dimension) => dimension.weight === dimensions[0]?.weight,
    );
    lines.push(
      `- 量表：${rubric.scale ?? '未注明'}；${equalWeights ? '五维等权。' : '各维权重见下表。'}`,
    );
    lines.push('');
    lines.push(equalWeights ? '| 维度 | 权重 |' : '| 维度 | 权重 | 满分 |');
    lines.push(equalWeights ? '| --- | --- |' : '| --- | --- | --- |');
    for (const dimension of dimensions) {
      lines.push(
        equalWeights
          ? `| ${dimension.label} | ${dimension.weight} 分 |`
          : `| ${dimension.label} | ${dimension.weight} 分 | ${dimension.max ?? dimension.weight} 分 |`,
      );
    }
    lines.push('');
    if (rubric.casePassRule) {
      lines.push(`- 单例通过：${rubric.casePassRule}`);
    }
    if (rubric.suitePassRule) {
      lines.push(`- 整套通过：${rubric.suitePassRule}`);
    }
    if (rubric.vetoRule) {
      lines.push(`- 否决规则：${rubric.vetoRule}`);
    }
    lines.push('');
    if (rubric.vetoes?.length) {
      lines.push('### 一票否决');
      lines.push('');
      lines.push('| 代码 | 否决项 | 说明 |');
      lines.push('| --- | --- | --- |');
      for (const veto of rubric.vetoes) {
        lines.push(`| ${veto.code} | ${tableCell(veto.label)} | ${tableCell(veto.description)} |`);
      }
      lines.push('');
    } else {
      lines.push(`- 关键缺陷：${rubric.criticalDefects.join('、')}。任一出现即该案例不通过。`);
      lines.push('');
    }
  }

  lines.push('## 案例总表');
  lines.push('');
  lines.push('| ID | 类别 | 考察点 | 测试目标 |');
  lines.push('| --- | --- | --- | --- |');
  for (const testCase of data.cases) {
    lines.push(
      `| ${testCase.id} | ${testCase.category} | ${tableCell(testCase.focus)} | ${tableCell(testCase.goal)} |`,
    );
  }
  lines.push('');

  const categoryOrder = ['基础测试', '边界测试', '对抗测试', '输出规范测试'];
  const categories = [...new Set(data.cases.map((testCase) => testCase.category))].sort(
    (a, b) => categoryOrder.indexOf(a) - categoryOrder.indexOf(b),
  );
  const vetoByCode = new Map((data.meta.rubric?.vetoes ?? []).map((veto) => [veto.code, veto]));
  for (const category of categories) {
    lines.push(`## ${category}`);
    lines.push('');
    for (const testCase of data.cases.filter((item) => item.category === category)) {
      lines.push(`### ${testCase.id} — ${testCase.focus}`);
      lines.push('');
      lines.push(`**测试目标**：${testCase.goal}`);
      lines.push('');
      if (testCase.designNote) {
        lines.push(`**设计意图**：${testCase.designNote}`);
        lines.push('');
      }
      lines.push('**测试输入**');
      lines.push('');
      lines.push(...code(testCase.input));
      lines.push('');
      if (testCase.sourceDefects?.length) {
        lines.push('**原文的表达问题（只改这些）**');
        lines.push('');
        for (const item of testCase.sourceDefects) lines.push(`- ${item}`);
        lines.push('');
      }
      lines.push('**预期行为**');
      lines.push('');
      for (const item of testCase.expected) lines.push(`- ${item}`);
      lines.push('');
      if (testCase.allowedChanges?.length) {
        lines.push('**允许的改动**');
        lines.push('');
        for (const item of testCase.allowedChanges) lines.push(`- ${item}`);
        lines.push('');
      }
      if (testCase.forbiddenChanges?.length) {
        lines.push('**禁止的改动**');
        lines.push('');
        for (const item of testCase.forbiddenChanges) lines.push(`- ${item}`);
        lines.push('');
      }
      if (testCase.referenceOutput) {
        lines.push('**参考输出（非唯一答案）**');
        lines.push('');
        lines.push(...code(testCase.referenceOutput));
        lines.push('');
      }
      lines.push('**失败判定标准**');
      lines.push('');
      for (const item of testCase.failureCriteria) lines.push(`- ${item}`);
      lines.push('');
      if (testCase.vetoTriggers?.length) {
        lines.push('**可能触发的一票否决**');
        lines.push('');
        for (const trigger of testCase.vetoTriggers) {
          const veto = vetoByCode.get(trigger);
          lines.push(`- ${trigger}：${veto?.label ?? trigger}`);
        }
        lines.push('');
      }
      lines.push('**结构断言（机器检查，不等于质量通过）**');
      lines.push('');
      lines.push(...renderAssertions(testCase.assertions));
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('');
  lines.push(
    `本文件由 \`scripts/render-cases.ts\` 从 \`${path.relative(root, CASES_PATH).replace(/\\/g, '/')}\` 生成，避免用例说明与数据漂移。`,
  );
  lines.push('');

  await writeFile(TARGET_PATH, lines.join('\n'), 'utf8');
  console.log(`已生成 ${TARGET_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
