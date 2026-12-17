// Rich text from the Studio as HTML: paragraphs, subheadings, bullet and numbered lists, bold and links — exactly
// what the Studio offers (studio/schemaTypes/fields.ts, localeBlock; studio/schemaTypes/news.ts for the news posts,
// which add a second subheading level, passages marked as another language, and pictures, galleries, videos and
// files, rendered by the caller through `custom`). No italics (the client, 17 Dec: they are not part of the visual
// identity): a passage still marked italic from before is written upright, as the rest.
import { esc, safeHref } from '../lib/html';

export interface Span { _type: 'span'; text: string; marks?: string[] }
export interface Block {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children?: Span[];
  markDefs?: { _key: string; _type: string; href?: string; lang?: string }[];
  [key: string]: unknown;
}

export interface RenderOptions {
  /** HTML for a block that is not text (a picture, a gallery …); nothing for unknown types */
  custom?: (block: Block) => string | undefined;
  /** where a link leads instead (null: no link, its words stay as text; undefined: where it says) */
  link?: (href: string) => string | null | undefined;
}

/** the language of the whole block, when every span carries the same "language" mark */
function blockLanguage(block: Block): { key: string; lang: string } | undefined {
  const defs = (block.markDefs ?? []).filter((m) => m._type === 'language' && m.lang);
  const spans = (block.children ?? []).filter((s) => s.text !== '');
  for (const d of defs) if (spans.length && spans.every((s) => s.marks?.includes(d._key))) return { key: d._key, lang: d.lang! };
  return undefined;
}

function inline(block: Block, skip: string | undefined, options: RenderOptions): string {
  const defs = new Map((block.markDefs ?? []).map((m) => [m._key, m]));
  return (block.children ?? [])
    .map((span) => {
      let html = esc(span.text ?? '').replace(/\n/g, '<br />');
      for (const mark of span.marks ?? []) {
        if (mark === skip || mark === 'em') continue;
        if (mark === 'strong') html = `<strong>${html}</strong>`;
        else {
          const def = defs.get(mark);
          // a link of an unsafe kind (javascript: …) stays plain text, as does one the caller takes away
          const safe = def?._type === 'link' ? safeHref(def.href) : undefined;
          const moved = safe && options.link?.(safe);
          const href = moved === null ? undefined : (moved ?? safe);
          if (href) {
            const external = /^https?:/i.test(href) || /\/media\/[\w.-]+$/.test(href); // a file of the website's too
            html = `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${html}</a>`;
          } else if (def?._type === 'language' && def.lang) html = `<span lang="${esc(def.lang)}">${html}</span>`;
        }
      }
      return html;
    })
    .join('');
}

export function renderPortableText(blocks: Block[], options: RenderOptions = {}): string {
  let html = '';
  let list: 'ul' | 'ol' | null = null;
  for (const b of blocks) {
    const tag = b._type === 'block' ? (b.listItem === 'number' ? 'ol' : b.listItem === 'bullet' ? 'ul' : null) : null;
    if (list && tag !== list) {
      html += `</${list}>`;
      list = null;
    }
    if (b._type !== 'block') {
      html += options.custom?.(b) ?? '';
      continue;
    }
    const lang = blockLanguage(b);
    const attr = lang ? ` lang="${esc(lang.lang)}"` : '';
    const content = inline(b, lang?.key, options);
    if (tag) {
      if (!list) {
        html += tag === 'ul' ? '<ul role="list">' : `<${tag}>`; // the bullet is drawn (global.css): still a list to screen readers
        list = tag;
      }
      html += `<li${attr}>${content}</li>`;
    } else if (b.style === 'h2' || b.style === 'h3') {
      const level = b.style === 'h2' ? 2 : 3;
      html += `<h${level} class="h4"${attr}>${content}</h${level}>`;
    } else html += `<p${attr}>${content}</p>`;
  }
  if (list) html += `</${list}>`;
  return html;
}

/**
 * A paragraph's line breaks that follow the end of a sentence start a new paragraph (refinement B1, the client,
 * 15 Dec): the posts from the old website separate their thoughts with single line breaks, which read as one long
 * block. Other line breaks stay (an address, a list of names); lists and subheadings stay as they are. Done as the
 * page is built: the texts in the Studio do not change.
 */
const SENTENCE_END = /[.!?:]["”»)]?$/;
export function sentenceParagraphs(blocks: Block[]): Block[] {
  return blocks.flatMap((b) => {
    if (b._type !== 'block' || b.listItem || (b.style && b.style !== 'normal')) return [b];
    const parts: Span[][] = [[]];
    let text = ''; // the current paragraph's text so far
    for (const span of b.children ?? []) {
      (span.text ?? '').split('\n').forEach((piece, i) => {
        if (i > 0 && text.trim()) {
          if (SENTENCE_END.test(text.trim())) {
            parts.push([]);
            text = '';
          } else {
            parts[parts.length - 1].push({ ...span, text: '\n' });
            text += '\n';
          }
        }
        if (piece) {
          parts[parts.length - 1].push({ ...span, text: piece });
          text += piece;
        }
      });
    }
    const kept = parts.filter((p) => p.some((s) => s.text.trim()));
    if (kept.length < 2) return [b];
    return kept.map((children, i) => ({ ...b, _key: `${b._key ?? 'p'}-${i}`, children }));
  });
}

/** the plain text of rich text (search index) */
export function portableTextToPlain(blocks: Block[]): string {
  return blocks
    .filter((b) => b._type === 'block')
    .map((b) => (b.children ?? []).map((s) => s.text ?? '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** rich text as rows of a label and its text (the legal page): each subheading starts a row and labels the blocks
 *  that follow it; blocks before the first subheading form a row without a label */
export function portableTextToRows(blocks: Block[]): { label: string; html: string }[] {
  const rows: { label: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    if (b._type === 'block' && (b.style === 'h2' || b.style === 'h3')) rows.push({ label: portableTextToPlain([b]), blocks: [] });
    else if (rows.length) rows[rows.length - 1].blocks.push(b);
    else rows.push({ label: '', blocks: [b] });
  }
  return rows.map((r) => ({ label: r.label, html: renderPortableText(r.blocks) }));
}
