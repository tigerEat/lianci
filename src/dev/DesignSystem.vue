<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import BrandMark from '../components/BrandMark.vue';
import Icon from '../components/Icon.vue';
import { useTheme } from '../composables/useTheme';

const { mode, system, setTheme, toggleSystem } = useTheme();

const dialogRef = ref<HTMLDialogElement | null>(null);
const sealPlaying = ref(false);
let sealTimer: number | null = null;

const systems = {
  folk: {
    name: 'FOLK TABOO',
    cn: '民俗禁忌',
    theme: '夜封 / 日纸',
    lede: '一本被封存的民间禁忌秘录。墨黑为底，旧纸为字，朱砂只落在需要被记住的地方。一切材质退居信息之后。',
    mark: 'cinnabar-stamp / 朱砂印记',
    markNote: '用于确认、封存与异常标记。尺寸 16—48px，线宽 1.2px；可轻转，不发光。',
    tint: '朱砂',
    tintNote: '旧纸、旧木与烛光共同承担环境；朱砂只负责“这里需要注意”。',
  },
  uncanny: {
    name: 'UNCANNY',
    cn: '诡异感',
    theme: '夜观 / 白室',
    lede: '一间冷峻的观测室。熟悉的界面，精确的对齐，只有一条刻线始终差了一像素。没有恐怖图像，也没有霓虹；异常只发生在边缘。',
    mark: 'misregistration / 错位刻线',
    markNote: '同一副边框画两次，错开一像素。用于品牌与状态，不闪烁、不抖动、不改变可读性。',
    tint: '灰绿',
    tintNote: '低饱和深色承担空间；苍白灰绿只负责“这里需要注意”。红色只留给危险。',
  },
} as const;

const info = computed(() => systems[system.value]);

function toggleTheme(): void {
  setTheme(mode.value === 'dark' ? 'light' : 'dark');
}

function openDialog(): void {
  dialogRef.value?.showModal();
}

function closeDialog(): void {
  dialogRef.value?.close();
}

function onDialogBackdrop(event: MouseEvent): void {
  if (event.target === dialogRef.value) closeDialog();
}

function replaySeal(): void {
  if (sealTimer !== null) window.clearTimeout(sealTimer);
  sealPlaying.value = false;
  requestAnimationFrame(() => {
    sealPlaying.value = true;
    sealTimer = window.setTimeout(() => {
      sealPlaying.value = false;
    }, 1200);
  });
}

const folkSwatches = [
  { token: '--ink-night', name: 'ink-night', role: '主背景 · 页面' },
  { token: '--ink-deep', name: 'ink-deep', role: '次级背景 · 工作台' },
  { token: '--ink-surface', name: 'ink-surface', role: '卡片 · 面板' },
  { token: '--ink-raised', name: 'ink-raised', role: '悬浮层 · 抽屉' },
  { token: '--wood-dark', name: 'wood-dark', role: '辅助表面 · 边框' },
  { token: '--paper-aged', name: 'paper-aged', role: '次级纸色 · 编号' },
  { token: '--paper-old', name: 'paper-old', role: '主要纸色 · 次级文字' },
  { token: '--bone-white', name: 'bone-white', role: '主要文字 · 骨白' },
  { token: '--ash-gray', name: 'ash-gray', role: '灰褐 · 装饰 / 弱信息' },
  { token: '--cinnabar', name: 'cinnabar', role: '核心强调 · 朱砂' },
  { token: '--cinnabar-dark', name: 'cinnabar-dark', role: '深色强调 · 按压' },
  { token: '--candle-glow', name: 'candle-glow', role: '微弱暖光 · 焦点' },
] as const;

const uncannySwatches = [
  { token: '--void', name: 'void', role: '主背景 · 页面' },
  { token: '--deep', name: 'deep', role: '次级背景 · 工作台' },
  { token: '--dusk', name: 'dusk', role: '卡片 · 面板' },
  { token: '--slate', name: 'slate', role: '浮层 · 抽屉' },
  { token: '--ash', name: 'ash', role: '装饰 · 弱信息' },
  { token: '--mist', name: 'mist', role: '次级文字 · 占位' },
  { token: '--pale', name: 'pale', role: '强调文字 · 次级正文' },
  { token: '--bone', name: 'bone', role: '主要文字' },
  { token: '--spectral', name: 'spectral', role: '主强调 · 苍白灰绿' },
  { token: '--spectral-dark', name: 'spectral-dark', role: '深强调 · 按压' },
  { token: '--disturbed', name: 'disturbed', role: '危险状态 · 暗红' },
  { token: '--cold-blue', name: 'cold-blue', role: '辅助状态 · 冷蓝' },
] as const;

