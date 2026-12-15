/** Intl formatters are expensive to build; reuse one per locale. */
const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(locale: string): Intl.DateTimeFormat {
  const key = locale === 'zh-CN' ? 'zh-CN' : 'en';
  let formatter = timeFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(key, {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    timeFormatters.set(key, formatter);
  }
  return formatter;
}

export function formatTime(timestamp: number, locale: string): string {
  try {
    return formatterFor(locale).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}
