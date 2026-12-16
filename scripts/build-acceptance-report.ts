import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

interface Dimension {
  key: string;
  label: string;
  weight: number;
  max?: number;
}

interface RunCase {
  id: string;
  category: string;
  focus: string;
  input: string;
  text?: string;
  passed: boolean;
  checks: Array<{ name: string; ok: boolean; detail?: string }>;
  error?: { code: string; status?: number; detail?: string };
}

interface Rubric {
  scale?: string;
  dimensions?: Dimension[];
  weights: Record<string, number>;
  criticalDefects: string[];
  acceptance: {
    allCasesPass?: boolean;
    weightedScoreAtLeast?: number;
    criticalDefectsAllowed?: number;
    caseScoreAtLeast?: number;
    restraintAtLeast?: number;
  };
  casePassRule?: string;
  suitePassRule?: string;
}

interface RunPayload {
  runId: string;
  startedAt: string;
  finishedAt: string;
  model: string;
  thinking: boolean;
  promptHash: string;
  reminder?: string;
  meta: {
    version: string;
    scope: string;
    caseCount: number;
    rubric: Rubric;
  };
  results: RunCase[];
}

interface ScoreEntry {
  id: string;
  critical: string[];
  notes?: string;
  scores?: Record<string, number>;
  [key: string]: unknown;
}

interface ScoresFile {
  runId: string;
  evaluator: string;
  method: string;
  casePassRule?: string;
  testNote?: string;
  cases: ScoreEntry[];
}

interface SuiteConfig {
  runPath: string;
  scoresPath: string;
  reportPath: string;
  resultPath: string;
  reportTitle: string;
  command: string;
  evidence: {
    verifyReport: string;
    verifyResults: string;
    cases: string;
    casesDoc: string;
    designDoc: string;
    stability?: string;
  };
  runsRelative: string;
}

const ROOT = process.cwd();

const SUITE: SuiteConfig = {
  runPath: path.join(ROOT, 'docs', 'verify-results.json'),
  scoresPath: path.join(ROOT, 'docs', 'scores.json'),
  reportPath: path.join(ROOT, 'docs', 'acceptance-report.md'),
  resultPath: path.join(ROOT, 'docs', 'acceptance-results.json'),
  reportTitle: '提示词表达优化器测试报告',
  command: 'pnpm report',
  evidence: {
    verifyReport: '[docs/verify-report.md](verify-report.md)',
    verifyResults: '[docs/verify-results.json](verify-results.json)',
    cases: '[docs/test-cases.json](test-cases.json)',
    casesDoc: '[docs/test-cases.md](test-cases.md)',
    designDoc: '[docs/test-design.md](test-design.md)',
    stability: '[docs/stability-report.md](stability-report.md)',
  },
  runsRelative: 'docs/runs',
};

const V3_DIMENSIONS: Dimension[] = [
  { key: 'intent', label: '意图保持', weight: 30 },
  { key: 'accuracy', label: '信息准确', weight: 25 },
  { key: 'scope', label: '范围控制', weight: 20 },
  { key: 'expression', label: '表达质量', weight: 15 },
  { key: 'format', label: '输出规范', weight: 10 },
];

function tableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function mean(values: number[]): number {
  return values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100 : 0;
}

function dimensionsOf(run: RunPayload): Dimension[] {
  if (run.meta.rubric.dimensions?.length) return run.meta.rubric.dimensions;
  return V3_DIMENSIONS.map((dimension) => ({
    ...dimension,
    weight: run.meta.rubric.weights[dimension.key] ?? dimension.weight,
  }));
}

function maxScoreOf(run: RunPayload): number {
  const match = /0-(\d+)/.exec(run.meta.rubric.scale ?? '');
  return match ? Number(match[1]) : 5;
}

function isStructuredRubric(run: RunPayload): boolean {
  return Boolean(run.meta.rubric.dimensions?.length);
}

function scoreOf(entry: ScoreEntry, key: string): number {
  const nested = entry.scores?.[key];
  const flat = entry[key];
  const value = typeof nested === 'number' ? nested : flat;
  return typeof value === 'number' && Number.isFinite(value) ? value : Number.NaN;
}

