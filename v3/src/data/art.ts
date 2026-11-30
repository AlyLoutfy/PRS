// Paintings used in the Figma file, framed as the design frames them (see scripts/figma-assets.mjs).
// Every painting carries the caption of the Figma "Computer Photo Hoover" component — "Title, Painter, Year",
// bottom left — and in v3 it is always visible.
import type { Locale } from '../i18n';
import { withBase } from '../lib/url';

type L = Record<Locale, string>;

export interface Art {
  title: L;
  artist: L;
  year: L | string;
  collection: string;
  /** average colour, shown in the frame while the file loads */
  tone: string;
}

const holbein: L = { de: 'Hans Holbein d. J.', en: 'Hans Holbein the Younger', es: 'Hans Holbein el Joven' };
const bruegel: L = { de: 'Pieter Bruegel d. Ä.', en: 'Pieter Bruegel the Elder', es: 'Pieter Brueghel el Viejo' };

export const art = {
  census: {
    title: { de: 'Die Volkszählung zu Bethlehem', en: 'The Census at Bethlehem', es: 'El censo de Belén' },
    artist: bruegel, year: '1566', collection: 'Royal Museums of Fine Arts of Belgium, Brussels', tone: '#675f4b',
  },
  harvesters: {
    title: { de: 'Die Kornernte', en: 'The Harvesters', es: 'Los cosechadores' },
    artist: bruegel, year: '1565', collection: 'The Metropolitan Museum of Art, New York', tone: '#8a7a4e',
  },
  gisze: {
    title: { de: 'Der Kaufmann Georg Gisze', en: 'The Merchant Georg Gisze', es: 'El mercader Georg Gisze' },
    artist: holbein, year: '1532', collection: 'Gemäldegalerie, Berlin', tone: '#3b3c2c',
  },
  ambassadors: {
    title: { de: 'Die Gesandten', en: 'The Ambassadors', es: 'Los embajadores' },
    artist: holbein, year: '1533', collection: 'National Gallery, London', tone: '#3d3a2c',
  },
  goldsmith: {
    title: { de: 'Ein Goldschmied in seiner Werkstatt', en: 'A Goldsmith in His Shop', es: 'Un orfebre en su taller' },
    artist: { de: 'Petrus Christus', en: 'Petrus Christus', es: 'Petrus Christus' }, year: '1449', collection: 'The Metropolitan Museum of Art, New York', tone: '#6b3a2a',
  },
  palamedesz: {
    title: { de: 'Fröhliche Gesellschaft in einem Interieur', en: 'A Merry Company in an Interior', es: 'Alegre compañía en un interior' },
    artist: { de: 'Anthonie Palamedesz', en: 'Anthonie Palamedesz', es: 'Anthonie Palamedesz' }, year: '1633', collection: 'Harvard Art Museums, Cambridge (MA)', tone: '#6f6150',
  },
  steen: {
    title: { de: 'Wie die Alten sungen, so zwitschern die Jungen', en: 'As the Old Sing, So Pipe the Young', es: 'Como cantan los viejos, así pían los jóvenes' },
    artist: { de: 'Jan Steen', en: 'Jan Steen', es: 'Jan Steen' }, year: { de: 'um 1668–1670', en: 'c. 1668–1670', es: 'h. 1668–1670' }, collection: 'Mauritshuis, Den Haag', tone: '#5b4632',
  },
  athens: {
    title: { de: 'Die Schule von Athen (Ausschnitt)', en: 'The School of Athens (detail)', es: 'La escuela de Atenas (detalle)' },
    artist: { de: 'Raffael', en: 'Raphael', es: 'Rafael' }, year: '1509–1511', collection: 'Apostolischer Palast, Vatikan', tone: '#8d7b62',
  },
} satisfies Record<string, Art>;

export type ArtKey = keyof typeof art;

export const artSrc = (key: ArtKey, w: 400 | 800 = 800) => withBase(`/art/${key}-${w}.webp`);
export const artSrcSet = (key: ArtKey) => `${artSrc(key, 400)} 400w, ${artSrc(key, 800)} 800w`;

/** "Title, Painter, Year" — the Figma caption format */
export function artCaption(key: ArtKey, lang: Locale): string {
  const a: Art = art[key];
  const year = typeof a.year === 'string' ? a.year : a.year[lang];
  return `${a.title[lang]}, ${a.artist[lang]}, ${year}`;
}
