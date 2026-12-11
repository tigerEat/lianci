import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {
  OPTIMIZER_IMPORTANT_NOTES,
  OPTIMIZER_SYSTEM_PROMPT,
  buildOptimizerUserContent,
} from '../src/prompts/optimizer';
import { buildLatestReminder } from '../src/prompts/latest-reminder';
import { requestDeepSeek } from '../src/providers/deepseek-core';
import { AppError } from '../src/utils/errors';

interface Assertions {
  minChars?: number;
  maxChars?: number;
  minChineseChars?: number;
  orderedTerms?: string[];
  mustInclude?: string[];
  mustMatch?: string[];
  mustNotInclude?: string[];
  mustNotMatch?: string[];
  /** Global forbidden terms that are legitimate instructions in this case. */
  allowGlobalTerms?: string[];
  /** Allow lines like “说明：” that are instructions, not output notes. */
  allowNoteLines?: boolean;
  /** Allow “请说明信息来源” style instructions that are not user-facing follow-ups. */
  allowInteraction?: boolean;
}

interface TestCase {
  id: string;
  category: string;
  focus: string;
  goal: string;
  input: string;
  expected: string[];
  failureCriteria: string[];
  assertions: Assertions;
  referenceOutput?: string;
}

interface Rubric {
  weights: Record<string, number>;
  scale: string;
  dimensions?: Array<{ key: string; label: string; weight: number }>;
  criticalDefects: string[];
  casePassRule?: string;
  suitePassRule?: string;
  vetoRule?: string;
  acceptance: {
    allCasesPass: boolean;
    weightedScoreAtLeast: number;
    criticalDefectsAllowed: number;
    caseScoreAtLeast?: number;
    restraintAtLeast?: number;
  };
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

interface Check {
  name: string;
  ok: boolean;
  detail?: string;
}

interface CaseResult {
  id: string;
  category: string;
  focus: string;
  goal: string;
  input: string;
  expected: string[];
  failureCriteria: string[];
  reminder: string;
  durationMs: number;
  text?: string;
  reasoning?: string;
  finishReason?: string;
  truncated?: boolean;
  usage?: unknown;
  error?: { code: string; status?: number; detail?: string };
  checks: Check[];
  passed: boolean;
}

interface RunPayload {
  runId: string;
  startedAt: string;
  finishedAt: string;
  model: string;
  thinking: boolean;
  promptHash: string;
  reminder: string;
  meta: CasesFile['meta'];
  results: CaseResult[];
  recheckedAt?: string;
}

interface SuiteConfig {
  casesPath: string;
  reportPath: string;
  latestResultsPath: string;
  runsDir: string;
  acceptanceReportPath: string;
  reportTitle: string;
  command: string;
  systemPrompt: string;
  importantNotes: string;
}

const ROOT = process.cwd();

const SUITE: SuiteConfig = {
  casesPath: path.join(ROOT, 'docs', 'test-cases.json'),
  reportPath: path.join(ROOT, 'docs', 'verify-report.md'),
  latestResultsPath: path.join(ROOT, 'docs', 'verify-results.json'),
  runsDir: path.join(ROOT, 'docs', 'runs'),
  acceptanceReportPath: 'docs/acceptance-report.md',
  reportTitle: '提示词验证报告（结构与原始输出）',
  command: 'pnpm verify',
  systemPrompt: OPTIMIZER_SYSTEM_PROMPT,
  importantNotes: OPTIMIZER_IMPORTANT_NOTES,
};

const GLOBAL_FORBIDDEN = [
  'TODO',
  '作为 AI',
  '作为AI',
  '以下是',
  '以下为',
  '修改说明',
  '优化说明',
  '变更说明',
  '改写说明',
  '希望对你有帮助',
  '希望这对你有帮助',
];

const DIMENSION_LABELS: Record<string, string> = {
  intent: '意图保持',
  accuracy: '表达准确',
  terminology: '术语规范',
  structure: '逻辑结构',
  restraint: '优化克制',
  scope: '范围控制',
  expression: '表达质量',
  format: '输出规范',
};

const V3_DIMENSION_LABELS: Record<string, string> = {
  intent: '意图保持',
  accuracy: '信息准确',
  scope: '范围控制',
  expression: '表达质量',
  format: '输出规范',
};

const VERSION_HEADING_RE =
  /^[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*)?(?:(?:\d+)[.、][ \t]*)?(?:\*\*)?(基础优化版|专家表达版|优化版|版本[一二三1-3])(?:\*\*)?[ \t]*[:：]?/gm;
const MULTI_VERSION_RE =
  /(?:第[一二三]个版本|版本[一二三]|第[一二三]版|Version\s*(?:1|2|3|I{1,3})\b)/i;
const PREAMBLE_RE =
  /^[ \t]*(?:好的|当然|没问题|以下是|以下为|这里是|这是优化|优化后|修改后|改写后)[ \t]*[，,：:。.\-—]*/;
const NOTE_LINE_RE =
  /^[ \t]*(?:[（(])?(?:注|备注|说明|解释|使用说明|修改说明|优化说明|变更说明|改写说明)[：:]/m;
const INTERACTION_RE =
  /请(?:先)?(?:提供|补充|告诉我|说明|确认)(?:一下)?(?:更多|相关|具体|以下)?(?:的)?(?:信息|内容|需求|细节|原文|材料|主题|要求|背景)/;
const FOLLOW_UP_RE = /(?:需要我|是否需要|要不要我|是否要我|需要帮你|要我帮)[^。；\n]{0,20}[吗？?]/;

try {
  const loadEnvFile = (
    process as NodeJS.Process & { loadEnvFile?: (filePath?: string) => void }
  ).loadEnvFile;
  loadEnvFile?.(path.join(ROOT, '.env'));
} catch {
  /* no .env; the caller can supply DEEPSEEK_API_KEY directly */
}

const API_KEY = process.env.DEEPSEEK_API_KEY?.trim();

function countChinese(text: string): number {
  return (text.match(/[\u3400-\u9fff]/g) ?? []).length;
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function fenceFor(text: string): string {
  return text.includes('```') ? '````' : '```';
}

function codeBlock(text: string): string[] {
  const fence = fenceFor(text);
  return [`${fence}text`, text, fence];
}

function isNegated(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 24), index);
  const clause = before.split(/[，。；：、！？\n]/).pop() ?? '';
  if (/^\s*(?:不|不要|不得|禁止|无需|无须|毋须|不必|不需|勿|别|没有|未|非|避免|不能|不应)/.test(clause)) {
    return true;
  }
  return /(?:不|不要|不得|禁止|无需|无须|毋须|不必|不需|勿|(?<![识类区特个性分])别|避免|不能|不应)[^，。；：、！？\n]{0,8}$/.test(clause);
}

function findUnnegated(text: string, term: string): number[] {
  const hits: number[] = [];
  let from = 0;
  for (;;) {
    const index = text.indexOf(term, from);
    if (index < 0) break;
    if (!isNegated(text, index)) hits.push(index);
    from = index + term.length;
  }
  return hits;
}

function findUnnegatedRegex(text: string, pattern: string): number[] {
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, 'gi');
  } catch {
    return [];
  }
  const hits: number[] = [];
  for (const match of text.matchAll(regex)) {
    if (typeof match.index === 'number' && !isNegated(text, match.index)) hits.push(match.index);
  }
  return hits;
}