const swatches = computed(() => (system.value === 'folk' ? folkSwatches : uncannySwatches));
const hexMap = ref<Record<string, string>>({});

function readHexes(): void {
  const styles = getComputedStyle(document.documentElement);
  const next: Record<string, string> = {};
  for (const swatch of swatches.value) {
    next[swatch.token] = (styles.getPropertyValue(swatch.token) || '').trim().toUpperCase();
  }
  hexMap.value = next;
}

watch([system, mode], () => void nextTick(readHexes));
onMounted(readHexes);

const statuses = [
  { label: '危险', className: 'badge-taboo', note: 'danger' },
  { label: '警告', className: 'badge-warning', note: 'warning' },
  { label: '未知', className: '', note: 'muted' },
  { label: '正常', className: 'badge-ok', note: 'success' },
  { label: '待核实', className: 'badge-pending', note: 'pending' },
] as const;

const atmosList = [
  { name: 'Fog', token: '--atmos-wash', note: '低频径向雾，只在页面底层' },
  { name: 'Noise', token: '--atmos-grain', note: '微弱颗粒，覆盖不到文字' },
  { name: 'Vignette', token: '--atmos-vignette', note: '边缘压暗，不做发光' },
  { name: 'Glow', token: '--atmos-glow', note: '局部冷光，不形成霓虹' },
  { name: 'Scanline', token: '--atmos-scanline', note: '极细扫描线，仅氛围层' },
  { name: 'Distortion', token: '--atmos-drift-duration', note: '偶发亚像素偏移，26s 一次' },
] as const;

onBeforeUnmount(() => {
  if (sealTimer !== null) window.clearTimeout(sealTimer);
});
</script>

