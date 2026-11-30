// Client logos of the Figma "Logos" component, in the design's order. Shown 48 px high (phone 28 px).
import { withBase } from '../lib/url';

export const clients: { key: string; name: string }[] = [
  { key: 'swiss-re', name: 'Swiss Re' },
  { key: 'zurich', name: 'Zurich' },
  { key: 'munich-re', name: 'Munich Re' },
  { key: 'world-bank', name: 'The World Bank' },
  { key: 'rimac', name: 'Rimac Seguros' },
  { key: 'allianz', name: 'Allianz' },
  { key: 'helvetia', name: 'Helvetia' },
  { key: 'amf', name: 'AMF – Financial Supervisory Authority' },
  { key: 'scor', name: 'SCOR Digital Solutions' },
  { key: 'six', name: 'SIX' },
  { key: 'mapfre', name: 'Mapfre' },
  { key: 'sompo', name: 'Sompo' },
];

export const clientSrc = (key: string) => withBase(`/clients/${key}.webp`);
