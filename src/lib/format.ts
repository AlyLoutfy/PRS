/** a whole number with its thousands grouped by ’ (Swiss style, in every language of the site): 12’500 */
export const groupDigits = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');

/** who said a quote, "Name, role, organisation": the name (up to the first comma) and the rest from the comma on, so
 *  the name can be set in semibold and the rest in regular (Quotes.astro, QuoteBlock.astro) */
export const splitBy = (by: string): { name: string; rest: string } => {
  const comma = by.indexOf(',');
  return comma < 0 ? { name: by, rest: '' } : { name: by.slice(0, comma), rest: by.slice(comma) };
};