<template>
  <div class="ds-page">
    <div class="atmos-overlay" aria-hidden="true"></div>
    <header class="ds-top">
      <a class="ds-brand" href="./" aria-label="返回小炉子">
        <span class="ds-brand-mark"><BrandMark :size="17" dot /></span>
        <span class="ds-wordmark">小炉子</span>
      </a>
      <p class="ds-masthead">{{ info.name }} <span>设计系统</span></p>
      <div class="ds-actions">
        <button
          type="button"
          class="ds-theme ds-system"
          data-testid="ds-system"
          aria-label="切换设计系统"
          :title="`当前 ${info.name}，点击切换`"
          @click="toggleSystem"
        >
          <span>⇄ {{ info.name }}</span>
        </button>
        <button type="button" class="ds-theme" data-testid="ds-theme" @click="toggleTheme">
          <Icon :name="mode === 'dark' ? 'sun' : 'moon'" :size="14" />
          <span>{{ mode === 'dark' ? '日间' : '夜间' }}</span>
        </button>
      </div>
    </header>

    <div class="ds-layout">
      <aside class="ds-nav" aria-label="设计系统目录">
        <p class="nav-title">设计目录</p>
        <nav>
          <a href="#color"><span>01</span>色彩</a>
          <a href="#type"><span>02</span>字体</a>
          <a href="#material"><span>03</span>氛围</a>
          <a href="#components"><span>04</span>组件</a>
          <a href="#motion"><span>05</span>动效</a>
        </nav>
        <p class="nav-foot">内部设计档案<br />仅用于小炉子</p>
      </aside>

      <main class="ds-main">
        <section class="ds-hero">
          <div class="hero-seal" aria-hidden="true"><BrandMark :size="72" dot /></div>
          <h1>
            <span class="hero-en">{{ info.name }}</span>
            <span class="hero-cn">{{ info.cn }}</span>
          </h1>
          <p class="hero-lede">{{ info.lede }}</p>
          <dl class="hero-meta">
            <div><dt>模式</dt><dd>Operate</dd></div>
            <div><dt>平台</dt><dd>Web · 1280—1600</dd></div>
            <div><dt>主题</dt><dd>{{ info.theme }}</dd></div>
            <div><dt>体系</dt><dd>{{ info.name }} · 01 / 2026</dd></div>
          </dl>
        </section>

        <section id="color" class="ds-section">
          <header class="section-head">
            <h2>色彩系统</h2>
            <p>{{ info.tintNote }} 色板是体系材料原值；明暗模式下的界面由 semantic 层映射。</p>
          </header>
          <div class="swatch-groups">
            <div class="swatch-grid">
              <div v-for="swatch in swatches" :key="swatch.token" class="swatch">
                <span class="swatch-chip" :style="{ '--swatch': `var(${swatch.token})` }"></span>
                <span class="swatch-name">{{ swatch.name }}</span>
                <code>{{ hexMap[swatch.token] || '—' }}</code>
                <span class="swatch-role">{{ swatch.role }}</span>
              </div>
            </div>
          </div>
          <div class="ratio-note">
            <span><b>60%</b> 深色空间</span>
            <span><b>20%</b> 表面与边框</span>
            <span><b>15%</b> 文字层级</span>
            <span><b>5%</b> {{ info.tint }}</span>
          </div>
        </section>

        <section id="type" class="ds-section">
          <header class="section-head">
            <h2>字体与层级</h2>
            <p>衬线只给标题与品牌；正文保持无衬线；编号、时间与 Key 用等宽。字号阶梯 12 / 14 / 16 / 20 / 28 / 36。</p>
          </header>
          <div class="type-grid">
            <article class="type-spec type-spec--serif">
              <span class="type-label">标题 · 衬线</span>
              <p class="type-sample">{{ system === 'folk' ? '封存秘录' : '观测记录' }}</p>
              <p class="type-copy">{{ system === 'folk' ? '旧纸上的墨迹，读完仍有余温。' : '一切都对得上，除了那条刻线。' }}</p>
              <code>Source Han Serif SC · 600</code>
            </article>
            <article class="type-spec">
              <span class="type-label">正文 · 无衬线</span>
              <p class="type-sample type-sample--sans">清晰先于气氛</p>
              <p class="type-copy">界面首先是工作产品，不是主题公园。每一层信息都必须可读、可扫描、可操作。</p>
              <code>Source Han Sans SC · 400 / 600</code>
            </article>
            <article class="type-spec">
              <span class="type-label">档案编号 · 等宽</span>
              <p class="type-sample type-sample--mono">卷 · 0031</p>
              <p class="type-copy">2026-12-14 12:33 · sk-••••••••</p>
              <code>JetBrains Mono · 500 · tabular</code>
            </article>
          </div>
        </section>

        <section id="material" class="ds-section">
          <header class="section-head">
            <h2>材质与氛围</h2>
            <p>效果只出现在背景与装饰层，强度低、频率低，不覆盖正文与控件。</p>
          </header>
          <div class="texture-grid">
            <article class="texture texture--paper">
              <span class="texture-label">{{ system === 'folk' ? 'aged-paper' : 'noise' }}</span>
              <p>{{ system === 'folk' ? '旧纸、轻微泛黄' : '颗粒噪点、约 5% 强度' }}</p>
              <code>--atmos-grain</code>
            </article>
            <article class="texture texture--ink">
              <span class="texture-label">{{ system === 'folk' ? 'ink-wash' : 'fog' }}</span>
              <p>{{ system === 'folk' ? '墨迹晕染、边缘暗角' : '低频雾化、边缘暗角' }}</p>
              <code>--atmos-wash</code>
            </article>
            <article class="texture texture--wood">
              <span class="texture-label">{{ system === 'folk' ? 'wood-texture' : 'scanline' }}</span>
              <p>{{ system === 'folk' ? '暗色木质、顶栏与抽屉' : '极细扫描线、仅氛围层' }}</p>
              <code>--surface-texture</code>
            </article>
            <article class="texture texture--candle">
              <span class="texture-label">{{ system === 'folk' ? 'candle-glow' : 'spectral-glow' }}</span>
              <p>{{ system === 'folk' ? '微弱暖光、不成为霓虹' : '局部冷光、不成为霓虹' }}</p>
              <code>--atmos-glow</code>
            </article>
          </div>

          <div class="seal-row">
            <div class="seal-large" :class="{ 'is-stamped': sealPlaying }" aria-hidden="true">
              <BrandMark :size="44" dot />
            </div>
            <div class="seal-copy">
              <span class="seal-title">{{ info.mark }}</span>
              <p>{{ info.markNote }}</p>
              <button type="button" class="btn btn-secondary btn-sm" @click="replaySeal">重放</button>
            </div>
          </div>

          <dl class="atmos-list">
            <div v-for="item in atmosList" :key="item.name">
              <dt>{{ item.name }}</dt>
              <dd>{{ item.note }}</dd>
              <code>{{ item.token }}</code>
            </div>
          </dl>
        </section>

        <section id="components" class="ds-section">
          <header class="section-head">
            <h2>核心组件</h2>
            <p>所有状态共用同一套语义 Token；组件不重复硬编码基础色值。</p>
          </header>

          <div class="demo-block">
            <div class="demo-head"><h3>Button</h3><p>主 / 次 / 幽灵 / 危险 / 禁用</p></div>
            <div class="button-row">
              <button type="button" class="btn btn-primary">优化</button>
              <button type="button" class="btn btn-secondary">查看档案</button>
              <button type="button" class="btn btn-ghost">取消</button>
              <button type="button" class="btn btn-danger">清空</button>
              <button type="button" class="btn btn-primary" disabled>不可用</button>
              <button type="button" class="btn btn-secondary btn-sm"><Icon name="copy" :size="13" />复制</button>
            </div>
          </div>

          <div class="demo-grid">
            <div class="demo-block">
              <div class="demo-head"><h3>Input</h3><p>默认 / 聚焦 / 错误 / 禁用</p></div>
              <div class="field-stack">
                <label class="field-label" for="ds-input-default">默认</label>
                <input id="ds-input-default" class="ds-input" placeholder="粘贴一段提示词…" />
                <label class="field-label" for="ds-input-focus">聚焦</label>
                <input id="ds-input-focus" class="ds-input is-focus" value="角色、背景、目标、输出要求" />
                <label class="field-label" for="ds-input-error">错误</label>
                <input id="ds-input-error" class="ds-input is-error" value="内容被安全策略拦截。" />
                <label class="field-label" for="ds-input-disabled">禁用</label>
                <input id="ds-input-disabled" class="ds-input" value="不可修改的存档" disabled />
                <label class="field-label" for="ds-select">选择</label>
                <select id="ds-select" class="ds-select">
                  <option>表达优化</option>
                  <option>任务优化</option>
                </select>
              </div>
            </div>

            <div class="demo-block">
              <div class="demo-head"><h3>Badge</h3><p>状态语义固定，不随氛围变化</p></div>
              <div class="badge-row">
                <span v-for="status in statuses" :key="status.label" class="badge" :class="status.className">
                  {{ status.label }}
                </span>
              </div>
              <div class="demo-divider"></div>
              <div class="demo-head"><h3>Tabs</h3><p>默认 / 激活</p></div>
              <div class="ds-tabs" role="tablist" aria-label="结果视图">
                <button type="button" role="tab" aria-selected="true" class="selected">预览</button>
                <button type="button" role="tab" aria-selected="false">原文</button>
                <button type="button" role="tab" aria-selected="false">思考过程</button>
              </div>
              <p class="tab-body">激活项使用文字与 1px 强调下划线；未选中项退到次级文字，不改变字重。</p>
            </div>
          </div>

          <div class="demo-block">
            <div class="demo-head"><h3>Table</h3><p>扫描效率优先</p></div>
            <div class="table-wrap">
              <table class="ds-table">
                <thead>
                  <tr><th>编号</th><th>记录</th><th>模式</th><th>状态</th><th>时间</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>0031</code></td><td>道歉邮件 · 客户交付</td><td>表达优化</td><td><span class="badge badge-ok">正常</span></td><td><code>12:33</code></td></tr>
                  <tr><td><code>0030</code></td><td>活动文案 · 禁用词复核</td><td>任务优化</td><td><span class="badge badge-taboo">危险</span></td><td><code>11:08</code></td></tr>
                  <tr><td><code>0029</code></td><td>商品描述 · 待补证据</td><td>表达优化</td><td><span class="badge badge-pending">待核实</span></td><td><code>09:41</code></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="demo-grid">
            <div class="demo-block">
              <div class="demo-head"><h3>Card / 记录</h3><p>编号 + 状态 + 批注</p></div>
              <article class="archive-card">
                <header>
                  <span class="archive-index">卷 · 0031</span>
                  <span class="badge badge-taboo">危险</span>
                </header>
                <h4>道歉邮件 · 客户交付</h4>
                <p>语气诚恳、篇幅克制，末尾保留补偿方案。原稿与优化稿并列，不做二次解释。</p>
                <footer><span>2026-12-14 12:33</span><BrandMark :size="18" /></footer>
              </article>
            </div>

            <div class="demo-block">
              <div class="demo-head"><h3>Empty</h3><p>说明状态，给出下一步</p></div>
              <div class="ds-empty">
                <div class="empty-seal" aria-hidden="true"><BrandMark :size="30" /></div>
                <h4>还没有历史记录</h4>
                <p>每次成功的优化都会保存在这里。失败不写历史。</p>
                <button type="button" class="btn btn-secondary btn-sm">从示例开始</button>
              </div>
            </div>
          </div>

          <div class="demo-block">
            <div class="demo-head"><h3>Dialog</h3><p>弹窗 / 确认 / 抽屉</p></div>
            <div class="dialog-row">
              <button type="button" class="btn btn-secondary" @click="openDialog">打开确认框</button>
              <p>遮罩压暗背景；危险操作使用危险色，不在弹窗中堆叠装饰。</p>
            </div>
          </div>
        </section>

        <section id="motion" class="ds-section">
          <header class="section-head">
            <h2>动效</h2>
            <p>常规交互 150—250ms；慢速 800ms 只给页面与印记；3000ms 留给氛围。不闪烁、不抖动、不阻塞操作。</p>
          </header>
          <div class="motion-grid">
            <div><span>fast</span><code>150ms</code><p>hover / focus / 按压</p></div>
            <div><span>normal</span><code>250ms</code><p>状态变化 / 弹层出现</p></div>
            <div><span>slow</span><code>800ms</code><p>页面切换 / 印记落定</p></div>
            <div><span>atmosphere</span><code>3000ms</code><p>氛围变化 / 缓慢淡入</p></div>
          </div>
          <div class="motion-demo">
            <div class="ink-loader" aria-hidden="true"><span></span></div>
            <p><b>{{ system === 'folk' ? 'ink-wash loading' : 'signal breathing' }}</b><br />不使用快速旋转或持续闪烁；尊重 <code>prefers-reduced-motion</code>。</p>
          </div>
        </section>

        <footer class="ds-footer">
          <span>{{ info.name }} · 小炉子设计系统</span>
          <span>{{ system === 'folk' ? '封存 / 阅读 / 操作，皆在同一本秘录里。' : '熟悉 / 偏差 / 可读，皆在同一间观测室里。' }}</span>
        </footer>
      </main>
    </div>

    <dialog ref="dialogRef" class="demo-dialog" aria-labelledby="demo-dialog-title" @click="onDialogBackdrop">
      <div class="demo-dialog__head">
        <h2 id="demo-dialog-title">清空全部历史？</h2>
        <button type="button" class="icon-btn" aria-label="关闭" @click="closeDialog"><Icon name="close" :size="16" /></button>
      </div>
      <div class="demo-dialog__body">
        <p>这会删除本机保存的所有优化记录，无法撤销。</p>
        <div class="demo-dialog__actions">
          <button type="button" class="btn btn-secondary" @click="closeDialog">取消</button>
          <button type="button" class="btn btn-danger" @click="closeDialog">清空</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.ds-page {
  min-height: 100dvh;
  background-color: var(--bg);
  background-image: var(--atmos-wash), var(--atmos-grain);
  background-size: cover, 192px 192px;
  background-blend-mode: normal, soft-light;
  color: var(--text-primary);
}

