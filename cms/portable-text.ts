// Rich text from the Studio (Impressum, Datenschutz) as HTML: paragraphs, subheadings, bullet and numbered lists,
// bold, italic and links — exactly what the Studio offers there (studio/schemaTypes/fields.ts, localeBlock).

export interface Span { _type: 'span'; text: string; marks?: string[] }
export interface Block {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children?: Span[];
  markDefs?: { _key: string; _type: string; href?: string }[];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function inline(block: Block): string {
  const defs = new Map((block.markDefs ?? []).map((m) => [m._key, m]));
  return (block.children ?? [])
    .map((span) => {
      let html = esc(span.text ?? '').replace(/\n/g, '<br />');
      for (const mark of span.marks ?? []) {
        if (mark === 'strong') html = `<strong>${html}</strong>`;
        else if (mark === 'em') html = `<em>${html}</em>`;
        else {
          const def = defs.get(mark);
          if (def?._type === 'link' && def.href) {
            const external = /^https?:/.test(def.href);
            html = `<a href="${esc(def.href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${html}</a>`;
          }
        }
      }
      return html;
    })
    .join('');
}

export function renderPortableText(blocks: Block[]): string {
  let html = '';
  let list: 'ul' | 'ol' | null = null;
  for (const b of blocks) {
    if (b._type !== 'block') continue;
    const tag = b.listItem === 'number' ? 'ol' : b.listItem === 'bullet' ? 'ul' : null;
    if (list && tag !== list) {
      html += `</${list}>`;
      list = null;
    }
    if (tag) {
      if (!list) {
        html += `<${tag}>`;
        list = tag;
      }
      html += `<li>${inline(b)}</li>`;
    } else if (b.style === 'h3') html += `<h3 class="h4">${inline(b)}</h3>`;
    else html += `<p>${inline(b)}</p>`;
  }
  if (list) html += `</${list}>`;
  return html;
}
