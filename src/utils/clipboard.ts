/**
 * Copies text to the clipboard, preferring the async Clipboard API and falling
 * back to a hidden textarea when the API is missing or permission is denied
 * (insecure origins, embedded webviews, older browsers).
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the selection-based path.
    }
  }

  return copyBySelection(text);
}

function copyBySelection(text: string): boolean {
  if (typeof document === 'undefined') return false;

  const previouslyFocused = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
    if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
  }

  return copied;
}