.ds-top {
  position: sticky;
  top: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: 220px 1fr auto;
  align-items: center;
  gap: 16px;
  height: 62px;
  padding: 0 30px;
  border-bottom: 1px solid var(--border);
  background-color: var(--surface-raised);
  background-image: linear-gradient(180deg, var(--atmos-topbar-veil-a), var(--atmos-topbar-veil-b)), var(--surface-texture);
  background-size: cover, var(--surface-texture-size);
  background-blend-mode: normal, soft-light;
}

.ds-top::after {
  content: '';
  position: absolute;
  left: 30px;
  right: 30px;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(90deg, var(--brand), var(--border-brand) 80px, transparent 210px);
  opacity: 0.5;
}

.ds-brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--text-primary);
  text-decoration: none;
}

.ds-brand-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--sig-border);
  border-radius: var(--sig-frame-radius);
  background: var(--sig-wash);
  color: var(--sig-ink);
  box-shadow: var(--sig-frame-shadow);
  transform: rotate(var(--sig-rotation));
}

.ds-wordmark {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.ds-masthead {
  color: var(--text-muted);
  font-family: var(--font-english);
  font-size: 14px;
  letter-spacing: 0.2em;
  text-align: center;
}

.ds-masthead span {
  margin-left: 12px;
  padding-left: 12px;
  border-left: 1px solid var(--border-strong);
  font-family: var(--font-body);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.ds-theme {
  display: inline-flex;
  align-items: center;
  justify-self: end;
  gap: 7px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.04em;
}

.ds-theme:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.ds-actions {
  display: flex;
  align-items: center;
  justify-self: end;
  gap: 8px;
}

.ds-system {
  letter-spacing: 0.12em;
}

.atmos-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  margin: 18px 0 0;
  border: 1px solid var(--border-hairline);
  background: var(--border-hairline);
}

.atmos-list > div {
  padding: 12px 13px;
  background: var(--surface);
}

.atmos-list dt {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.atmos-list dd {
  margin: 6px 0 4px;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.6;
}

.atmos-list code {
  color: var(--text-faint);
  font-family: var(--font-mono);
  font-size: 9px;
}

.ds-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 0;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 30px;
}

.ds-nav {
  position: sticky;
  top: 62px;
  align-self: start;
  min-height: calc(100dvh - 62px);
  padding: 42px 26px 30px 0;
  border-right: 1px solid var(--border-hairline);
}

.nav-title {
  margin-bottom: 17px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.ds-nav nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ds-nav a {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 0;
  color: var(--text-secondary);
  font-size: 13px;
  text-decoration: none;
  transition: color var(--dur-fast) var(--ease);
}

.ds-nav a span {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.04em;
}

.ds-nav a:hover {
  color: var(--text-primary);
}

.ds-nav a:hover span {
  color: var(--brand-text);
}

.nav-foot {
  margin-top: 40px;
  padding-top: 12px;
  border-top: 1px solid var(--border-hairline);
  color: var(--text-muted);
  font-size: 10px;
  line-height: 1.7;
}

.ds-main {
  min-width: 0;
  padding: 0 0 56px 50px;
}

.ds-hero {
  position: relative;
  min-height: 500px;
  padding: 88px 0 52px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.hero-seal {
  position: absolute;
  top: 54px;
  right: 24px;
  color: var(--sig-ink);
  opacity: 0.08;
  transform: rotate(var(--sig-art-rotation));
}

.ds-hero h1 {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  font-family: var(--font-heading);
  letter-spacing: 0.06em;
}

.hero-en {
  color: var(--brand-text);
  font-family: var(--font-english);
  font-size: clamp(42px, 7vw, 82px);
  font-weight: 500;
  line-height: 0.88;
  letter-spacing: 0.04em;
}

.hero-cn {
  color: var(--text-primary);
  font-size: clamp(27px, 4.2vw, 44px);
  font-weight: 500;
  line-height: 1.12;
}

.hero-lede {
  max-width: 44ch;
  margin-top: 26px;
  color: var(--text-secondary);
  font-size: 15px;
  line-height: 1.9;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 34px;
  margin: 38px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--border-hairline);
}

.hero-meta dt {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
}

.hero-meta dd {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 11px;
}

.ds-section {
  padding: 62px 0 4px;
  scroll-margin-top: 70px;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border);
}

.section-head h2 {
  position: relative;
  margin: 0;
  padding-left: 15px;
  font-family: var(--font-heading);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.section-head h2::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 3px;
  height: 18px;
  margin-top: -9px;
  background: var(--brand);
}

.section-head p {
  max-width: 46ch;
  margin: 0;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.7;
  text-align: right;
}

.swatch-groups {
  padding-top: 22px;
}

.swatch-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.swatch {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--border-hairline);
  background: var(--surface);
}

