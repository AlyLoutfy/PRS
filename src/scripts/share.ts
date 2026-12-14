// A news post's "Copy link" (components/NewsShare.astro): the post's address to the clipboard, and for two seconds
// "Link copied" in its place, which screen readers hear too. Without a clipboard (an old browser, or not allowed) the
// button does nothing; the address stays in the browser's bar.
import { $, $$ } from './dom';

$$<HTMLButtonElement>('[data-copy]').forEach((b) => {
  const label = b.textContent ?? '';
  const status = $('[data-copy-status]', b.closest('[data-share]') ?? undefined);
  let timer = 0;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy || location.href);
    } catch {
      return;
    }
    b.textContent = b.dataset.done ?? label;
    if (status) status.textContent = b.dataset.done ?? '';
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      b.textContent = label;
      if (status) status.textContent = '';
    }, 2000);
  });
});
