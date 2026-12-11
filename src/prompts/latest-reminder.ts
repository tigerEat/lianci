// DeepSeek user metadata: a `latest_reminder` message placed immediately
// before the user message. Format: date,weekday,location,platform,language
// https://api-docs.deepseek.com/zh-cn/guides/latest_reminder/

export type ReminderLocale = 'zh-CN' | 'en';

export interface LatestReminderOptions {
  locale: ReminderLocale;
  /** Free-form location; the API allows this field to be empty. */
  location?: string;
  /** Injectable clock for deterministic checks. */
  now?: Date;
}

const WEEKDAY_LOCALES: Record<ReminderLocale, string> = {
  'zh-CN': 'zh-CN',
  en: 'en-US',
};

const LANGUAGE_NAMES: Record<ReminderLocale, string> = {
  'zh-CN': '中文',
  en: 'English',
};

export function toReminderLocale(value: string): ReminderLocale {
  return value === 'en' ? 'en' : 'zh-CN';
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatReminderDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function formatReminderWeekday(date: Date, locale: ReminderLocale): string {
  return new Intl.DateTimeFormat(WEEKDAY_LOCALES[locale], { weekday: 'long' }).format(date);
}

/** Builds the metadata string; the caller puts it in a `latest_reminder` message. */
export function buildLatestReminder(options: LatestReminderOptions): string {
  const now = options.now ?? new Date();
  const location = (options.location ?? '').replace(/[\r\n]+/g, ' ').trim();

  return [
    formatReminderDate(now),
    formatReminderWeekday(now, options.locale),
    location,
    'Web',
    LANGUAGE_NAMES[options.locale],
  ].join(',');
}