.swatch-chip {
  display: block;
  height: 50px;
  margin-bottom: 5px;
  border: 1px solid var(--border);
  background: var(--swatch);
}

.swatch-name {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.02em;
}

.swatch code {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
}

.swatch-role {
  overflow: hidden;
  color: var(--text-muted);
  font-size: 10px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ratio-note {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 26px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border-hairline);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 10px;
}

.ratio-note b {
  color: var(--brand-text);
  font-weight: 500;
}

.type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 1px;
  margin-top: 22px;
  border: 1px solid var(--border);
  background: var(--border);
}

.type-spec {
  min-width: 0;
  padding: 20px;
  background: var(--surface);
}

.type-label {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.06em;
}

.type-sample {
  margin-top: 22px;
  color: var(--text-primary);
  font-family: var(--font-heading);
  font-size: 25px;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.25;
}

.type-sample--sans {
  font-family: var(--font-body);
  font-size: 21px;
  letter-spacing: 0.02em;
}

.type-sample--mono {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 19px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.type-copy {
  min-height: 52px;
  margin-top: 12px;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.75;
}

.type-spec code {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1.6;
}

.texture-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 22px;
}

.texture {
  display: flex;
  flex-direction: column;
  min-height: 150px;
  padding: 14px;
  border: 1px solid var(--border-hairline);
  background-color: var(--surface);
}

