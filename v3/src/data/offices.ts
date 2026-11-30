// Offices from the Figma "Kontakt" component (shown above the footer on every page) and the "Kontakt" frame.
export const EMAIL = 'solutions@prs-zug.com';

export interface Office {
  key: 'ch' | 'latam' | 'mx';
  address?: string[];
  phone: string;
}

export const offices: Office[] = [
  { key: 'ch', address: ['PRS', 'Raingässli 1', '6300 Zug'], phone: '+41 41 541 79 16' },
  { key: 'latam', phone: '+51 94 796 20 00' },
  { key: 'mx', phone: '+52 55 6316 0832' },
];

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
