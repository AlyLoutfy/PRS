// The proposal pages (lib/proposals.ts). The logo intro's versions (components/proposals/LogoIntro.astro) play once
// they are in view, and again when "Replay" is pressed; on the page that shows a version where it will be, "Replay"
// opens the page afresh, intro and hero together.
import { $, $$ } from './dom';

const play = (logo: HTMLElement) => {
  logo.classList.remove('is-on');
  void logo.offsetWidth; // the animations start again from the beginning
  logo.classList.add('is-on');
};

const logos = $$('.pro__stage [data-pintro]');
if (logos.length) {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        play(e.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );
  logos.forEach((l) => seen.observe(l));
  $$('[data-pintro-replay]').forEach((b) =>
    b.addEventListener('click', () => {
      const logo = $('[data-pintro]', b.closest('.pro__item') ?? undefined);
      if (logo) play(logo);
    }),
  );
  $('[data-pintro-all]')?.addEventListener('click', () => logos.forEach(play));
}

$('[data-pintro-reload]')?.addEventListener('click', () => location.reload());

// The news article's "Copy link" (components/proposals/NewsShare.astro): the address to the clipboard, and for two
// seconds "Link copied" in its place, which screen readers hear too.
$$<HTMLButtonElement>('[data-copy]').forEach((b) => {
  const label = b.textContent ?? '';
  const status = $('[data-copy-status]', b.closest('.pshare') ?? undefined);
  let timer = 0;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy ?? location.href);
    } catch {
      return; // no clipboard (an old browser, or not allowed): the address stays in the browser's bar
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