.texture--paper {
  background-image: var(--atmos-grain);
  background-size: 192px 192px;
  background-blend-mode: soft-light;
}

.texture--ink {
  background-image: var(--atmos-wash);
  background-size: cover;
}

.texture--wood {
  background-color: var(--surface-raised);
  background-image: var(--surface-texture);
  background-size: 480px 100%;
  background-blend-mode: soft-light;
}

.texture--candle {
  background-image: radial-gradient(circle at 70% 20%, var(--atmos-glow-strong), transparent 58%);
}

.texture-label {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.03em;
}

.texture p {
  margin-top: auto;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.texture code {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
}

.seal-row {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 18px;
  padding: 18px;
  border: 1px solid var(--border);
  background: var(--surface);
}

.seal-large {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  flex: 0 0 88px;
  border: 1px solid var(--sig-border);
  border-radius: var(--sig-frame-radius);
  color: var(--sig-ink);
  background: var(--sig-wash);
  box-shadow: var(--shadow-panel);
}

.seal-large.is-stamped {
  animation: seal-down var(--dur-slow) var(--ease) both;
}

@keyframes seal-down {
  0% { opacity: 0.2; transform: scale(0.92) rotate(-2deg); }
  55% { opacity: 1; transform: scale(1.02) rotate(0); }
  100% { opacity: 1; transform: scale(1); }
}

.seal-copy {
  min-width: 0;
}

.seal-title {
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.03em;
}

.seal-copy p {
  max-width: 54ch;
  margin: 7px 0 10px;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.7;
}

.demo-block {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid var(--border-hairline);
}

.demo-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
}

