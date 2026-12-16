// Contact page against Figma "Kontakt" (1440) and "Phone Kontakt" (390), 12 Dec: the client asked for the page exactly
// as designed. Positions are those of the file (texts: their capitals to the baseline, as Figma's trimmed boxes),
// allowing 1 px for the 60 px bar (the file's is 59.7) and the font's rounding.
// - "Kontakt" (18/27 regular) and the address (16/24 light since 15 Dec, 22:22 UTC; 7 lines with a blank one) side
//   by side 120 px below the bar (phones 100: the address 40 px below the label), the map's picture box 290 × 205
//   (phones 350 × 248, 90 px below the address) with no line around it and nothing on it, the credit 20 px below it
//   (12/18 regular in black, also on phones, whose frame sets the line's letters 12/18; the links not underlined):
//   «© OpenMapTiles © OpenStreetMap», the two credits the licences require (the client, 16 Dec; the file's line
//   «© OpenMapTiles» alone 15 to 16 Dec);
// - the form 100 px below the credit: only the file's boxes (Vorname | Nachname, E-Mail *, Firma, Nachricht *;
//   phones one per row), 53 px high (the message's 150), 40 px apart, the consent box (20 px) 40 px below, its text
//   15 px to its right, the button (194 × 50, green from the start) 40 px below that, the offices band 120 px below
//   the button (phones 90); no topic to choose, no handle on the message box;
// - iPads (no frame in the file): the same parts in the text column, the map 60 px below the address.
// usage: node contactcheck.cjs <base> (e.g. http://127.0.0.1:8766/PRS)
const { chromium } = require('playwright');
const base = process.argv[2];
let bad = 0;
const check = (ok, what, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${info ? ` (${info})` : ''}`); };
const near = (a, b, d = 1) => Math.abs(a - b) <= d;
const INK = 'rgb(53, 52, 47)', GREEN = 'rgb(94, 138, 104)', BLACK = 'rgb(0, 0, 0)';
// the file's numbers (document y; x from the left edge), 15 Dec, 22:22 UTC: the address 156 px high at 16/24 (175 at
// 18/27 before), so on phones everything below it stands 19 px higher than before
const FIG = {
  1440: {
    label: [95, 179.7], address: [415, 179.7, 156], map: [735, 179.7, 290, 205], credit: [735, 404.7],
    boxes: [[415, 513.7, 290, 53], [735, 513.7, 290, 53], [415, 606.7, 610, 53], [415, 699.7, 610, 53], [415, 792.7, 610, 150]],
    tick: [415, 982.7], tickText: [450, 986.7], button: [415, 1042.7, 194, 50], offices: 1212.7,
  },
  390: {
    label: [20, 159.7], address: [20, 212.7, 156], map: [20, 458.7, 350, 247.7], credit: [20, 726.4],
    boxes: [[20, 835.4, 350, 53], [20, 928.4, 350, 53], [20, 1021.4, 350, 53], [20, 1114.4, 350, 53], [20, 1207.4, 350, 150]],
    tick: [20, 1397.4], tickText: [55, 1401.4], button: [20, 1457.4, 194, 50], offices: 1597.4,
  },
};
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[1440, 900], [834, 1112], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    await p.goto(`${base}/de/contact/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const g = await p.evaluate(() => {
      const box = (el) => { const x = el.getBoundingClientRect(); return { l: x.left, t: x.top + scrollY, w: x.width, h: x.height, b: x.bottom + scrollY }; };
      // a text's capitals to its baseline: its line boxes less the space above the capitals and below the baseline
      const cap = (el) => {
        const cs = getComputedStyle(el), probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;display:block;height:1cap;font:inherit;';
        el.append(probe);
        const capPx = probe.getBoundingClientRect().height;
        probe.remove();
        const lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize), up = parseFloat(cs.getPropertyValue('--trim-up')) * fs || 0;
        const x = box(el), top = x.t + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth);
        const lines = Math.round((x.h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / lh);
        return { l: x.l, t: top + (lh - capPx) / 2 - up, h: (lines - 1) * lh + capPx, lines };
      };
      const font = (el) => { const cs = getComputedStyle(el); return `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${cs.color}`; };
      const q = (s) => document.querySelector(s);
      const label = q('.intro__label'), lines = q('.contact-head__lines'), link = q('.office-map__link'), credit = q('.office-map__credit');
      const tickLabel = q('.consent label'), btn = q('[data-form] [data-form-submit]');
      return {
        label: { ...cap(label), font: font(label), text: label.textContent.trim() },
        address: { ...cap(lines), font: font(lines) },
        map: { ...box(link), frame: getComputedStyle(link, '::after').content, on: [...link.children].map((c) => c.className || c.tagName.toLowerCase()) },
        credit: { ...cap(credit), font: font(credit), deco: getComputedStyle(credit.querySelector('a')).textDecorationLine, text: credit.textContent.trim().replace(/\s+/g, ' '), href: [...credit.querySelectorAll('a')].map((a) => a.href).join() },
        boxes: [...document.querySelectorAll('[data-form] .field__input')].map(box),
        resize: getComputedStyle(q('[data-form] textarea')).resize,
        tick: box(q('.consent input')), tickText: cap(tickLabel),
        button: { ...box(btn), color: getComputedStyle(btn).color, ring: getComputedStyle(btn, '::before').boxShadow, disabled: btn.getAttribute('aria-disabled') },
        offices: box(q('.offices')).t,
        extra: document.querySelectorAll('[data-form] .chip, [data-form] select, [data-form] [name="about"], .form__more, .office-map__open').length,
      };
    });
    const name = w >= 1100 ? 'desktop' : w >= 640 ? 'iPad' : 'phone';
    const f = FIG[w];
    check(g.label.text === 'Kontakt' && g.label.font === `18px/27px 400 ${INK}` && g.address.font === `16px/24px 300 ${INK}` && g.address.lines === 7,
      `${name}: "Kontakt" 18/27 regular, the address 16/24 light in 7 lines`, `${g.label.font}; ${g.address.font}, ${g.address.lines} lines`);
    check(g.credit.font === `12px/18px 400 ${BLACK}` && g.credit.deco === 'none' && g.credit.text === '© OpenMapTiles © OpenStreetMap'
      && g.credit.href === 'https://openmaptiles.org/,https://www.openstreetmap.org/copyright' && g.credit.lines === 1,
      `${name}: below the map «© OpenMapTiles © OpenStreetMap» on one line (the licences' credits, the client 16 Dec), 12/18 regular in black, the links to openmaptiles.org and openstreetmap.org/copyright not underlined`, `${g.credit.font}, ${g.credit.deco}, ${g.credit.text}, ${g.credit.href}, ${g.credit.lines} lines`);
    check(g.map.frame === 'none' && g.map.on.join() === 'picture' && g.extra === 0 && g.resize === 'none',
      `${name}: no line around the map and nothing on it (its marker is in the picture, version C, 14 Dec); no topic to choose; no handle on the message box`, `${g.map.frame}; ${g.map.on.join()}; ${g.extra} extra; resize ${g.resize}`);
    check(g.button.color === GREEN && /94, 138, 104/.test(g.button.ring) && g.button.disabled === null,
      `${name}: the button green from the start`, `${g.button.color}, ${g.button.ring}`);
    if (f) {
      const at = (x, ex) => near(x.l, ex[0]) && near(x.t, ex[1]);
      check(at(g.label, f.label) && at(g.address, f.address) && near(g.address.h, f.address[2]),
        `${name}: label at ${f.label}, address at ${f.address.slice(0, 2)} (${f.address[2]} high)`, `label ${g.label.l.toFixed(1)},${g.label.t.toFixed(1)}; address ${g.address.l.toFixed(1)},${g.address.t.toFixed(1)} ${g.address.h.toFixed(1)}`);
      check(at(g.map, f.map) && near(g.map.w, f.map[2]) && near(g.map.h, f.map[3]) && at(g.credit, f.credit),
        `${name}: map ${f.map[2]} × ${f.map[3]} at ${f.map.slice(0, 2)}, credit at ${f.credit}`, `map ${g.map.l.toFixed(1)},${g.map.t.toFixed(1)} ${g.map.w.toFixed(1)}×${g.map.h.toFixed(1)}; credit ${g.credit.l.toFixed(1)},${g.credit.t.toFixed(1)}`);
      const boxesOk = g.boxes.length === 5 && f.boxes.every((e, i) => at(g.boxes[i], e) && near(g.boxes[i].w, e[2]) && near(g.boxes[i].h, e[3]));
      check(boxesOk, `${name}: the five boxes where the file has them`, g.boxes.map((x) => `${x.l.toFixed(1)},${x.t.toFixed(1)} ${x.w.toFixed(1)}×${x.h.toFixed(1)}`).join('; '));
      check(at(g.tick, f.tick) && g.tick.w === 20 && g.tick.h === 20 && at(g.tickText, f.tickText) && at(g.button, f.button) && near(g.button.w, f.button[2]) && near(g.button.h, f.button[3]) && near(g.offices, f.offices),
        `${name}: consent at ${f.tick}, its text at ${f.tickText}, button ${f.button[2]} × ${f.button[3]} at ${f.button.slice(0, 2)}, offices band at ${f.offices}`,
        `tick ${g.tick.l},${g.tick.t.toFixed(1)}; text ${g.tickText.l.toFixed(1)},${g.tickText.t.toFixed(1)}; button ${g.button.l},${g.button.t.toFixed(1)} ${g.button.w.toFixed(1)}×${g.button.h}; offices ${g.offices.toFixed(1)}`);
    } else {
      // iPad: the same parts, the map 60 px below the address, the form 100 px below the credit, 40 px between its rows
      const rows = [...new Set(g.boxes.map((x) => x.t))];
      const gaps = rows.slice(1).map((t, i) => t - g.boxes.find((x) => x.t === rows[i]).b);
      const capBottom = g.address.t + g.address.h;
      check(near(g.map.t - capBottom, 60) && near(g.map.l, g.address.l) && near(g.credit.t - g.map.b, 20) && near(g.boxes[0].t - (g.credit.t + g.credit.h), 100)
        && gaps.length === 3 && gaps.every((x) => near(x, 40, 0.1)) && near(g.tick.t - g.boxes[4].b, 40, 0.1) && near(g.button.t - g.tick.b, 40, 0.1) && near(g.offices - g.button.b, 120),
        `${name}: map 60 px below the address, credit 20 below it, form 100 below that, rows 40 apart, offices 120 below the button`,
        `map ${(g.map.t - capBottom).toFixed(1)}, credit ${(g.credit.t - g.map.b).toFixed(1)}, form ${(g.boxes[0].t - g.credit.t - g.credit.h).toFixed(1)}, rows ${gaps.map((x) => x.toFixed(1))}, offices ${(g.offices - g.button.b).toFixed(1)}`);
    }
    // pressing the button with nothing filled in shows what is missing
    await p.click('[data-form] [data-form-submit]'); // the contact form's
    const errs = await p.evaluate(() => [...document.querySelectorAll('[data-form] .field__error')].filter((e) => !e.hidden).length);
    check(errs === 3, `${name}: pressing the button with nothing filled in names the three missing fields`, `${errs}`);
    // desktop: under the pointer the button fills green only once e-mail, message and consent are filled (3 Dec)
    if (name === 'desktop') {
      const fill = async () => {
        await p.mouse.move(0, 0);
        await p.hover('[data-form] [data-form-submit]');
        await p.waitForTimeout(300);
        return p.evaluate(() => getComputedStyle(document.querySelector('[data-form] [data-form-submit]'), '::before').backgroundColor);
      };
      const before = await fill();
      await p.fill('#f-email', 'name@example.com');
      await p.fill('#f-message', 'Test');
      await p.check('#f-consent');
      const after = await fill();
      check(before === 'rgb(255, 255, 255)' && after === 'rgb(94, 138, 104)',
        'desktop: under the pointer the button stays white until the fields with * are filled, then fills green', `${before} → ${after}`);
    }
    await p.close();
  }
  // a subject from a button of the site fills the message's first line
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(() => { try { sessionStorage.setItem('prs-intro', '1'); } catch {} });
    await p.goto(`${base}/de/contact/?thema=${encodeURIComponent('Workshop (16 Stunden)')}#anfrage`, { waitUntil: 'networkidle' });
    const v = await p.evaluate(() => [document.querySelector('#f-message').value, document.querySelector('[name="topic"]').value]);
    check(v[0].startsWith('Ich interessiere mich für «Workshop (16 Stunden)».') && v[1] === 'Workshop (16 Stunden)', 'a subject from a button fills the message and the e-mail subject', JSON.stringify(v));
    await p.close();
  }
  await b.close();
  console.log(bad ? `${bad} FAILED` : 'all passed');
  process.exit(bad ? 1 : 0);
})();
