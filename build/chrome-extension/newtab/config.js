/**
 * newtab/config.js
 * Configuración de las secciones de herramientas (Ingeniería, Comercial, CAE…).
 *
 * Cada sección lee el catálogo tools.json de una carpeta de SharePoint de cottesgroup.
 * La URL de la carpeta se copia desde el navegador al abrirla en la biblioteca de documentos
 * (la ruta real, p. ej. ".../Documentos compartidos/...", no el enlace "Copiar vínculo").
 * Añadir herramientas no requiere tocar la extensión: basta con subir el HTML y editar tools.json.
 *
 * Estos son los valores por defecto: cada usuario puede activar, renombrar o cambiar la carpeta
 * de cada sección (Ajustes → Secciones de herramientas) y añadir, cambiar u ocultar herramientas
 * con el botón «✎ Editar» de cada sección.
 */

// eslint-disable-next-line no-unused-vars
const TOOLS_BASE_URL = "https://cottesgroup.sharepoint.com/sites/INGENIERA/Documentos compartidos/Herramientas/Herramientas";

// Carpeta «Herramientas» de la biblioteca «Documentos compartidos» de un sitio de SharePoint
const sharePointToolsFolder = site => `https://cottesgroup.sharepoint.com/sites/${site}/Documentos compartidos/Herramientas`;

// Solo Ingeniería viene activa; las demás quedan preparadas para activarlas en Ajustes
// cuando su sitio tenga la carpeta Herramientas con su tools.json.
// eslint-disable-next-line no-unused-vars
const TOOL_HUBS = [
  { id: 'ingenieria', name: 'Herramientas Ingeniería', icon: '🧮', folder: TOOLS_BASE_URL, enabled: true },
  { id: 'comercial', name: 'Herramientas Comercial', icon: '💼', folder: sharePointToolsFolder('Comercial'), enabled: false },
  { id: 'services', name: 'Herramientas Services', icon: '🛠️', folder: sharePointToolsFolder('Services'), enabled: false },
  { id: 'cae', name: 'Herramientas CAE', icon: '📐', folder: sharePointToolsFolder('CAE'), enabled: false },
  { id: 'general', name: 'Herramientas General', icon: '🏢', folder: sharePointToolsFolder('General'), enabled: false }
];

// Cottés Informa: noticias publicadas en el sitio de SharePoint («+ Nuevo → Publicación de noticias»),
// avisos fijados y publicaciones de LinkedIn destacadas en anuncios.json (ruta relativa al sitio).
// El sitio se puede cambiar en Ajustes.
// eslint-disable-next-line no-unused-vars
const ANNOUNCEMENTS_CONFIG = {
  site: 'https://cottesgroup.sharepoint.com',
  pinnedFile: 'Documentos compartidos/Anuncios/anuncios.json',
  maxNews: 6,
  linkedinPage: 'https://www.linkedin.com/company/attlon/posts/',
  // Feed RSS de las publicaciones de LinkedIn (p. ej. de RSS.app). Vacío = solo las de anuncios.json
  linkedinFeed: 'https://rss.app/feeds/McRo6LJlMHlEKIKP.xml'
};