.demo-head h3 {
  margin: 0;
  color: var(--text-primary);
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.demo-head p {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.02em;
}

.button-row,
.badge-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
}

.demo-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 46px;
}

.field-stack {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field-label {
  margin-top: 3px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.04em;
}

.ds-input,
.ds-select {
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--input-border);
  border-radius: var(--radius-xs);
  background: var(--input-bg);
  color: var(--input-text);
  font-family: var(--font-body);
  font-size: 12px;
  box-shadow: var(--input-inset-shadow-soft);
}

.ds-input::placeholder {
  color: var(--input-placeholder);
}

.ds-input.is-focus {
  border-color: var(--input-border-focus);
  outline: none;
  box-shadow: 0 0 0 2px var(--input-ring);
}

.ds-input.is-error {
  border-color: var(--input-error);
  color: var(--danger);
}

.ds-input:disabled {
  color: var(--text-disabled);
  opacity: 0.65;
}

.ds-select {
  color: var(--text-secondary);
}

.badge-row {
  gap: 8px;
}

.demo-divider {
  height: 1px;
  margin: 28px 0 22px;
  background: var(--border-hairline);
}

.ds-tabs {
  display: flex;
  align-items: flex-end;
  border-bottom: 1px solid var(--tabs-rule);
}

.ds-tabs button {
  position: relative;
  height: 30px;
  padding: 0 2px 8px;
  border: 0;
  background: transparent;
  color: var(--tabs-text);
  font-size: 12px;
}

.ds-tabs button + button {
  margin-left: 18px;
}

.ds-tabs button.selected {
  color: var(--tabs-text-active);
}

.ds-tabs button.selected::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: var(--tabs-indicator);
}

.tab-body {
  margin-top: 12px;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.7;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
}

.ds-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  background: var(--surface);
  font-size: 12px;
}

.ds-table th {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--table-head-bg);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-align: left;
}

.ds-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--table-row-border);
  color: var(--text-secondary);
}

.ds-table tbody tr:last-child td {
  border-bottom: 0;
}

.ds-table tbody tr:hover {
  background: var(--table-row-hover);
}

.ds-table code {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 10px;
}

.archive-card {
  padding: 15px;
  border: 1px solid var(--border-strong);
  background:
    var(--atmos-card-sheen),
    var(--surface);
}

.archive-card header,
.archive-card footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.archive-card header {
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-hairline);
}

.archive-index,
.archive-card footer span {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.03em;
}

.archive-card h4 {
  margin: 15px 0 6px;
  color: var(--text-primary);
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.archive-card p {
  margin: 0 0 17px;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.7;
}

.archive-card footer {
  padding-top: 10px;
  border-top: 1px solid var(--border-hairline);
}

.archive-card footer :deep(svg) {
  color: var(--sig-ink);
}

.ds-empty {
  position: relative;
  min-height: 190px;
  padding: 20px 16px;
  border: 1px dashed var(--border-strong);
  overflow: hidden;
}

.empty-seal {
  position: absolute;
  top: 12px;
  right: 12px;
  color: var(--sig-ink);
  opacity: 0.1;
}

.ds-empty h4 {
  margin: 0 0 7px;
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.ds-empty p {
  max-width: 34ch;
  margin: 0 0 16px;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.7;
}

.dialog-row {
  display: flex;
  align-items: center;
  gap: 18px;
}

.dialog-row p {
  max-width: 52ch;
  margin: 0;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.7;
}

.motion-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin-top: 22px;
  border: 1px solid var(--border);
  background: var(--border);
}

.motion-grid > div {
  padding: 15px;
  background: var(--surface);
}

.motion-grid span {
  display: block;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.04em;
}

.motion-grid code {
  display: block;
  margin-top: 6px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 18px;
}

.motion-grid p {
  margin-top: 4px;
  color: var(--text-muted);
  font-size: 10px;
  line-height: 1.5;
}

.motion-demo {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 18px;
  padding: 20px;
  border: 1px solid var(--border-hairline);
  background: var(--surface);
}

.ink-loader {
  position: relative;
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  border: 1px solid var(--border);
  border-radius: 50%;
}

.ink-loader span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--brand);
  box-shadow: 0 0 0 5px var(--brand-soft);
  animation: ink-breathe 1.9s var(--ease-ink) infinite;
}