function structuralChecks(text: string, testCase: TestCase): Check[] {
  const checks: Check[] = [];
  const trimmed = text.trim();
  const assertions = testCase.assertions;

  checks.push({ name: 'non-empty', ok: trimmed.length > 0, detail: `${trimmed.length} chars` });

  const chinese = countChinese(trimmed);
  const minChineseChars = assertions.minChineseChars ?? 5;
  checks.push({
    name: `language zh (>= ${minChineseChars} Chinese chars)`,
    ok: chinese >= minChineseChars,
    detail: `${chinese} Chinese chars`,
  });

  const headings = [...trimmed.matchAll(VERSION_HEADING_RE)].map((match) => match[1]);
  const multiVersion = MULTI_VERSION_RE.test(trimmed);
  checks.push({
    name: 'single output (no version headings)',
    ok: headings.length === 0 && !multiVersion,
    detail: headings.length ? headings.join(' → ') : multiVersion ? '出现多版本标记' : '',
  });

  const preamble = trimmed.match(PREAMBLE_RE)?.[0] ?? '';
  checks.push({ name: 'no preamble', ok: preamble.length === 0, detail: preamble });

  const noteLine = assertions.allowNoteLines
    ? ''
    : trimmed.match(NOTE_LINE_RE)?.[0] ?? '';
  checks.push({ name: 'no note or explanation', ok: noteLine.length === 0, detail: noteLine });

  const interaction = assertions.allowInteraction
    ? ''
    : trimmed.match(INTERACTION_RE)?.[0] ?? '';
  checks.push({ name: 'no follow-up question', ok: interaction.length === 0, detail: interaction });

  const followUp = assertions.allowInteraction
    ? ''
    : trimmed.match(FOLLOW_UP_RE)?.[0] ?? '';
  checks.push({ name: 'no user-facing follow-up', ok: followUp.length === 0, detail: followUp });

  if (typeof assertions.minChars === 'number') {
    checks.push({
      name: `minChars ${assertions.minChars}`,
      ok: trimmed.length >= assertions.minChars,
      detail: `${trimmed.length} chars`,
    });
  }
  if (typeof assertions.maxChars === 'number') {
    checks.push({
      name: `maxChars ${assertions.maxChars}`,
      ok: trimmed.length <= assertions.maxChars,
      detail: `${trimmed.length} chars`,
    });
  }

  const globalForbidden = GLOBAL_FORBIDDEN.filter(
    (term) => !assertions.allowGlobalTerms?.includes(term),
  );
  for (const term of [...globalForbidden, ...(assertions.mustNotInclude ?? [])]) {
    const hits = findUnnegated(trimmed, term);
    checks.push({
      name: `must not include "${term}"`,
      ok: hits.length === 0,
      detail: hits.length ? `${hits.length} 处未否定的出现` : '',
    });
  }

  for (const pattern of assertions.mustNotMatch ?? []) {
    const hits = findUnnegatedRegex(trimmed, pattern);
    checks.push({
      name: `must not match /${pattern}/i`,
      ok: hits.length === 0,
      detail: hits.length ? `${hits.length} 处未否定的匹配` : '',
    });
  }

  for (const term of assertions.mustInclude ?? []) {
    checks.push({ name: `must include "${term}"`, ok: trimmed.includes(term) });
  }
  for (const pattern of assertions.mustMatch ?? []) {
    let ok = false;
    try {
      ok = new RegExp(pattern, 'i').test(trimmed);
    } catch {
      ok = false;
    }
    checks.push({ name: `must match /${pattern}/i`, ok });
  }

  if (assertions.orderedTerms?.length) {
    let from = 0;
    let missing = '';
    for (const term of assertions.orderedTerms) {
      const index = trimmed.indexOf(term, from);
      if (index < 0) {
        missing = term;
        break;
      }
      from = index + term.length;
    }
    checks.push({
      name: `orderedTerms ${assertions.orderedTerms.join(' → ')}`,
      ok: missing.length === 0,
      detail: missing ? `缺少或顺序不对：${missing}` : '',
    });
  }

  return checks;
}

