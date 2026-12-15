// Helpers for HTML written as text: the rich text from the CMS, the search results, the enquiry form's messages and the
// pages' text as they are built (numbers kept with their words).

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** text or an attribute value with the HTML special characters escaped */
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** a link address from the CMS if it is of a safe kind (web, e-mail, phone, this site); never javascript: or data: */
export const safeHref = (href: string | null | undefined): string | undefined => {
  const h = href?.trim();
  return h && /^(?:https?:|mailto:|tel:|\/|#)/i.test(h) ? h : undefined;
};

/** JSON for a <script type="application/json">: "<" is escaped, so no text in it can close the script */
export const jsonScript = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

/**
 * A page's HTML with each number kept with the word after it (refinement B3, the client, 15 Dec): the space between
 * them does not break ("16 Stunden", "19 Themen", "11 März 2024"), so no line ends with the number. Only in the text
 * between the tags: not in attributes, scripts, styles or preformatted text.
 */
const RAW = /^<(script|style|textarea|pre)\b/i;
export function keepNumbersWithWords(html: string): string {
  let raw: string | undefined; // inside an element whose text is left alone
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        if (raw) {
          if (part.toLowerCase().startsWith(`</${raw}`)) raw = undefined;
        } else if (!part.endsWith('/>')) raw = part.match(RAW)?.[1].toLowerCase();
        return part;
      }
      return raw ? part : part.replace(/(\d) (?=\p{L})/gu, '$1 ');
    })
    .join('');
}