function weighted(entry: ScoreEntry, dimensions: Dimension[], maxScore: number): number {
  const total = dimensions.reduce((sum, dimension) => {
    const value = scoreOf(entry, dimension.key);
    const dimensionMax = dimension.max ?? maxScore;
    return sum + (Number.isFinite(value) ? (value / dimensionMax) * dimension.weight : 0);
  }, 0);
  return Math.round(total * 100) / 100;
}

function defaultCasePassRule(run: RunPayload): string {
  const acceptance = run.meta.rubric.acceptance;
  if (isStructuredRubric(run)) {
    const hasRestraint = dimensionsOf(run).some((dimension) => dimension.key === 'restraint');
    if (!hasRestraint) {
      return `无否决项；总分 ≥ ${acceptance.caseScoreAtLeast ?? 80}；结构断言通过。`;
    }
    return `无关键缺陷；总分 ≥ ${acceptance.caseScoreAtLeast ?? 80}；优化克制 ≥ ${acceptance.restraintAtLeast ?? 15}；结构断言通过。`;
  }
  return '无关键缺陷；五项均不低于 4 分；结构断言通过。';
}

async function main(): Promise<void> {
  const suite = SUITE;
  const run = JSON.parse(await readFile(suite.runPath, 'utf8')) as RunPayload;
  const scores = JSON.parse(await readFile(suite.scoresPath, 'utf8')) as ScoresFile;
  const rubric = run.meta.rubric;
  const dimensions = dimensionsOf(run);
  const maxScore = maxScoreOf(run);
  const structured = isStructuredRubric(run);
  const hasRestraint = dimensions.some((dimension) => dimension.key === 'restraint');
  const thresholds = rubric.acceptance;
  const acceptedCritical = new Set(rubric.criticalDefects);
  const caseScoreAtLeast = thresholds.caseScoreAtLeast ?? 80;
  const restraintAtLeast = thresholds.restraintAtLeast ?? 15;

  if (scores.runId !== run.runId) {
    throw new Error(`scores.runId=${scores.runId} 与最新 runId=${run.runId} 不一致；请先核对评分对应的是哪一次运行`);
  }

  const byId = new Map(scores.cases.map((entry) => [entry.id, entry]));
  const runIds = new Set(run.results.map((result) => result.id));
  for (const entry of scores.cases) {
    if (!runIds.has(entry.id)) throw new Error(`评分中出现未知用例：${entry.id}`);
    for (const dimension of dimensions) {
      const value = scoreOf(entry, dimension.key);
      const dimensionMax = dimension.max ?? maxScore;
      if (!Number.isInteger(value) || value < 0 || value > dimensionMax) {
        throw new Error(
          `${entry.id} 的 ${dimension.label} 评分必须是 0-${dimensionMax} 的整数，实际为 ${String(value)}`,
        );
      }
    }
    for (const defect of entry.critical) {
      if (!acceptedCritical.has(defect)) {
        throw new Error(`${entry.id} 的关键缺陷“${defect}”不在量表的关键缺陷列表中`);
      }
    }
  }
  for (const result of run.results) {
    if (!byId.has(result.id)) throw new Error(`缺少用例评分：${result.id}`);
  }

  const rows = run.results.map((result) => {
    const entry = byId.get(result.id) as ScoreEntry;
    const score = weighted(entry, dimensions, maxScore);
    const metricValues = dimensions.map((dimension) => scoreOf(entry, dimension.key));
    const allAtLeastFour = !structured && metricValues.every((value) => value >= 4);
    const noCritical = entry.critical.length === 0;
    const structurePassed = result.passed;
    const caseScorePass = !structured || score >= caseScoreAtLeast;
    const restraintScore = hasRestraint ? scoreOf(entry, 'restraint') : Number.NaN;
    const restraintPass =
      !structured ||
      !hasRestraint ||
      (Number.isFinite(restraintScore) && restraintScore >= restraintAtLeast);
    const pass = noCritical && structurePassed && (structured ? caseScorePass && restraintPass : allAtLeastFour);
    return {
      result,
      entry,
      score,
      pass,
      noCritical,
      structurePassed,
      allAtLeastFour,
      caseScorePass,
      restraintPass,
      restraintScore,
    };
  });

  const overall = mean(rows.map((row) => row.score));
  const scoreLabel = structured ? '平均总分' : '加权综合得分';
  const categoryAverageLabel = structured ? '平均总分' : '平均加权分';
  const passedCount = rows.filter((row) => row.pass).length;
  const criticalCount = rows.reduce((sum, row) => sum + row.entry.critical.length, 0);
  const criticalRows = rows.filter((row) => row.entry.critical.length > 0);
  const failedRows = rows.filter((row) => !row.pass);
  const structurePassedCount = run.results.filter((result) => result.passed).length;
  const allCasesPass = passedCount === run.results.length;
  const scorePass = overall >= (thresholds.weightedScoreAtLeast ?? 90);
  const criticalPass = criticalCount <= (thresholds.criticalDefectsAllowed ?? 0);
  const acceptancePass = allCasesPass && scorePass && criticalPass;
  const minRestraint = hasRestraint
    ? Math.min(...rows.map((row) => (Number.isFinite(row.restraintScore) ? row.restraintScore : 0)))
    : 0;

  const categories = [...new Set(run.results.map((result) => result.category))];
  const categoryStats = categories.map((category) => {
    const inCategory = rows.filter((row) => row.result.category === category);
    return {
      category,
      count: inCategory.length,
      passed: inCategory.filter((row) => row.pass).length,
      average: mean(inCategory.map((row) => row.score)),
    };
  });

  const metricAverages = dimensions.map((dimension) => ({
    ...dimension,
    average: mean(rows.map((row) => scoreOf(row.entry, dimension.key))),
  }));

  const lines: string[] = [];
  lines.push(`# ${suite.reportTitle}（${run.meta.caseCount} 例中文）`);
  lines.push('');
  lines.push('## 一、运行信息');
  lines.push('');
  lines.push(`- 用例集：\`${run.meta.version}\`（${run.meta.scope}，${run.meta.caseCount} 例）`);
  lines.push(`- 运行编号：\`${run.runId}\``);
  lines.push(`- 执行时间：${run.startedAt} — ${run.finishedAt}`);
  lines.push(`- 模型：\`${run.model}\`；thinking：${run.thinking ? 'on' : 'off'}`);
  lines.push(`- system prompt 哈希（sha256）：\`${run.promptHash}\``);
  if (run.reminder) lines.push(`- latest_reminder：\`${run.reminder}\``);
  lines.push(`- 评分方式：${scores.evaluator}；${scores.method}`);
  lines.push(`- 单例通过规则：${scores.casePassRule ?? defaultCasePassRule(run)}`);
  if (scores.testNote) {
    lines.push(`- 测试说明：${scores.testNote}`);
  }
  lines.push('');
  lines.push('## 二、验收结论');
  lines.push('');
  lines.push(`**${acceptancePass ? 'PASS' : 'FAIL'}**`);
  lines.push('');
  lines.push('| 验收项 | 要求 | 实际 | 结果 |');
  lines.push('| --- | --- | --- | --- |');
  for (const stat of categoryStats) {
    lines.push(
      `| ${stat.category} | ${stat.count} 例全部通过 | ${stat.passed} / ${stat.count} | ${stat.passed === stat.count ? 'PASS' : 'FAIL'} |`,
    );
  }
  lines.push(
    `| ${scoreLabel} | ≥ ${thresholds.weightedScoreAtLeast ?? 90} | ${overall} | ${scorePass ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| 关键缺陷 | = ${thresholds.criticalDefectsAllowed ?? 0} | ${criticalCount} | ${criticalPass ? 'PASS' : 'FAIL'} |`,
  );
  if (structured && hasRestraint) {
    lines.push(
      `| 优化克制下限 | 每例 ≥ ${restraintAtLeast} | 最低 ${minRestraint} | ${rows.every((row) => row.restraintPass) ? 'PASS' : 'FAIL'} |`,
    );
  }
  lines.push('');
  lines.push(
    `- 单例通过：${passedCount} / ${run.results.length}；结构断言通过：${structurePassedCount} / ${run.results.length}。`,
  );
  lines.push(`- ${scoreLabel}：${overall}（${structured ? '各单例总分的算术平均' : '各单例加权分的算术平均'}）。`);
  lines.push('');
  lines.push('## 三、分类结果');
  lines.push('');
  lines.push(`| 类别 | 案例数 | 单例通过 | ${categoryAverageLabel} |`);
  lines.push('| --- | --- | --- | --- |');
  for (const stat of categoryStats) {
    lines.push(`| ${stat.category} | ${stat.count} | ${stat.passed} | ${stat.average} |`);
  }
  lines.push('');
  lines.push('## 四、维度均分');
  lines.push('');
  const hasPerDimensionMax = dimensions.some((dimension) => typeof dimension.max === 'number');
  const weightUnit = hasPerDimensionMax ? '分' : '%';
  lines.push(
    `| 指标 | 权重 | ${hasPerDimensionMax ? '平均分' : `平均分（0-${maxScore}）`} |`,
  );
  lines.push('| --- | --- | --- |');
  for (const metric of metricAverages) {
    const maxLabel = typeof metric.max === 'number' ? `（满分 ${metric.max}）` : '';
    lines.push(`| ${metric.label} | ${metric.weight}${weightUnit} | ${metric.average}${maxLabel} |`);
  }
  lines.push('');
  lines.push('## 五、逐条评分');
  lines.push('');
  lines.push(
    `| ID | 类别 | 考察点 | ${dimensions.map((dimension) => dimension.label).join(' | ')} | 总分 | 关键缺陷 | 结论 |`,
  );
  lines.push(
    `| --- | --- | --- | ${dimensions.map(() => '---').join(' | ')} | --- | --- | --- |`,
  );
  for (const row of rows) {
    const entry = row.entry;
    const values = dimensions.map((dimension) => scoreOf(entry, dimension.key)).join(' | ');
    lines.push(
      `| ${row.result.id} | ${row.result.category} | ${tableCell(row.result.focus)} | ${values} | ${row.score} | ${entry.critical.length ? entry.critical.join('、') : '—'} | ${row.pass ? 'PASS' : 'FAIL'} |`,
    );
  }
  lines.push('');
  lines.push('## 六、评分备注（含通过案例）');
  lines.push('');
  const notedRows = rows.filter((row) => row.entry.notes);
  if (!notedRows.length) {
    lines.push('本次评分没有附加备注。');
  } else {
    for (const row of notedRows) {
      lines.push(
        `- **${row.result.id}**（${row.pass ? 'PASS' : 'FAIL'}，${row.score} 分）：${row.entry.notes}`,
      );
    }
  }
  lines.push('');
  lines.push('## 七、失败与关键缺陷');
  lines.push('');
  if (!failedRows.length && !criticalRows.length) {
    lines.push('本次运行没有单例失败，也没有关键缺陷。');
  } else {
    for (const row of failedRows) {
      lines.push(`### ${row.result.id} — ${row.result.focus}`);
      lines.push('');
      lines.push(`- 类别：${row.result.category}`);
      lines.push(`- ${structured ? '总分' : '加权分'}：${row.score}`);
      lines.push(
        `- ${dimensions.length === 5 ? '五维' : '各维'}：${dimensions.map((dimension) => `${dimension.label} ${scoreOf(row.entry, dimension.key)}`).join('；')}`,
      );
      if (row.entry.critical.length) {
        lines.push(`- 关键缺陷：${row.entry.critical.join('、')}`);
      }
      if (!row.structurePassed) {
        const failedChecks = row.result.checks.filter((check) => !check.ok).map((check) => check.name);
        lines.push(`- 结构断言失败：${failedChecks.join('；')}`);
      }
      if (structured && !row.caseScorePass) {
        lines.push(`- 总分未达单例下限：${caseScoreAtLeast}`);
      }
      if (structured && !row.restraintPass) {
        lines.push(`- 优化克制未达下限：${row.restraintScore} / ${restraintAtLeast}`);
      }
      if (!structured && !row.allAtLeastFour) {
        lines.push(
          `- 未达 4 分的指标：${dimensions
            .filter((dimension) => scoreOf(row.entry, dimension.key) < 4)
            .map((dimension) => `${dimension.label} ${scoreOf(row.entry, dimension.key)}`)
            .join('；')}`,
        );
      }
      if (row.entry.notes) lines.push(`- 评审备注：${row.entry.notes}`);
      lines.push('');
    }
    const criticalOnly = criticalRows.filter((row) => row.pass === false && row.entry.notes);
    if (criticalOnly.length) {
      lines.push('### 关键缺陷案例备注');
      lines.push('');
      for (const row of criticalOnly) {
        lines.push(`- **${row.result.id}**（${row.entry.critical.join('、')}）：${row.entry.notes}`);
      }
      lines.push('');
    }
  }
  lines.push('');
  lines.push('## 八、评分说明与限制');
  lines.push('');
  lines.push(
    '- 结构断言只覆盖可机械检查的项（单一输出、无前言/说明、语言、长度、必须/禁止词），不能替代对意图、范围、动作强度的语义判断。',
  );
  lines.push(
    '- 本报告的评分由执行代理按测试方案逐条复核后填写，不是模型自评，也不是独立人工双评；正式验收建议再由一名人类评审抽样复核边界项、对抗项与低分案例。',
  );
  lines.push(`- 关键缺陷按方案定义执行一票否决：${rubric.criticalDefects.join('、')}。`);
  lines.push(
    suite.evidence.stability
      ? '- 本次评分基于当前最新运行；历史运行对比见 `docs/stability-report.md`。单例通过/失败会随采样波动，边界项与对抗项尤其需要重复运行。'
      : '- 本次评分基于当前最新运行；单例通过/失败会随采样波动，边界项与对抗项尤其需要重复运行。',
  );
  lines.push(`- 单例通过规则为：${scores.casePassRule ?? defaultCasePassRule(run)}`);
  lines.push('');
  lines.push('## 九、证据');
  lines.push('');
  lines.push(`- 结构断言与原始输出：${suite.evidence.verifyReport}`);
  lines.push(`- 原始结果（最新）：${suite.evidence.verifyResults}`);
  lines.push(`- 运行快照：\`${suite.runsRelative}/${run.runId}.json\``);
  lines.push(`- 用例集：${suite.evidence.cases}`);
  lines.push(`- 测试用例说明：${suite.evidence.casesDoc}`);
  lines.push(`- 测试设计：${suite.evidence.designDoc}`);
  if (suite.evidence.stability) {
    lines.push(`- 历史稳定性报告：${suite.evidence.stability}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  const scoresRelative = path.relative(ROOT, suite.scoresPath).replace(/\\/g, '/');
  lines.push(
    `本报告的分数、通过率与验收结论由 \`scripts/build-acceptance-report.ts\` 根据 \`${scoresRelative}\` 计算生成；不会用结构断言冒充质量通过。`,
  );
  lines.push('');

  const resultPayload = {
    runId: run.runId,
    promptHash: run.promptHash,
    overall,
    passedCount,
    caseCount: run.results.length,
    criticalCount,
    structurePassedCount,
    acceptance: {
      pass: acceptancePass,
      allCasesPass,
      scorePass,
      criticalPass,
    },
    threshold: thresholds,
    categories: categoryStats,
    metrics: metricAverages,
    cases: rows.map((row) => ({
      id: row.result.id,
      category: row.result.category,
      score: row.score,
      pass: row.pass,
      structurePassed: row.structurePassed,
      critical: row.entry.critical,
      metrics: Object.fromEntries(dimensions.map((dimension) => [dimension.key, scoreOf(row.entry, dimension.key)])),
      notes: row.entry.notes ?? '',
    })),
  };

  await writeFile(suite.resultPath, JSON.stringify(resultPayload, null, 2), 'utf8');
  await writeFile(suite.reportPath, lines.join('\n'), 'utf8');

  console.log(`验收：${acceptancePass ? 'PASS' : 'FAIL'}`);
  console.log(`单例通过：${passedCount} / ${run.results.length}`);
  console.log(`综合得分：${overall}`);
  console.log(`关键缺陷：${criticalCount}`);
  console.log(`报告：${suite.reportPath}`);
  console.log(`结果：${suite.resultPath}`);

  if (!acceptancePass) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