.motion-demo p {
  margin: 0;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.7;
}

.motion-demo b {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
}

.motion-demo code {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 10px;
}

.ds-footer {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-top: 64px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.04em;
}

.demo-dialog {
  width: 420px;
  max-width: calc(100vw - 32px);
  margin: auto;
  padding: 0;
  border: 1px solid var(--dialog-border);
  border-top-color: var(--brand);
  border-radius: var(--radius-xs);
  background: var(--dialog-bg);
  color: var(--text-primary);
  box-shadow: var(--dialog-shadow);
}

.demo-dialog::backdrop {
  background: var(--dialog-scrim);
}

.demo-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 22px 22px 0;
}

.demo-dialog__head h2 {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.demo-dialog__body {
  padding: 8px 22px 20px;
}

.demo-dialog__body p {
  margin: 0;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.7;
}

.demo-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid var(--border-hairline);
}

@media (max-width: 1100px) {
  .ds-layout {
    grid-template-columns: 180px minmax(0, 1fr);
    padding: 0 22px;
  }

  .ds-main {
    padding-left: 34px;
  }

  .ds-top {
    grid-template-columns: 180px 1fr 180px;
    padding: 0 22px;
  }

  .ds-nav {
    padding-right: 18px;
  }

  .swatch-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .texture-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .ds-top {
    grid-template-columns: 1fr auto;
    height: 56px;
  }

  .ds-masthead {
    display: none;
  }

  .ds-layout {
    display: block;
    padding: 0 16px;
  }

  .ds-nav {
    position: static;
    min-height: 0;
    padding: 14px 0;
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }

  .nav-title,
  .nav-foot {
    display: none;
  }

  .ds-nav nav {
    flex-direction: row;
    gap: 18px;
    overflow-x: auto;
  }

  .ds-nav a {
    flex: 0 0 auto;
    padding: 3px 0;
    font-size: 12px;
  }

  .ds-main {
    padding: 0;
  }

  .ds-hero {
    min-height: 0;
    padding: 55px 0 38px;
  }

  .hero-seal {
    top: 30px;
    right: 0;
    opacity: 0.06;
  }

  .hero-en {
    font-size: 44px;
  }

  .hero-cn {
    font-size: 28px;
  }

  .hero-lede {
    font-size: 13px;
  }

  .hero-meta {
    gap: 20px;
    margin-top: 28px;
  }

  .ds-section {
    padding-top: 42px;
  }

  .section-head {
    display: block;
  }

  .section-head p {
    margin-top: 10px;
    text-align: left;
  }

  .section-head h2 {
    font-size: 22px;
  }

  .swatch-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .type-grid,
  .demo-grid {
    grid-template-columns: 1fr;
  }

  .type-spec {
    min-height: 0;
  }

  .type-copy {
    min-height: 0;
  }

  .texture-grid,
  .motion-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .seal-row {
    align-items: flex-start;
    gap: 16px;
  }

  .seal-large {
    width: 64px;
    height: 64px;
    flex-basis: 64px;
  }

  .demo-grid {
    gap: 0;
  }

  .button-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .button-row .btn {
    width: 100%;
  }

  .dialog-row {
    display: block;
  }

  .dialog-row p {
    margin-top: 10px;
  }

  .ds-footer {
    display: block;
    line-height: 1.8;
  }

  .ds-footer span {
    display: block;
  }
}

@media (max-width: 480px) {
  .swatch-grid,
  .texture-grid,
  .motion-grid {
    grid-template-columns: 1fr;
  }

  .seal-row {
    display: block;
  }

  .seal-copy {
    margin-top: 14px;
  }

  .ds-theme span {
    display: none;
  }
}
</style>
