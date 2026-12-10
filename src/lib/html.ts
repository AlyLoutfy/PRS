// Helpers for HTML written as text: the rich text from the CMS, the search results and the enquiry form's messages.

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
