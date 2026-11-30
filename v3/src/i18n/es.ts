// Spanish interface texts (see de.ts). Page content comes from Sanity.
import type { Interface } from './de';

const es: Interface = {
  code: 'es',
  htmlLang: 'es',
  name: 'Español',
  meta: { siteName: 'PRS Prime Re Solutions' },
  ui: {
    skip: 'Saltar al contenido',
    home: 'Inicio',
    language: 'Idioma',
    menu: 'Menú',
    menuOpen: 'Abrir menú',
    menuClose: 'Cerrar menú',
    search: 'Búsqueda',
    searchOpen: 'Abrir búsqueda',
    searchClose: 'Cerrar búsqueda',
    searchPlaceholder: 'Buscar, p. ej. Solvencia II, cópulas, equipo',
    searchEmpty: 'Sin resultados para',
    groups: { pages: 'Páginas', courses: 'Plan de estudios', people: 'Equipo' },
    prev: 'Anterior',
    next: 'Siguiente',
    slide: 'Imagen',
    slides: 'Imágenes',
    toTop: 'Volver arriba',
    version: 'Versión',
    countries: { ch: 'Suiza', si: 'Eslovenia', mx: 'México', pe: 'Perú', ec: 'Ecuador' },
    format: { workshop: 'Taller', seminar: 'Seminario', hours: 'horas' },
    figure: 'Fig.',
    flow: ['Datos', 'Modelo', 'Producto', 'Informe'],
    band: ['Banda de tolerancia', 'Desviación', 'corregido'],
    illo: { models: 'Simulación', products: 'Proceso', standards: 'Revisión' },
    voices: 'Testimonios de clientes',
    placeholder: 'Imagen pendiente',
  },
  nav: {
    expertise: 'Expertise',
    about: 'Sobre nosotros',
    contact: 'Contacto',
    groups: [
      {
        title: 'Expertise',
        page: 'expertise',
        links: [
          { label: 'Nuestros servicios', page: 'expertise', hash: 'leistungen' },
          { label: 'Cómo trabajamos', page: 'expertise', hash: 'arbeitsweise' },
          { label: 'PRS Academy', page: 'academy' },
          { label: 'Plan de estudios', page: 'curriculum' },
          { label: 'Nuestros clientes', page: 'expertise', hash: 'kunden' },
        ],
      },
      {
        title: 'Sobre nosotros',
        page: 'about',
        links: [
          { label: 'Sobre nosotros', page: 'about' },
          { label: 'Nuestro equipo', page: 'team' },
          { label: 'Contacto', page: 'contact', phoneOnly: true },
        ],
      },
    ],
  },
  footer: {
    imprint: 'Aviso legal',
    privacy: 'Privacidad',
    credits: 'Créditos de imagen',
    linkedin: 'PRS en LinkedIn',
    copyright: '© 2026 PRS Prime Re Solutions AG',
  },
  mail: { subject: 'Consulta', event: 'Evento', general: 'Consulta general' },
  // labels for screen readers on the team page: "Currículum de <name>", "Correo a <name>"
  team: { cvOf: 'Currículum de', emailTo: 'Correo a' },
  legal: {
    imprint: 'Aviso legal',
    privacy: 'Privacidad',
    credits: 'Créditos de imagen',
    placeholder: 'Texto provisional: PRS proporcionará el texto jurídicamente vinculante.',
    photos: 'Fotografía (página de inicio)',
    paintings: 'Pinturas',
    paintingsNote: 'Todas las pinturas son de dominio público.',
  },
  notFound: { title: 'Página no encontrada', text: 'Esta página no existe (o ya no existe).', cta: 'Ir a la página de inicio' },
};

export default es;