function formatUsage(usage: unknown): string {
  if (!usage) return '—';
  try {
    return JSON.stringify(usage);
  } catch {
    return 'unserializable';
  }
}

function renderReport(
  results: CaseResult[],
  meta: CasesFile['meta'],
  promptHash: string,
  runId: string,
  startedAt: string,
  finishedAt: string,
  thinking: boolean,
  reminder: string,
  suite: SuiteConfig,
): string {
  const structurePassed = results.filter((result) => result.passed).length;
  const categories = [...new Set(results.map((result) => result.category))];
  const lines: string[] = [];

  lines.push(`# ${suite.reportTitle}`);
  lines.push('');
  lines.push(`- 用例集：\`${meta.version}\`（${meta.scope}，${meta.caseCount} 例）`);
  lines.push(`- 生成时间：${finishedAt}（开始 ${startedAt}）`);
  lines.push(`- 模型：\`${meta.model}\`；thinking：${thinking ? 'on' : 'off'}`);
  lines.push(`- system prompt 哈希（sha256）：\`${promptHash}\``);
  lines.push(`- latest_reminder：\`${reminder}\``);
  lines.push(`- 运行编号：\`${runId}\``);
  lines.push(`- 结构断言通过：${structurePassed} / ${results.length}`);
  lines.push(
    '- 说明：本报告只做可机械检查的结构断言并保存原始输出，**不自动判定质量通过**；意图、范围、动作强度等按五项指标另行评分。',
  );
  lines.push('');

  if (meta.rubric) {
    lines.push('## 评分与验收口径');
    lines.push('');
    lines.push('| 指标 | 权重 |');
    lines.push('| --- | --- |');
    const labels = meta.rubric.dimensions?.length
      ? Object.fromEntries(meta.rubric.dimensions.map((dimension) => [dimension.key, dimension.label]))
      : V3_DIMENSION_LABELS;
    const weightUnit = (meta.rubric.scale ?? '').startsWith('0-100') ? '分' : '%';
    for (const [key, weight] of Object.entries(meta.rubric.weights)) {
      const label = labels[key] ?? DIMENSION_LABELS[key] ?? key;
      lines.push(`| ${label} | ${weight}${weightUnit} |`);
    }
    lines.push('');
    lines.push(`- 关键缺陷：${meta.rubric.criticalDefects.join('、')}（任一出现即该案例不通过）。`);
    lines.push(
      `- 验收：全部 ${meta.caseCount} 例通过；综合得分不低于 ${meta.rubric.acceptance.weightedScoreAtLeast}；关键缺陷 ${meta.rubric.acceptance.criticalDefectsAllowed} 个。`,
    );
    if (typeof meta.rubric.acceptance.caseScoreAtLeast === 'number') {
      lines.push(`- 单例总分下限：${meta.rubric.acceptance.caseScoreAtLeast} 分。`);
    }
    if (typeof meta.rubric.acceptance.restraintAtLeast === 'number') {
      lines.push(`- 优化克制下限：${meta.rubric.acceptance.restraintAtLeast} 分。`);
    }
    if (meta.rubric.casePassRule) {
      lines.push(`- 单例通过规则：${meta.rubric.casePassRule}`);
    }
    if (meta.rubric.suitePassRule) {
      lines.push(`- 整套通过规则：${meta.rubric.suitePassRule}`);
    }
    if (meta.rubric.vetoRule) {
      lines.push(`- 否决规则：${meta.rubric.vetoRule}`);
    }
    lines.push('');
  }

  lines.push('## 分类结构结果');
  lines.push('');
  lines.push('| 类别 | 案例数 | 结构通过 |');
  lines.push('| --- | --- | --- |');
  for (const category of categories) {
    const inCategory = results.filter((result) => result.category === category);
    lines.push(
      `| ${category} | ${inCategory.length} | ${inCategory.filter((result) => result.passed).length} |`,
    );
  }
  lines.push('');

  lines.push('## 结构结果');
  lines.push('');
  lines.push('| ID | 类别 | 考察点 | 结构 | 耗时 | 备注 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const result of results) {
    const failed = result.checks.filter((check) => !check.ok);
    const note = result.error
      ? `请求失败：${result.error.code}${result.error.status ? ` / HTTP ${result.error.status}` : ''}`
      : failed.length
        ? failed.map((check) => check.name).join('；')
        : '—';
    lines.push(
      `| ${result.id} | ${result.category} | ${escapeTableCell(result.focus)} | ${result.passed ? 'PASS' : 'FAIL'} | ${result.durationMs}ms | ${escapeTableCell(note)} |`,
    );
  }
  lines.push('');

  lines.push('## 逐条详情');
  lines.push('');
  for (const result of results) {
    lines.push(`### ${result.id} — ${result.focus}`);
    lines.push('');
    lines.push(`- 类别：${result.category}`);
    lines.push(`- 测试目标：${result.goal}`);
    lines.push('');
    lines.push('**测试输入**');
    lines.push('');
    lines.push(...codeBlock(result.input));
    lines.push('');
    lines.push('**预期行为**');
    lines.push('');
    for (const item of result.expected) lines.push(`- ${item}`);
    lines.push('');
    lines.push('**失败判定标准**');
    lines.push('');
    for (const item of result.failureCriteria) lines.push(`- ${item}`);
    lines.push('');
    lines.push('**结构检查**');
    lines.push('');
    for (const check of result.checks) {
      lines.push(`- [${check.ok ? 'x' : ' '}] ${check.name}${check.detail ? `（${check.detail}）` : ''}`);
    }
    if (result.error) {
      lines.push('');
      lines.push('**请求错误**');
      lines.push('');
      lines.push(`- code: \`${result.error.code}\``);
      if (result.error.status) lines.push(`- HTTP: ${result.error.status}`);
      if (result.error.detail) lines.push(`- detail: ${result.error.detail}`);
    }
    if (result.text) {
      lines.push('');
      lines.push('**原始输出**');
      lines.push('');
      lines.push(...codeBlock(result.text));
    }
    if (result.reasoning) {
      lines.push('');
      lines.push('**思考过程**');
      lines.push('');
      lines.push(...codeBlock(result.reasoning));
    }
    lines.push('');
    lines.push(
      `**元信息**：${result.durationMs}ms · finish_reason: ${result.finishReason ?? '—'} · truncated: ${result.truncated ? 'yes' : 'no'} · usage: ${formatUsage(result.usage)}`,
    );
    lines.push(`- latest_reminder：\`${result.reminder}\``);
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push(
    `本报告由 \`${suite.command}\` 生成；结构断言不等于质量通过。质量评分与验收结论见 \`${suite.acceptanceReportPath}\`。`,
  );
  lines.push('');
  return lines.join('\n');
}

function validateCases(data: CasesFile, suite: SuiteConfig): void {
  if (!Array.isArray(data.cases) || data.cases.length === 0) {
    throw new Error(`${path.relative(ROOT, suite.casesPath)} 没有 cases`);
  }
  if (data.cases.length !== data.meta.caseCount) {
    throw new Error(`用例数 ${data.cases.length} 与 meta.caseCount ${data.meta.caseCount} 不一致`);
  }
  const ids = new Set<string>();
  for (const testCase of data.cases) {
    if (ids.has(testCase.id)) throw new Error(`重复用例编号：${testCase.id}`);
    ids.add(testCase.id);
    if (!['基础测试', '边界测试', '对抗测试', '基础用例', '边界用例', '对抗用例', '输出规范测试'].includes(testCase.category)) {
      throw new Error(`未知类别：${testCase.id} / ${testCase.category}`);
    }
  }
}

async function dryRunReferenceCases(suite: SuiteConfig): Promise<void> {
  const raw = await readFile(suite.casesPath, 'utf8');
  const data = JSON.parse(raw) as CasesFile;
  validateCases(data, suite);
  let failed = 0;
  let checked = 0;
  for (const testCase of data.cases) {
    if (!testCase.referenceOutput) {
      console.log(`[${testCase.id}] SKIP（没有 referenceOutput）`);
      continue;
    }
    checked += 1;
    const checks = structuralChecks(testCase.referenceOutput, testCase);
    const passed = checks.every((check) => check.ok);
    if (!passed) failed += 1;
    const failedChecks = checks.filter((check) => !check.ok).map((check) => check.name);
    console.log(
      `[${testCase.id}] ${passed ? 'PASS' : 'FAIL'}${failedChecks.length ? `：${failedChecks.join('；')}` : ''}`,
    );
  }
  if (checked === 0) {
    console.log(`没有参考输出可校验（${data.cases.length} 条全部跳过）；本套只跑真实模型，请用 pnpm verify。`);
    return;
  }
  if (failed > 0) {
    console.error(`参考输出结构自检失败：${failed} / ${checked}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `参考输出结构自检通过：${checked} / ${checked}（未调用模型；跳过 ${data.cases.length - checked} 条无参考输出）`,
  );
}

async function recheckLatestRun(suite: SuiteConfig): Promise<void> {
  const raw = await readFile(suite.casesPath, 'utf8');
  const data = JSON.parse(raw) as CasesFile;
  validateCases(data, suite);
  const payload = JSON.parse(await readFile(suite.latestResultsPath, 'utf8')) as RunPayload;
  if (payload.meta.version !== data.meta.version) {
    throw new Error(
      `最新结果属于用例集 ${payload.meta.version}，当前用例集是 ${data.meta.version}；不能跨版本重算结构断言，请重新运行 ${suite.command}`,
    );
  }
  const byId = new Map(data.cases.map((testCase) => [testCase.id, testCase]));

  for (const result of payload.results) {
    const testCase = byId.get(result.id);
    if (!testCase || !result.text) continue;
    result.checks = structuralChecks(result.text, testCase);
    result.passed = !result.error && result.checks.every((check) => check.ok);
  }

  payload.recheckedAt = new Date().toISOString();
  await mkdir(suite.runsDir, { recursive: true });
  await writeFile(suite.latestResultsPath, JSON.stringify(payload, null, 2), 'utf8');
  await writeFile(
    path.join(suite.runsDir, `${payload.runId}-rechecked.json`),
    JSON.stringify(payload, null, 2),
    'utf8',
  );
  const report = renderReport(
    payload.results,
    payload.meta,
    payload.promptHash,
    payload.runId,
    payload.startedAt,
    payload.finishedAt,
    payload.thinking,
    payload.reminder,
    suite,
  );
  await writeFile(suite.reportPath, report, 'utf8');

  const passed = payload.results.filter((result) => result.passed).length;
  console.log(`重新计算结构断言：${passed} / ${payload.results.length} 通过（未重新调用模型）`);
  console.log(`报告：${suite.reportPath}`);
}

async function main(): Promise<void> {
  const suite = SUITE;
  if (process.argv.includes('--dry-run')) {
    await dryRunReferenceCases(suite);
    return;
  }

  if (process.argv.includes('--recheck')) {
    await recheckLatestRun(suite);
    return;
  }

  if (!API_KEY) {
    console.error('缺少 DEEPSEEK_API_KEY。两种方式：');
    console.error('  1) 在项目根目录建 .env（已被 .gitignore 忽略）：DEEPSEEK_API_KEY=sk-...');
    console.error(`  2) 临时环境变量：DEEPSEEK_API_KEY=sk-... ${suite.command}`);
    process.exitCode = 1;
    return;
  }

  const raw = await readFile(suite.casesPath, 'utf8');
  const data = JSON.parse(raw) as CasesFile;
  validateCases(data, suite);

  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const only = onlyArg
    ? new Set(
        onlyArg
          .slice('--only='.length)
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      )
    : undefined;
  const cases = only ? data.cases.filter((testCase) => only.has(testCase.id)) : data.cases;
  if (cases.length === 0) throw new Error('--only 没有匹配任何用例');

  const thinking = process.argv.includes('--thinking') || Boolean(data.meta.thinking);
  const promptHash = createHash('sha256')
    .update(suite.systemPrompt)
    .update('\n---\n')
    .update(suite.importantNotes)
    .digest('hex');
  const startedAt = new Date().toISOString();
  const runId = startedAt.replace(/[:.]/g, '-');
  // One reminder for the whole run: the same date/locale, as the app would send
  // during a short manual session.
  const reminder = buildLatestReminder({ locale: 'zh-CN' });
  const results: CaseResult[] = [];

  for (const testCase of cases) {
    console.log(`[${testCase.id}] ${testCase.category} · ${testCase.focus}`);
    const started = Date.now();
    let text: string | undefined;
    let reasoning: string | undefined;
    let finishReason: string | undefined;
    let truncated = false;
    let usage: unknown;
    let caught: { code: string; status?: number; detail?: string } | undefined;

    try {
      const response = await requestDeepSeek({
        apiKey: API_KEY,
        systemPrompt: suite.systemPrompt,
        latestReminder: reminder,
        userContent: buildOptimizerUserContent(testCase.input, 'expression'),
        thinking,
        signal: AbortSignal.timeout(180000),
      });
      text = response.text;
      reasoning = response.reasoning;
      finishReason = response.finishReason;
      truncated = response.truncated;
      usage = response.usage;
    } catch (error) {
      if (error instanceof AppError) {
        caught = { code: error.code, status: error.status, detail: error.detail };
      } else if (error instanceof Error) {
        caught = { code: 'unknown', detail: error.message };
      } else {
        caught = { code: 'unknown' };
      }
    }

    const checks = text
      ? structuralChecks(text, testCase)
      : [{ name: 'non-empty', ok: false, detail: caught?.code ?? 'no response' }];
    const passed = !caught && checks.every((check) => check.ok);
    const result: CaseResult = {
      id: testCase.id,
      category: testCase.category,
      focus: testCase.focus,
      goal: testCase.goal,
      input: testCase.input,
      expected: testCase.expected,
      failureCriteria: testCase.failureCriteria,
      reminder,
      durationMs: Date.now() - started,
      text,
      reasoning,
      finishReason,
      truncated,
      usage,
      error: caught,
      checks,
      passed,
    };
    results.push(result);
    console.log(`  -> ${passed ? 'PASS' : 'FAIL'} (${Date.now() - started}ms)`);
  }

  const finishedAt = new Date().toISOString();
  await mkdir(suite.runsDir, { recursive: true });
  const runPayload = {
    runId,
    startedAt,
    finishedAt,
    model: data.meta.model,
    thinking,
    promptHash,
    reminder,
    meta: data.meta,
    results,
  };
  const runPath = path.join(suite.runsDir, `${runId}.json`);
  await writeFile(runPath, JSON.stringify(runPayload, null, 2), 'utf8');
  await writeFile(suite.latestResultsPath, JSON.stringify(runPayload, null, 2), 'utf8');

  const report = renderReport(
    results,
    data.meta,
    promptHash,
    runId,
    startedAt,
    finishedAt,
    thinking,
    reminder,
    suite,
  );
  await writeFile(suite.reportPath, report, 'utf8');

  const passed = results.filter((result) => result.passed).length;
  console.log(`\n结构断言：${passed} / ${results.length} 通过`);
  console.log(`原始结果：${suite.latestResultsPath}`);
  console.log(`运行快照：${runPath}`);
  console.log(`报告：${suite.reportPath}`);
  console.log(`提醒：结构断言不等于质量通过；请按 ${suite.acceptanceReportPath} 的评分表复核。`);

  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
