/** a whole number with its thousands grouped by ’ (Swiss style, in every language of the site): 12’500 */
export const groupDigits = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
