/**
 * newtab.js - Attlon Corporate New Tab Page
 * Versión 1.2.0 (Producción para Chrome Web Store y Microsoft Edge)
 * 
 * Funcionalidades Integradas:
 * 1. Clima Interactivo en Vivo Compacto mediante Open-Meteo API
 * 2. Widget de Calidad del Aire & Seguridad Ambiental en Vivo (Open-Meteo Air Quality)
 * 3. Widget de Divisas y Mercados en Vivo (EUR/USD y EUR/GBP en tiempo real)
 * 4. Widget de Tareas Rápidas y Objetivos del Día (Checklist interactiva)
 * 5. Marcador PayFit oficial añadido a los accesos directos corporativos
 * 6. Selector de Tema Claro / Oscuro con persistencia en localStorage
 * 7. Selector de Fondo de Pantalla (Vídeo, Foto Sede, Azul Puro o Subida Propia)
 * 8. Visualizador de Versión y Verificador de Actualizaciones (chrome.runtime API)
 * 9. Gestión dinámica completa de marcadores (Añadir, Renombrar, Quitar, Anclar)
 * 10. Buscador central conectado a Microsoft Copilot
 * 11. Sincronización nativa con la barra de favoritos (chrome.bookmarks API)
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeMode();
  initWallpaperManager();
  initShortcutsManager();
  initWeatherSystem();
  initAirQualitySystem();
  initCurrencySystem();
  initQuickTasks();
  initHydraulicCalculator();
  initTechnicalConverter();
  initBulbClassifier();
  initFrictionLossCalculator();
  initPipeVelocityCalculator();
  initSprinklerDesign();
  initPumpCalculator();
  initDetectionCalculator();
  initGasAgentCalculator();
  initSignageCalculator();
  initFireClassGuide();
  initCopyChips();
  initWidgetCollapseAndReports();
  initCoverageCalculator();
  initNewsTickerSystem();
  initLocationDetection();
  initWidgetHideAndManageButtons();
  initWidgetClickthroughs();
  initWidgetsDragAndDrop();
  initDockMasonry();
  initQuoteOfDay();
  initWideBarsDragAndDrop();
  initNewsDragAndDrop();
  initVersionAndUpdates();
  initDrawerNavigation();
  initSearchAndCopilot();
  initSearchSuggestions();
  initConfigBackup();
  initPageConfiguration();
});

// ==========================================================================
// 1. MARCADORES CORPORATIVOS PREDETERMINADOS (CON PAYFIT)
// ==========================================================================

// URL absoluta de una herramienta Cottés abierta desde la extensión (ver tool.html)
function cottesToolUrl(toolId) {
  const page = `newtab/tool.html?id=${encodeURIComponent(toolId)}`;
  return typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL ? chrome.runtime.getURL(page) : `tool.html?id=${toolId}`;
}

const DEFAULT_BOOKMARKS = [
  {
    id: 'cottes-soportes',
    title: 'Cálculo sop...',
    fullName: 'Cottés · Cálculo de soportes',
    url: cottesToolUrl('soportes'),
    iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#09E36F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v18"/><path d="M4 7h11"/><path d="M11 7v4"/><path d="M8 11h6"/><circle cx="11" cy="15" r="3.2"/><path d="M15 15h6"/></svg>`
  },
  {
    id: 'autodesk-forma',
    title: 'Autodesk Fo...',
    fullName: 'Autodesk Forma & Projects',
    url: 'https://acc.autodesk.eu/projects',
    iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1CFF86" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`
  },
  {
    id: 'cottes-admin',
    title: 'Iniciar sesión...',
    fullName: 'Cottes Cloud Admin',
    url: 'https://admin.cloudcottes.com/login',
    iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#001B3E" stroke="#09E36F" stroke-width="1.5"/><text x="12" y="17" fill="#09E36F" font-size="14" font-weight="900" font-family="sans-serif" text-anchor="middle">C</text></svg>`
  },
  {
    id: 'payfit',
    title: 'PayFit',
    fullName: 'PayFit · Nóminas y RRHH',
    url: 'https://login.payfit.com/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#0052FF"/><path d="M7 6h6a4 4 0 0 1 0 8H9v4H7V6zm2 2v4h4a2 2 0 1 0 0-4H9z" fill="#FFF"/></svg>`
  },
  {
    id: 'youtube',
    title: 'YouTube',
    fullName: 'YouTube',
    url: 'https://www.youtube.com/',
    iconSvg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#FF0000"/><path d="M10 15.5V8.5L16 12L10 15.5Z" fill="#FFFFFF"/></svg>`
  },
  {
    id: 'microsoft-365',
    title: 'Microsoft 365',
    fullName: 'Microsoft 365 Portal',
    url: 'https://www.microsoft365.com/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022"/><rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900"/></svg>`
  },
  {
    id: 'personal-2026',
    title: 'Personal 2026',
    fullName: 'PERSONAL COTTES 2026.xlsx',
    url: 'https://cottesgroup.sharepoint.com/:x:/r/sites/GlobalCotts/_layouts/15/doc2.aspx?action=edit&sourcedoc=%7B40c743a7-bc02-4fba-aad7-eeccbd1fca0b%7D&wdExp=TEAMS-TREATMENT&web=1',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" fill="#107C41"/><path d="M8.5 7.5L12 12L8.5 16.5H10.5L13 13.2L15.5 16.5H17.5L14 12L17.5 7.5H15.5L13 10.8L10.5 7.5H8.5Z" fill="#FFF"/></svg>`
  },
  {
    id: 'attlon-github',
    title: 'Attlon GitHub',
    fullName: 'Attlon · GitHub',
    url: 'https://github.com/attlon',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#F9F6E6"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>`
  },
  {
    id: 'attlon-linkedin',
    title: 'LinkedIn',
    fullName: 'Attlon · LinkedIn',
    url: 'https://www.linkedin.com/company/attlon/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#0A66C2"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path></svg>`
  },
  {
    id: 'cottes-group',
    title: 'Cottés Group',
    fullName: 'Cottés Group Oficial',
    url: 'https://www.cottesgroup.com/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F9F6E6" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
  },
  {
    id: 'electro-alavesa',
    title: 'Electro Alavesa',
    fullName: 'Electro Alavesa',
    url: 'https://www.electroalavesa.es/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFC107" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
  },
  {
    id: 'svc-seguridad',
    title: 'SVC Seguridad',
    fullName: 'SVC Seguridad',
    url: 'https://www.svcseguridad.com/',
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00B0FF" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`
  }
];

// ==========================================================================
// BIBLIOTECA VECTORIAL DE LOGOTIPOS Y RESOLUTOR AUTOMÁTICO DE ICONOS
// Soporta YouTube, Google, PayFit, redes y extracción global vía Google S2 (128px)
// ==========================================================================

const BRAND_ICONS = {
  'youtube.com': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#FF0000"/><path d="M10 15.5V8.5L16 12L10 15.5Z" fill="#FFFFFF"/></svg>`,
  'youtu.be': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#FF0000"/><path d="M10 15.5V8.5L16 12L10 15.5Z" fill="#FFFFFF"/></svg>`,
  'google.com': `<svg width="26" height="26" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.28-2.09 3.66-5.17 3.66-9.12z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.13C3.26 21.43 7.34 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.24C.45 8.15 0 9.97 0 12s.45 3.85 1.24 5.42l4.04-3.13z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.57 1.24 6.58l4.04 3.13c.95-2.83 3.6-4.96 6.72-4.96z"/></svg>`,
  'github.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#F9F6E6"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>`,
  'linkedin.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#0A66C2"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path></svg>`,
  'payfit.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#0052FF"/><path d="M7 6h6a4 4 0 0 1 0 8H9v4H7V6zm2 2v4h4a2 2 0 1 0 0-4H9z" fill="#FFF"/></svg>`,
  'microsoft.com': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022"/><rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900"/></svg>`,
  'office.com': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022"/><rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900"/></svg>`,
  'microsoft365.com': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022"/><rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00"/><rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF"/><rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900"/></svg>`,
  'openai.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#10A37F"><path d="M22.28 9.87a5.98 5.98 0 0 0-.52-4.93 6.05 6.05 0 0 0-6.19-2.88A6 6 0 0 0 4.9 3.8a6.05 6.05 0 0 0-3.64 4.54 5.98 5.98 0 0 0 .94 5.93 6 6 0 0 0 .52 4.93 6.05 6.05 0 0 0 6.19 2.88 6 6 0 0 0 10.67-1.74 6.05 6.05 0 0 0 3.64-4.54 5.98 5.98 0 0 0-.94-5.93z"/></svg>`,
  'chatgpt.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#10A37F"><path d="M22.28 9.87a5.98 5.98 0 0 0-.52-4.93 6.05 6.05 0 0 0-6.19-2.88A6 6 0 0 0 4.9 3.8a6.05 6.05 0 0 0-3.64 4.54 5.98 5.98 0 0 0 .94 5.93 6 6 0 0 0 .52 4.93 6.05 6.05 0 0 0 6.19 2.88 6 6 0 0 0 10.67-1.74 6.05 6.05 0 0 0 3.64-4.54 5.98 5.98 0 0 0-.94-5.93z"/></svg>`,
  'whatsapp.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#25D366"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2z"/></svg>`,
  'twitter.com': `<svg width="24" height="24" viewBox="0 0 24 24" fill="#F9F6E6"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  'x.com': `<svg width="24" height="24" viewBox="0 0 24 24" fill="#F9F6E6"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  'spotify.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#1DB954"><circle cx="12" cy="12" r="10"/><path d="M17.5 15.2c-.2.3-.5.4-.8.2-2.3-1.4-5.2-1.7-8.6-.9-.3.1-.7-.1-.8-.4-.1-.3.1-.7.4-.8 3.7-.8 6.9-.5 9.5 1.1.4.2.5.6.3.8zm1.2-2.7c-.3.4-.8.5-1.2.3-2.7-1.6-6.7-2.1-9.9-1.1-.4.1-.9-.1-1-.6-.1-.4.1-.9.6-1 3.6-1.1 8-.5 11.2 1.4.4.1.5.7.3 1zm.1-2.8c-3.2-1.9-8.5-2.1-11.6-1.1-.5.2-1-.1-1.2-.6-.2-.5.1-1 .6-1.2 3.5-1.1 9.4-.9 13.1 1.3.4.3.6.9.3 1.3-.2.5-.8.6-1.2.3z" fill="#000"/></svg>`,
  'netflix.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#E50914"><path d="M4 2v20l5.5-3.5V6.5L14.5 22H20V2l-5.5 3.5v12L9 2H4z"/></svg>`,
  'amazon.es': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#FF9900"><path d="M15.93 17.09c-2.84 2.1-6.95 3.21-10.51 3.21-4.99 0-9.49-1.89-12.92-5.06-.27-.25-.03-.59.29-.4 3.71 2.16 8.24 3.46 12.92 3.46 3.16 0 6.64-.7 9.81-2.16.48-.22.88.35.41.95zm1.5-1.55c-.36-.46-2.38-.22-3.28-.11-.27.03-.31-.19-.07-.36 1.56-1.1 4.12-.78 4.43-.39.31.39-.08 2.98-1.56 4.19-.23.19-.45.09-.34-.16.36-.84 1.18-2.71.82-3.17z"/></svg>`,
  'amazon.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="#FF9900"><path d="M15.93 17.09c-2.84 2.1-6.95 3.21-10.51 3.21-4.99 0-9.49-1.89-12.92-5.06-.27-.25-.03-.59.29-.4 3.71 2.16 8.24 3.46 12.92 3.46 3.16 0 6.64-.7 9.81-2.16.48-.22.88.35.41.95zm1.5-1.55c-.36-.46-2.38-.22-3.28-.11-.27.03-.31-.19-.07-.36 1.56-1.1 4.12-.78 4.43-.39.31.39-.08 2.98-1.56 4.19-.23.19-.45.09-.34-.16.36-.84 1.18-2.71.82-3.17z"/></svg>`,
  'tecnifuego.org': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 6 6 9 6 13a6 6 0 0 0 12 0c0-4-2-7-6-11z" fill="#EF4444"/><path d="M12 9c-2 2-3 3.5-3 5.5a3 3 0 0 0 6 0c0-2-1-3.5-3-5.5z" fill="#F59E0B"/></svg>`,
  'cepreven.com': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5v6.5c0 5.5 3.4 10.7 8 12.5 4.6-1.8 8-7 8-12.5V5l-8-3z" fill="#0078D4"/><path d="M10 12l2 2 4-4" stroke="#FFF" stroke-width="2" stroke-linecap="round"/></svg>`,
  'insst.es': `<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 2L3 7v9c0 5 4 8 9 9 5-1 9-4 9-9V7l-9-5z" stroke="#09E36F" stroke-width="2"/><path d="M9 12l2 2 4-4" stroke="#09E36F" stroke-width="2"/></svg>`
};

function extractDomain(url) {
  if (!url) return '';
  try {
    const fixed = url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url;
    const parsed = new URL(fixed);
    return parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

function formatDomainAsTitle(domain) {
  if (!domain) return 'Acceso';
  const parts = domain.split('.');
  const name = parts[0] === 'www' ? parts[1] : parts[0];
  if (!name) return 'Acceso';
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function getShortcutIconHtml(bm) {
  if (bm.iconSvg) {
    return bm.iconSvg;
  }

  const domain = extractDomain(bm.url);

  // 1. Coincidencia exacta o por sufijo en el catálogo de vectores corporativos
  if (domain && BRAND_ICONS[domain]) {
    return BRAND_ICONS[domain];
  }
  for (const [key, svg] of Object.entries(BRAND_ICONS)) {
    if (domain && (domain.endsWith('.' + key) || domain === key)) {
      return svg;
    }
  }

  // 2. Extracción dinámica de alta definición mediante Google S2 Favicon API (128x128)
  if (domain) {
    const s2Url = `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${encodeURIComponent(domain)}&size=128`;
    const ddgUrl = `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;
    const initial = (bm.title || domain.charAt(0) || 'A').charAt(0).toUpperCase();

    return `<img class="shortcut-favicon-img" src="${s2Url}" alt="${bm.title || ''}" loading="lazy" onerror="if(this.src!=='${ddgUrl}'){this.src='${ddgUrl}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" /><div class="shortcut-fallback-monogram" style="display:none;"><span>${initial}</span></div>`;
  }

  const initial = (bm.title || 'A').charAt(0).toUpperCase();
  return `<div class="shortcut-fallback-monogram"><span>${initial}</span></div>`;
}

// ==========================================================================
// 2. MODO OSCURO / MODO CLARO (THEME SWITCHER)
// ==========================================================================

function initThemeMode() {
  const savedMode = localStorage.getItem('attlon_theme_mode') || 'dark';
  applyThemeMode(savedMode);

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const darkBtn = document.getElementById('themeDarkBtn');
  const lightBtn = document.getElementById('themeLightBtn');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = document.body.classList.contains('theme-dark');
      applyThemeMode(isDark ? 'light' : 'dark');
      showToast(isDark ? 'Activado Modo Claro' : 'Activado Modo Oscuro');
    });
  }

  if (darkBtn) {
    darkBtn.addEventListener('click', () => {
      applyThemeMode('dark');
      showToast('Activado Modo Oscuro');
    });
  }

  if (lightBtn) {
    lightBtn.addEventListener('click', () => {
      applyThemeMode('light');
      showToast('Activado Modo Claro');
    });
  }
}

function applyThemeMode(mode) {
  const moonIcon = document.getElementById('themeMoonIcon');
  const sunIcon = document.getElementById('themeSunIcon');
  const darkBtn = document.getElementById('themeDarkBtn');
  const lightBtn = document.getElementById('themeLightBtn');

  if (mode === 'light') {
    document.body.classList.remove('theme-dark');
    document.body.classList.add('theme-light');
    if (moonIcon) moonIcon.style.display = 'none';
    if (sunIcon) sunIcon.style.display = 'block';
    if (darkBtn) darkBtn.classList.remove('active');
    if (lightBtn) lightBtn.classList.add('active');
  } else {
    document.body.classList.remove('theme-light');
    document.body.classList.add('theme-dark');
    if (moonIcon) moonIcon.style.display = 'block';
    if (sunIcon) sunIcon.style.display = 'none';
    if (darkBtn) darkBtn.classList.add('active');
    if (lightBtn) lightBtn.classList.remove('active');
  }

  localStorage.setItem('attlon_theme_mode', mode);
}

// ==========================================================================
// 3. SELECTOR DE FONDO DE PANTALLA (WALLPAPER MANAGER)
// ==========================================================================

function initWallpaperManager() {
  let savedBgType = localStorage.getItem('attlon_custom_bg_type') || 'photo';
  if (savedBgType === 'blueprint') savedBgType = 'photo';
  applyWallpaper(savedBgType);

  const cards = document.querySelectorAll('.bg-choice-card');
  const fileInput = document.getElementById('bgFileInput');

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const bgType = card.dataset.bgType;
      if (bgType === 'custom') {
        if (fileInput) fileInput.click();
      } else {
        applyWallpaper(bgType);
        showToast('Fondo de pantalla actualizado');
      }
    });
  });

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        try {
          localStorage.setItem('attlon_custom_bg_data', dataUrl);
          applyWallpaper('custom');
          showToast('✓ Imagen personalizada aplicada correctamente');
        } catch (err) {
          showToast('La imagen es demasiado grande para almacenamiento local.');
        }
      };
      reader.readAsDataURL(file);
    });
  }
}

function applyWallpaper(bgType) {
  if (bgType === 'blueprint') bgType = 'photo';
  const bgVideo = document.getElementById('bgVideo');
  const customBg = document.getElementById('customBgLayer');
  const cards = document.querySelectorAll('.bg-choice-card');

  cards.forEach((c) => {
    if (c.dataset.bgType === bgType) {
      c.classList.add('active');
    } else {
      c.classList.remove('active');
    }
  });

  if (!customBg) return;

  if (bgType === 'video') {
    if (bgVideo) {
      bgVideo.style.display = 'block';
      bgVideo.play().catch(() => {});
    }
    customBg.classList.remove('active');
    customBg.style.backgroundImage = 'none';
  } else if (bgType === 'photo') {
    if (bgVideo) {
      bgVideo.pause();
      bgVideo.style.display = 'none';
    }
    customBg.style.backgroundImage = "url('../assets/backgrounds/theme_ntp_background.jpg')";
    customBg.classList.add('active');
  } else if (bgType === 'gradient') {
    if (bgVideo) {
      bgVideo.pause();
      bgVideo.style.display = 'none';
    }
    const isLight = document.body.classList.contains('theme-light');
    customBg.style.backgroundImage = isLight
      ? 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%)'
      : 'linear-gradient(135deg, #001B3E 0%, #000D1D 100%)';
    customBg.classList.add('active');
  } else if (bgType === 'custom') {
    const savedData = localStorage.getItem('attlon_custom_bg_data');
    if (savedData) {
      if (bgVideo) {
        bgVideo.pause();
        bgVideo.style.display = 'none';
      }
      customBg.style.backgroundImage = `url('${savedData}')`;
      customBg.classList.add('active');
    } else {
      applyWallpaper('photo');
      return;
    }
  }

  localStorage.setItem('attlon_custom_bg_type', bgType);
}

// ==========================================================================
// 4. CLIMA INTERACTIVO EN VIVO COMPACTO (OPEN-METEO API & MSN)
// ==========================================================================

const DEFAULT_WEATHER = {
  city: 'Paterna',
  temp: 24,
  unit: 'C',
  condition: 'Parcialmente nublado',
  humidity: 58,
  windSpeed: 14,
  msnUrl: 'https://www.msn.com/es-es/eltiempo/prevision/in-Paterna,Comunidad-Valenciana-Comunitat-Valenciana',
  lat: 39.50,
  lon: -0.44
};

let currentWeatherConfig = { ...DEFAULT_WEATHER };

function initWeatherSystem() {
  const saved = localStorage.getItem('attlon_weather_config');
  if (saved) {
    try {
      currentWeatherConfig = { ...DEFAULT_WEATHER, ...JSON.parse(saved) };
    } catch {
      currentWeatherConfig = { ...DEFAULT_WEATHER };
    }
  }

  updateWeatherUI();
  initWeatherModal();

  // Consultar en vivo al inicio
  fetchLiveWeather(currentWeatherConfig.city, currentWeatherConfig.unit, false);

  const refreshBtn = document.getElementById('weatherRefreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fetchLiveWeather(currentWeatherConfig.city, currentWeatherConfig.unit, true);
    });
  }
}

function getWeatherInterpretation(code) {
  if (code === 0) return { text: 'Despejado', icon: '☀️' };
  if (code === 1) return { text: 'Mayormente despejado', icon: '🌤️' };
  if (code === 2) return { text: 'Parcialmente nublado', icon: '⛅' };
  if (code === 3) return { text: 'Nublado', icon: '☁️' };
  if (code === 45 || code === 48) return { text: 'Niebla / Neblina', icon: '🌫️' };
  if (code >= 51 && code <= 55) return { text: 'Llovizna', icon: '🌦️' };
  if (code >= 61 && code <= 65) return { text: 'Lluvia', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { text: 'Nieve', icon: '🌨️' };
  if (code >= 80 && code <= 82) return { text: 'Chubascos', icon: '🌧️' };
  if (code >= 95 && code <= 99) return { text: 'Tormenta eléctrica', icon: '⛈️' };
  return { text: 'Condición variable', icon: '⛅' };
}

async function fetchLiveWeather(cityName, unit = 'C', userInitiated = false) {
  const statusEl = document.getElementById('weatherFetchStatus');
  if (statusEl) statusEl.style.display = 'flex';

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=es&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error('Error de conexión con geocodificación');

    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`No se encontró la localidad "${cityName}".`);
    }

    const place = geoData.results[0];
    const lat = place.latitude;
    const lon = place.longitude;
    const resolvedName = place.name;

    const tempUnitParam = unit === 'F' ? 'fahrenheit' : 'celsius';
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=${tempUnitParam}`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) throw new Error('Error al consultar datos del tiempo');

    const weatherData = await weatherRes.json();
    const currentTemp = Math.round(weatherData.current.temperature_2m);
    const code = weatherData.current.weather_code;
    const humidity = weatherData.current.relative_humidity_2m;
    const wind = Math.round(weatherData.current.wind_speed_10m);
    const conditionInfo = getWeatherInterpretation(code);

    const msnUrl = `https://www.msn.com/es-es/eltiempo/prevision/in-${encodeURIComponent(resolvedName)}?weadegreetype=${unit}`;

    currentWeatherConfig = {
      city: resolvedName,
      temp: currentTemp,
      unit: unit,
      condition: conditionInfo.text,
      iconEmoji: conditionInfo.icon,
      humidity: humidity,
      windSpeed: wind,
      msnUrl: msnUrl,
      lat: lat,
      lon: lon,
      lastUpdated: Date.now()
    };

    localStorage.setItem('attlon_weather_config', JSON.stringify(currentWeatherConfig));
    updateWeatherUI();

    // Actualizar también la calidad del aire para las mismas coordenadas
    fetchLiveAirQuality(lat, lon);

    if (userInitiated) {
      showToast(`✓ Clima en vivo para ${resolvedName}: ${currentTemp}°${unit} (${conditionInfo.text})`);
    }

    return { success: true, data: currentWeatherConfig };
  } catch (err) {
    console.warn('Error consultando clima interactivo:', err.message);
    if (userInitiated) {
      showToast(`Aviso de clima: ${err.message}`);
    }
    return { success: false, error: err.message };
  } finally {
    if (statusEl) statusEl.style.display = 'none';
  }
}

function updateWeatherUI() {
  const topCity = document.getElementById('topWeatherCity');
  const topTemp = document.getElementById('topWeatherTemp');
  if (topCity) topCity.textContent = currentWeatherConfig.city;
  if (topTemp) topTemp.textContent = `${currentWeatherConfig.temp}°${currentWeatherConfig.unit}`;

  const cardCity = document.getElementById('widgetCityDisplay');
  const cardTemp = document.getElementById('widgetTempDisplay');
  const cardCond = document.getElementById('widgetWeatherCondition');
  const cardIcon = document.getElementById('widgetWeatherIcon');
  const msnLink = document.getElementById('msnWeatherLink');
  const humidityEl = document.getElementById('weatherHumidity');
  const windEl = document.getElementById('weatherWind');

  if (cardCity) cardCity.textContent = currentWeatherConfig.city;
  if (cardTemp) cardTemp.textContent = `${currentWeatherConfig.temp}°${currentWeatherConfig.unit}`;
  if (cardIcon) cardIcon.textContent = currentWeatherConfig.iconEmoji || '⛅';
  if (cardCond) cardCond.textContent = currentWeatherConfig.condition;
  if (humidityEl) humidityEl.textContent = `Hum: ${currentWeatherConfig.humidity || '--'}%`;
  if (windEl) windEl.textContent = `${currentWeatherConfig.windSpeed || '--'} km/h`;
  if (msnLink) msnLink.href = currentWeatherConfig.msnUrl;
}

function openWeatherModal() {
  const overlay = document.getElementById('weatherModalOverlay');
  const cityInput = document.getElementById('weatherCityInput');
  const unitC = document.getElementById('unitC');
  const unitF = document.getElementById('unitF');

  if (!overlay || !cityInput) return;

  cityInput.value = currentWeatherConfig.city;
  if (currentWeatherConfig.unit === 'F') {
    if (unitF) unitF.checked = true;
  } else {
    if (unitC) unitC.checked = true;
  }

  overlay.classList.add('active');
  cityInput.focus();
}

function closeWeatherModal() {
  const overlay = document.getElementById('weatherModalOverlay');
  if (overlay) overlay.classList.remove('active');
}

function initWeatherModal() {
  const cityDropdownBtn = document.getElementById('weatherCityDropdownBtn');
  const closeBtn = document.getElementById('closeWeatherModalBtn');
  const cancelBtn = document.getElementById('cancelWeatherModalBtn');
  const form = document.getElementById('weatherModalForm');
  const overlay = document.getElementById('weatherModalOverlay');

  if (cityDropdownBtn) {
    cityDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openWeatherModal();
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeWeatherModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeWeatherModal);

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeWeatherModal();
    });
  }

  const detectLocationBtn = document.getElementById('weatherDetectLocationBtn');
  if (detectLocationBtn) {
    detectLocationBtn.addEventListener('click', (e) => {
      e.preventDefault();
      detectUserLocation(true);
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const city = document.getElementById('weatherCityInput').value.trim();
      const unit = document.querySelector('input[name="tempUnit"]:checked')?.value || 'C';

      if (!city) return;

      closeWeatherModal();
      fetchLiveWeather(city, unit, true);
    });
  }
}

// ==========================================================================
// 5. CALIDAD DEL AIRE & SEGURIDAD AMBIENTAL (OPEN-METEO AIR QUALITY API)
// ==========================================================================

function initAirQualitySystem() {
  const lat = currentWeatherConfig.lat || 39.50;
  const lon = currentWeatherConfig.lon || -0.44;
  fetchLiveAirQuality(lat, lon);
}

async function fetchLiveAirQuality(lat, lon) {
  try {
    const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm2_5,uv_index`);
    if (!res.ok) return;
    const data = await res.json();
    const aqi = Math.round(data.current.european_aqi);
    const pm = data.current.pm2_5 ? data.current.pm2_5.toFixed(1) : '8.1';
    const uv = data.current.uv_index ? data.current.uv_index.toFixed(1) : '0.6';

    const aqiEl = document.getElementById('airQualityIndex');
    const badgeEl = document.getElementById('airQualityBadge');
    const pmEl = document.getElementById('airQualityPm');
    const uvEl = document.getElementById('airQualityUv');
    const summaryEl = document.getElementById('airQualitySummary');

    if (aqiEl) aqiEl.textContent = `AQI ${aqi}`;
    if (pmEl) pmEl.textContent = `PM2.5: ${pm} μg/m³`;
    if (uvEl) uvEl.textContent = `UV: ${uv}`;

    let statusText = 'Bueno';
    let statusSummary = 'Condición ambiental óptima';
    let badgeColor = '#09E36F';

    if (aqi > 40) {
      statusText = 'Deficiente';
      statusSummary = 'Nivel elevado de partículas';
      badgeColor = '#EF5350';
    } else if (aqi > 20) {
      statusText = 'Aceptable';
      statusSummary = 'Calidad del aire moderada';
      badgeColor = '#FFC107';
    }

    if (badgeEl) {
      badgeEl.textContent = statusText;
      badgeEl.style.color = badgeColor;
      badgeEl.style.borderColor = badgeColor;
    }
    if (summaryEl) summaryEl.textContent = statusSummary;
  } catch (err) {
    console.warn('Air quality fetch error:', err);
  }
}

// ==========================================================================
// 6. DIVISAS Y MERCADOS EN VIVO (OPEN EXCHANGE RATE API)
// ==========================================================================

function initCurrencySystem() {
  fetchLiveCurrencyRates();
}

async function fetchLiveCurrencyRates() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/EUR');
    if (!res.ok) return;
    const data = await res.json();
    const usd = data.rates.USD ? data.rates.USD.toFixed(3) : '1.134';
    const gbp = data.rates.GBP ? data.rates.GBP.toFixed(3) : '0.855';

    const usdEl = document.getElementById('rateEurUsd');
    const gbpEl = document.getElementById('rateEurGbp');

    if (usdEl) usdEl.textContent = `${usd} $`;
    if (gbpEl) gbpEl.textContent = `${gbp} £`;
  } catch (err) {
    console.warn('Currency rates fetch error:', err);
  }
}

// ==========================================================================
// 7. TAREAS RÁPIDAS & OBJETIVOS DEL DÍA (TO-DO LIST)
// ==========================================================================

function initQuickTasks() {
  let tasks = [];
  const saved = localStorage.getItem('attlon_quick_tasks');
  if (saved) {
    try { tasks = JSON.parse(saved); } catch { tasks = []; }
  } else {
    tasks = [
      { id: '1', text: 'Revisar proyectos en Forma', done: true },
      { id: '2', text: 'Validar nóminas en PayFit', done: false },
      { id: '3', text: 'Comprobar sistemas de seguridad', done: false }
    ];
  }

  function renderTasks() {
    const listEl = document.getElementById('tasksMiniList');
    const badgeEl = document.getElementById('tasksCountBadge');
    if (!listEl) return;

    listEl.innerHTML = '';
    const completedCount = tasks.filter(t => t.done).length;
    if (badgeEl) badgeEl.textContent = `${completedCount}/${tasks.length}`;

    tasks.forEach((task, idx) => {
      const item = document.createElement('div');
      item.className = `mini-task-item ${task.done ? 'completed' : ''}`;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = task.done;
      cb.className = 'mini-task-checkbox';
      cb.addEventListener('change', () => {
        tasks[idx].done = cb.checked;
        saveTasks();
        renderTasks();
      });

      const span = document.createElement('span');
      span.textContent = task.text;

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-task-del';
      delBtn.textContent = '✕';
      delBtn.title = 'Eliminar tarea';
      delBtn.addEventListener('click', () => {
        tasks.splice(idx, 1);
        saveTasks();
        renderTasks();
      });

      item.appendChild(cb);
      item.appendChild(span);
      item.appendChild(delBtn);
      listEl.appendChild(item);
    });
  }

  function saveTasks() {
    localStorage.setItem('attlon_quick_tasks', JSON.stringify(tasks));
  }

  const form = document.getElementById('addTaskForm');
  const input = document.getElementById('newTaskInput');

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      tasks.push({ id: Date.now().toString(), text: val, done: false });
      input.value = '';
      saveTasks();
      renderTasks();
    });
  }

  renderTasks();
}

// ==========================================================================
// 8. WIDGETS TÉCNICOS PCI: CONSTANTES Y UTILIDADES COMPARTIDAS
// ==========================================================================

const PSI_PER_BAR = 14.5038;
const MCA_PER_BAR = 10.1972;
const GPM_PER_LPM = 0.264172;
// K métrico (l/min/√bar) = 14,415 × K US (gpm/√psi)
const K_METRIC_PER_US = 14.415;
// K nominales de rociador (métrico) con su equivalente US
const SPRINKLER_K_NOMINAL = [
  { k: 57, us: '4.0' }, { k: 80, us: '5.6' }, { k: 115, us: '8.0' }, { k: 161, us: '11.2' },
  { k: 202, us: '14.0' }, { k: 242, us: '16.8' }, { k: 282, us: '19.6' }, { k: 363, us: '25.2' }
];

// Bulbos de vidrio según EN 12259-1 (color → temperaturas nominales en °C)
const BULB_GROUPS = [
  { name: 'Naranja', color: '#F97316', temps: [57] },
  { name: 'Rojo', color: '#EF4444', temps: [68] },
  { name: 'Amarillo', color: '#FACC15', temps: [79] },
  { name: 'Verde', color: '#22C55E', temps: [93, 100] },
  { name: 'Azul', color: '#3B82F6', temps: [121, 141] },
  { name: 'Malva', color: '#A855F7', temps: [163, 182] },
  { name: 'Negro', color: '#1F2937', temps: [204, 227, 260, 286, 343] }
];
// Margen mínimo entre temperatura nominal y ambiente máxima (EN 12845)
const BULB_AMBIENT_MARGIN = 30;

function bulbGroupFor(tempC) {
  return BULB_GROUPS.find(g => g.temps.includes(tempC)) || null;
}

// Clase de temperatura NFPA 13 y color de fusible equivalente (EN 12259-1 / NFPA 13)
function sprinklerTempClass(tempC) {
  if (tempC <= 77) return { nfpa: 'Ordinaria', link: 'sin color' };
  if (tempC <= 107) return { nfpa: 'Intermedia', link: 'blanco' };
  if (tempC <= 149) return { nfpa: 'Alta', link: 'azul' };
  if (tempC <= 191) return { nfpa: 'Extra alta', link: 'rojo' };
  if (tempC <= 246) return { nfpa: 'Muy extra alta', link: 'verde' };
  if (tempC <= 302) return { nfpa: 'Ultra alta', link: 'naranja' };
  return { nfpa: 'Ultra alta', link: 'negro' };
}

// Formato español con decimales adaptados a la magnitud del valor
function formatNum(value, decimals) {
  if (!isFinite(value)) return '—';
  if (decimals == null) {
    const abs = Math.abs(value);
    decimals = abs >= 1000 ? 0 : abs >= 100 ? 1 : abs >= 1 ? 2 : abs >= 0.01 ? 3 : 5;
  }
  return value.toLocaleString('es-ES', { maximumFractionDigits: decimals });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ==========================================================================
// 8.A WIDGET TÉCNICO: CALCULADORA HIDRÁULICA PCI (Q = K · √P  ·  P = (Q/K)²)
// ==========================================================================

function initHydraulicCalculator() {
  const card = document.getElementById('widgetCardHydraulic');
  const presetSelect = document.getElementById('pciPresetSelect');
  const customField = document.getElementById('pciCustomKField');
  const customInput = document.getElementById('pciCustomKInput');
  const customUnit = document.getElementById('pciCustomKUnit');
  const valueInput = document.getElementById('pciInputValue');
  const unitSelect = document.getElementById('pciInputUnit');
  const inputLabel = document.getElementById('pciInputLabel');
  const countInput = document.getElementById('pciCountInput');
  const formulaBadge = document.getElementById('pciFormulaBadge');
  const resultMain = document.getElementById('pciResultMain');
  const resultUnit = document.getElementById('pciResultUnit');
  const resultSub = document.getElementById('pciResultSub');
  const resultDetail = document.getElementById('pciResultDetail');
  const compTag = document.getElementById('pciComplianceTag');
  const autonomySelect = document.getElementById('pciAutonomySelect');
  const reserveResult = document.getElementById('pciReserveResult');

  if (!card || !presetSelect || !valueInput || !unitSelect || !resultMain) return;

  // En modo "flow" se introduce la presión; en modo "press", el caudal total
  const INPUT_UNITS = {
    flow: { label: 'P por ud.:', step: '0.1', value: 3.5, units: { bar: ['bar', 1], psi: ['psi', PSI_PER_BAR] } },
    press: { label: 'Q total:', step: '10', value: 150, units: { lpm: ['l/min', 1], gpm: ['gpm', GPM_PER_LPM] } }
  };
  const CUSTOM_K_FACTOR = { metric: 1, us: 1 / K_METRIC_PER_US };

  let mode = 'flow';
  let currentUnit = 'bar';
  let currentCustomUnit = customUnit ? customUnit.value : 'metric';
  let lastPresetK = parseFloat(presetSelect.value) || 80;

  function setMode(next) {
    mode = next;
    const cfg = INPUT_UNITS[mode];
    card.querySelectorAll('[data-hyd-mode]').forEach((btn) => {
      const on = btn.dataset.hydMode === mode;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    unitSelect.innerHTML = Object.entries(cfg.units).map(([v, [label]]) => `<option value="${v}">${label}</option>`).join('');
    currentUnit = unitSelect.value;
    inputLabel.textContent = cfg.label;
    valueInput.step = cfg.step;
    valueInput.value = cfg.value;
    if (formulaBadge) formulaBadge.textContent = mode === 'flow' ? 'Q=K·√P' : 'P=(Q/K)²';
    calculate();
  }

  function getMetricK() {
    if (presetSelect.value !== 'custom') return parseFloat(presetSelect.value);
    const k = parseFloat(customInput.value);
    return customUnit.value === 'us' ? k * K_METRIC_PER_US : k;
  }

  function showInvalid(message) {
    resultMain.textContent = '—';
    resultSub.textContent = '';
    resultDetail.textContent = '';
    compTag.textContent = message;
    compTag.classList.add('warn');
    if (reserveResult) reserveResult.textContent = '—';
  }

  function calculate() {
    customField.hidden = presetSelect.value !== 'custom';

    const kMetric = getMetricK();
    const raw = parseFloat(valueInput.value);
    const count = Math.max(1, parseInt(countInput.value, 10) || 1);
    if (!(kMetric > 0)) return showInvalid('Introduce un factor K mayor que 0');
    if (!(raw > 0)) return showInvalid('Introduce un valor mayor que 0');

    const kUs = kMetric / K_METRIC_PER_US;
    const factor = INPUT_UNITS[mode].units[unitSelect.value][1];
    let pBar;
    let qUnitLpm;

    if (mode === 'flow') {
      pBar = raw / factor;
      qUnitLpm = kMetric * Math.sqrt(pBar);
      const qTotal = qUnitLpm * count;
      resultMain.textContent = formatNum(qTotal, 1);
      resultUnit.textContent = 'l/min';
      resultSub.textContent = `${formatNum(qTotal * 0.06, 2)} m³/h`;
      resultDetail.textContent = `${formatNum(qTotal * GPM_PER_LPM, 1)} gpm`;
    } else {
      qUnitLpm = raw / factor / count;
      pBar = Math.pow(qUnitLpm / kMetric, 2);
      resultMain.textContent = formatNum(pBar, 2);
      resultUnit.textContent = 'bar';
      resultSub.textContent = `${formatNum(pBar * PSI_PER_BAR, 1)} psi`;
      resultDetail.textContent = `${formatNum(pBar * MCA_PER_BAR, 1)} m.c.a.`;
    }

    if (count > 1) resultDetail.textContent += ` · ${formatNum(qUnitLpm, 1)} l/min/ud`;
    resultDetail.textContent += ` · K-${formatNum(kMetric, 1)} = K${formatNum(kUs, 1)} US`;

    // Presiones mínimas: BIE ≥ 2 bar en punta de lanza (RIPCI); rociador ≥ 0,35 bar (EN 12845)
    const isBie = presetSelect.selectedOptions[0] && presetSelect.selectedOptions[0].dataset.kind === 'bie';
    const minP = isBie ? 2 : 0.35;
    const minLabel = isBie ? 'mín. BIE RIPCI' : 'mín. EN 12845';
    if (pBar < minP) {
      compTag.textContent = `⚠ ${formatNum(pBar, 2)} bar < ${formatNum(minP, 2)} bar (${minLabel})`;
      compTag.classList.add('warn');
    } else if (pBar > 12) {
      compTag.textContent = `⚠ ${formatNum(pBar, 1)} bar > 12 bar · revisa PN de componentes`;
      compTag.classList.add('warn');
    } else {
      compTag.textContent = `✓ ${formatNum(pBar, 2)} bar ≥ ${formatNum(minP, 2)} bar (${minLabel})`;
      compTag.classList.remove('warn');
    }

    if (reserveResult && autonomySelect) {
      const minutes = parseInt(autonomySelect.value, 10) || 60;
      reserveResult.textContent = `${formatNum(qUnitLpm * count * minutes / 1000, 1)} m³`;
    }
  }

  card.querySelectorAll('[data-hyd-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.hydMode !== mode) setMode(btn.dataset.hydMode);
    });
  });

  presetSelect.addEventListener('change', () => {
    if (presetSelect.value === 'custom') {
      // Parte del último K elegido para facilitar el ajuste fino
      customUnit.value = 'metric';
      currentCustomUnit = 'metric';
      customInput.value = lastPresetK;
    } else {
      lastPresetK = parseFloat(presetSelect.value);
    }
    calculate();
  });

  // Al cambiar de unidad se convierte el valor introducido para no alterar el resultado
  unitSelect.addEventListener('change', () => {
    const units = INPUT_UNITS[mode].units;
    const v = parseFloat(valueInput.value);
    if (v > 0) valueInput.value = +(v / units[currentUnit][1] * units[unitSelect.value][1]).toFixed(2);
    currentUnit = unitSelect.value;
    calculate();
  });

  customUnit.addEventListener('change', () => {
    const v = parseFloat(customInput.value);
    if (v > 0) customInput.value = +(v / CUSTOM_K_FACTOR[currentCustomUnit] * CUSTOM_K_FACTOR[customUnit.value]).toFixed(2);
    currentCustomUnit = customUnit.value;
    calculate();
  });

  [customInput, valueInput, countInput].forEach(el => el.addEventListener('input', calculate));
  if (autonomySelect) autonomySelect.addEventListener('change', calculate);

  setMode('flow');
}

// ==========================================================================
// 9. WIDGET TÉCNICO: CONVERSOR TÉCNICO DE UNIDADES PCI
// ==========================================================================

// Cada unidad define su conversión a la unidad base de la magnitud
function linearUnit(label, toBaseFactor) {
  return { label, toBase: v => v * toBaseFactor, fromBase: v => v / toBaseFactor };
}

const CONVERTER_MODES = {
  press: {
    note: 'Presión · EN 12845 / NFPA 20',
    initial: [3.5, 'bar'],
    units: {
      bar: linearUnit('bar', 1),
      psi: linearUnit('psi', 1 / PSI_PER_BAR),
      mca: linearUnit('m.c.a.', 1 / MCA_PER_BAR),
      kpa: linearUnit('kPa', 0.01),
      mpa: linearUnit('MPa', 10),
      kgcm2: linearUnit('kg/cm²', 0.980665),
      mbar: linearUnit('mbar', 0.001)
    }
  },
  flow: {
    note: 'Caudal · EN 12845 / NFPA 13',
    initial: [100, 'lpm'],
    units: {
      lpm: linearUnit('l/min', 1),
      ls: linearUnit('l/s', 60),
      m3h: linearUnit('m³/h', 1000 / 60),
      m3min: linearUnit('m³/min', 1000),
      gpm: linearUnit('gpm (US)', 1 / GPM_PER_LPM)
    }
  },
  kfactor: {
    note: 'K métrico = 14,415 × K US',
    initial: [80, 'metric'],
    units: {
      metric: linearUnit('l/min/√bar', 1),
      us: linearUnit('gpm/√psi', K_METRIC_PER_US),
      lsmca: linearUnit('l/s/√mca', 60 * Math.sqrt(MCA_PER_BAR))
    },
    badge(k) {
      const near = SPRINKLER_K_NOMINAL.find(n => Math.abs(n.k - k) / n.k <= 0.05);
      return near ? `≈ K-${near.k} · K${near.us} nominal` : 'K no normalizado';
    }
  },
  density: {
    note: 'Densidad de diseño · EN 12845 / NFPA 13',
    initial: [5, 'mmmin'],
    units: {
      mmmin: linearUnit('mm/min', 1),
      gpmft2: linearUnit('gpm/ft²', 1 / 0.02454)
    },
    badge(mm) {
      if (mm <= 2.5) return 'Riesgo Ligero (RL · 2,25 mm/min)';
      if (mm <= 5.5) return 'Riesgo Ordinario (RO · 5 mm/min)';
      if (mm <= 12.5) return 'Riesgo Extra Proceso (REP)';
      return 'Riesgo Extra Almacenamiento (REA)';
    }
  },
  temp: {
    note: 'Temperatura · bulbos EN 12259-1',
    initial: [68, 'c'],
    units: {
      c: { label: '°C', toBase: v => v, fromBase: v => v },
      f: { label: '°F', toBase: v => (v - 32) / 1.8, fromBase: v => v * 1.8 + 32 },
      k: { label: 'K', toBase: v => v - 273.15, fromBase: v => v + 273.15 }
    },
    badge(c) {
      const rating = BULB_GROUPS.flatMap(g => g.temps).sort((a, b) => a - b).find(t => t >= Math.round(c));
      if (rating == null) return 'Por encima de 343 °C';
      return `Bulbo ${bulbGroupFor(rating).name.toLowerCase()} (${rating} °C)`;
    }
  },
  vol: {
    note: 'Volumen · reservas UNE 23500',
    initial: [1000, 'l'],
    units: {
      l: linearUnit('L', 1),
      m3: linearUnit('m³', 1000),
      gal: linearUnit('gal (US)', 1 / 0.264172),
      ft3: linearUnit('ft³', 28.3168)
    },
    badge(l) {
      if (l < 50) return 'Espumógeno / agente portátil';
      if (l <= 500) return 'Aljibe compacto / BIE';
      if (l <= 12000) return 'Reserva BIE 60 min (12 m³)';
      if (l <= 60000) return 'Reserva rociadores RL';
      return 'Reserva mayor UNE 23500 / NFPA';
    }
  },
  mass: {
    note: 'Masa · agente extintor RIPCI',
    initial: [6, 'kg'],
    units: {
      kg: linearUnit('kg', 1),
      lb: linearUnit('lb', 1 / 2.20462),
      oz: linearUnit('oz', 1 / 35.274),
      g: linearUnit('g', 0.001),
      t: linearUnit('t', 1000)
    },
    badge(kg) {
      if (Math.abs(kg - 2) < 0.3) return 'Ext. CO2 2 kg (34B)';
      if (Math.abs(kg - 5) < 0.4) return 'Ext. CO2 5 kg (89B)';
      if (Math.abs(kg - 6) < 0.4) return 'Ext. polvo ABC 6 kg (21A)';
      if (Math.abs(kg - 9) < 0.5) return 'Ext. polvo ABC 9 kg (34A)';
      if (Math.abs(kg - 50) < 2) return 'Carro 50 kg';
      return null;
    }
  },
  length: {
    note: 'Longitud · RIPCI / CTE DB-SI',
    initial: [15, 'm'],
    units: {
      m: linearUnit('m', 1),
      ft: linearUnit('ft', 0.3048),
      in: linearUnit('in', 0.0254),
      yd: linearUnit('yd', 0.9144),
      cm: linearUnit('cm', 0.01),
      mm: linearUnit('mm', 0.001)
    },
    badge(m) {
      if (m <= 15.01) return '✓ Recorrido máx. a extintor (15 m)';
      if (m <= 25.01) return '✓ Radio BIE 25 mm (25 m)';
      if (m <= 50.01) return '✓ Evacuación con salidas alt. (50 m)';
      return '⚠ Excede radios habituales';
    }
  },
  area: {
    note: 'Superficie · áreas de operación',
    initial: [72, 'm2'],
    units: {
      m2: linearUnit('m²', 1),
      ft2: linearUnit('ft²', 0.092903),
      ha: linearUnit('ha', 10000)
    }
  },
  power: {
    note: 'Potencia · carga de fuego',
    initial: [1000, 'kw'],
    units: {
      kw: linearUnit('kW', 1),
      mw: linearUnit('MW', 1000),
      btuh: linearUnit('BTU/h', 1 / 3412.14),
      kcalh: linearUnit('kcal/h', 1 / 859.85),
      hp: linearUnit('CV', 0.7355)
    }
  }
};

// Tubo de acero EN 10255 serie M (DIN 2440); DN200 según EN 10220. [DN, pulgadas, Ø ext, espesor] en mm
const PIPE_SIZES = [
  ['DN15', '½"', 21.3, 2.6], ['DN20', '¾"', 26.9, 2.6], ['DN25', '1"', 33.7, 3.2],
  ['DN32', '1¼"', 42.4, 3.2], ['DN40', '1½"', 48.3, 3.2], ['DN50', '2"', 60.3, 3.6],
  ['DN65', '2½"', 76.1, 3.6], ['DN80', '3"', 88.9, 4.0], ['DN100', '4"', 114.3, 4.5],
  ['DN125', '5"', 139.7, 5.0], ['DN150', '6"', 165.1, 5.0], ['DN200', '8"', 219.1, 6.3]
];

function initTechnicalConverter() {
  const card = document.getElementById('widgetCardConverter');
  const modeSelect = document.getElementById('pciConvModeSelect');
  const valInput = document.getElementById('pciConvValInput');
  const unitSelect = document.getElementById('pciConvUnitSelect');
  const results = document.getElementById('pciConvResults');
  const footerNote = document.getElementById('pciConvFooterNote');

  if (!card || !modeSelect || !valInput || !unitSelect || !results) return;

  // Último valor y unidad usados en cada magnitud
  const state = {};
  Object.entries(CONVERTER_MODES).forEach(([key, cfg]) => {
    state[key] = { value: cfg.initial[0], unit: cfg.initial[1] };
  });

  function setMode(mode) {
    const cfg = CONVERTER_MODES[mode];
    unitSelect.innerHTML = Object.entries(cfg.units).map(([v, u]) => `<option value="${v}">${u.label}</option>`).join('');
    unitSelect.value = state[mode].unit;
    valInput.value = state[mode].value;
    if (footerNote) footerNote.textContent = cfg.note;
    updateConversion();
  }

  function updateConversion() {
    const mode = modeSelect.value;
    const cfg = CONVERTER_MODES[mode];
    if (!cfg) return;

    const val = parseFloat(valInput.value);
    state[mode] = { value: valInput.value, unit: unitSelect.value };
    if (isNaN(val)) {
      results.innerHTML = '';
      return;
    }

    const base = cfg.units[unitSelect.value].toBase(val);
    let html = '';
    Object.entries(cfg.units).forEach(([key, unit]) => {
      if (key === unitSelect.value) return;
      const converted = formatNum(unit.fromBase(base));
      html += copyChip(`${converted} ${unit.label}`, converted);
    });
    const badge = cfg.badge && cfg.badge(base);
    if (badge) html += badgeChip(badge, badge.startsWith('⚠'));
    results.innerHTML = html;
  }

  modeSelect.addEventListener('change', () => setMode(modeSelect.value));
  valInput.addEventListener('input', updateConversion);
  unitSelect.addEventListener('change', updateConversion);

  setMode(modeSelect.value);
}

// ==========================================================================
// 9.B WIDGET TÉCNICO: CLASIFICACIÓN DE ROCIADORES POR COLOR DE BULBO
// ==========================================================================

function initBulbClassifier() {
  const swatches = document.getElementById('bulbSwatches');
  const tempResult = document.getElementById('bulbTempResult');
  const tempF = document.getElementById('bulbTempF');
  const info = document.getElementById('bulbInfo');
  const ambientInput = document.getElementById('bulbAmbientInput');
  const ambientTag = document.getElementById('bulbAmbientTag');

  if (!swatches || !tempResult || !info) return;

  const ALL_RATINGS = BULB_GROUPS.flatMap(g => g.temps).sort((a, b) => a - b);
  let selected = 68;

  BULB_GROUPS.forEach((group) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bulb-swatch';
    btn.setAttribute('role', 'radio');
    btn.dataset.temp = group.temps[0];
    btn.title = `${group.name} · ${group.temps.join(' / ')} °C`;
    btn.setAttribute('aria-label', btn.title);
    btn.style.setProperty('--bulb', group.color);
    btn.appendChild(document.createElement('span')).className = 'bulb-glass';
    btn.addEventListener('click', () => select(group.temps[0]));
    swatches.appendChild(btn);
  });

  info.addEventListener('click', (e) => {
    const chipEl = e.target.closest('[data-temp]');
    if (chipEl) select(parseInt(chipEl.dataset.temp, 10));
  });

  function select(temp) {
    selected = temp;
    render();
  }

  function render() {
    const group = bulbGroupFor(selected);
    const cls = sprinklerTempClass(selected);

    swatches.querySelectorAll('.bulb-swatch').forEach((btn) => {
      const on = bulbGroupFor(parseInt(btn.dataset.temp, 10)) === group;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-checked', String(on));
    });

    tempResult.textContent = selected;
    tempResult.style.color = group.color === '#1F2937' ? 'var(--text)' : group.color;
    tempF.textContent = `${Math.round(selected * 1.8 + 32)} °F`;

    // Colores con varias temperaturas nominales: chips para elegir la exacta
    const tempsHtml = group.temps.length > 1
      ? `<div class="bulb-temps">${group.temps.map(t =>
          `<button type="button" class="bulb-temp-chip${t === selected ? ' active' : ''}" data-temp="${t}">${t} °C</button>`).join('')}</div>`
      : '';

    info.innerHTML = tempsHtml +
      `<span><strong>${group.name}</strong> · Clase NFPA: <strong>${cls.nfpa}</strong></span>` +
      `<span>Fusible equivalente: <strong>${cls.link}</strong> · T. amb. máx. <strong>${selected - BULB_AMBIENT_MARGIN} °C</strong></span>`;

    renderAmbient();
  }

  function renderAmbient() {
    const ambient = parseFloat(ambientInput.value);
    if (isNaN(ambient)) {
      ambientTag.textContent = 'Indica la T. ambiente para recomendar bulbo';
      ambientTag.classList.remove('warn');
      return;
    }
    const required = ambient + BULB_AMBIENT_MARGIN;
    const recommended = ALL_RATINGS.find(t => t >= required);
    if (selected >= required) {
      ambientTag.textContent = `✓ Válido para ${formatNum(ambient, 0)} °C (necesita ≥ ${formatNum(required, 0)} °C)`;
      ambientTag.classList.remove('warn');
    } else {
      ambientTag.textContent = recommended
        ? `⚠ Insuficiente: usa ≥ ${recommended} °C (${bulbGroupFor(recommended).name.toLowerCase()})`
        : `⚠ Ningún bulbo normalizado admite ${formatNum(ambient, 0)} °C`;
      ambientTag.classList.add('warn');
    }
  }

  // Al escribir la T. ambiente se selecciona el bulbo recomendado
  ambientInput.addEventListener('input', () => {
    const ambient = parseFloat(ambientInput.value);
    if (!isNaN(ambient)) {
      const recommended = ALL_RATINGS.find(t => t >= ambient + BULB_AMBIENT_MARGIN);
      if (recommended) selected = recommended;
    }
    render();
  });

  render();
}

// ==========================================================================
// 9.C UTILIDADES COMUNES A LOS WIDGETS PCI
// ==========================================================================

// Chip de resultado que se copia al portapapeles con un clic (ver initCopyChips)
function copyChip(text, copyValue) {
  return `<button type="button" class="conv-tag" data-copy="${escapeHtml(copyValue)}" title="Copiar ${escapeHtml(text)}">${escapeHtml(text)}</button>`;
}

function badgeChip(text, warn) {
  return `<span class="conv-tag conv-highlight${warn ? ' conv-warn' : ''}">${escapeHtml(text)}</span>`;
}

function setTagState(tag, text, warn) {
  if (!tag) return;
  tag.textContent = text;
  tag.classList.toggle('warn', !!warn);
}

// Control segmentado (.pci-seg) basado en un atributo data-*: devuelve el valor activo
function bindSegmented(card, attr, onChange) {
  const buttons = card.querySelectorAll(`[data-${attr}]`);
  let value = (card.querySelector(`[data-${attr}].active`) || buttons[0]).getAttribute(`data-${attr}`);
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      value = btn.getAttribute(`data-${attr}`);
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      onChange(value);
    });
  });
  return () => value;
}

function numValue(id) {
  const el = document.getElementById(id);
  return el ? parseFloat(el.value) : NaN;
}

function initCopyChips() {
  const dock = document.getElementById('compactWidgetsDock');
  if (!dock) return;
  dock.addEventListener('click', (e) => {
    const target = e.target.closest('[data-copy]');
    if (!target) return;
    const text = target.dataset.copy;
    navigator.clipboard.writeText(text)
      .then(() => showToast(`✓ Copiado: ${text}`))
      .catch(() => showToast('No se pudo copiar al portapapeles.'));
  });
}

// ==========================================================================
// 9.D WIDGET TÉCNICO: PÉRDIDA DE CARGA HAZEN-WILLIAMS (EN 12845)
// ==========================================================================

function initFrictionLossCalculator() {
  const card = document.getElementById('widgetCardFriction');
  const pipeSelect = document.getElementById('fricPipeSelect');
  const totalResult = document.getElementById('fricTotalResult');
  const totalSub = document.getElementById('fricTotalSub');
  const details = document.getElementById('fricDetails');
  const velocityTag = document.getElementById('fricVelocityTag');
  if (!card || !pipeSelect || !totalResult) return;

  pipeSelect.innerHTML = PIPE_SIZES.map(([dn, inches, outer, wall], i) =>
    `<option value="${i}">${dn} (${inches}) · Ø${formatNum(outer - 2 * wall, 1)}</option>`).join('');
  pipeSelect.value = '6';

  function calculate() {
    const q = numValue('fricFlowInput');
    const length = numValue('fricLengthInput') || 0;
    const eqLength = numValue('fricEqInput') || 0;
    const dz = numValue('fricHeightInput') || 0;
    const c = numValue('fricMaterialSelect');
    const [, , outer, wall] = PIPE_SIZES[parseInt(pipeSelect.value, 10)];
    const d = outer - 2 * wall;

    if (!(q > 0) || !(c > 0)) {
      totalResult.textContent = '—';
      totalSub.textContent = '';
      details.innerHTML = '';
      setTagState(velocityTag, 'Introduce un caudal mayor que 0', true);
      return;
    }

    // EN 12845: p (bar/m) = 6,05·10⁵ · Q^1,85 / (C^1,85 · d^4,87), Q en l/min y d en mm
    const perMeter = 6.05e5 * Math.pow(q, 1.85) / (Math.pow(c, 1.85) * Math.pow(d, 4.87));
    const friction = perMeter * (length + eqLength);
    const staticBar = dz * 0.0981;
    const total = friction + staticBar;
    const velocity = q / 60000 / (Math.PI * Math.pow(d / 1000, 2) / 4);

    totalResult.textContent = formatNum(total, 3);
    totalSub.textContent = `${formatNum(total * PSI_PER_BAR, 1)} psi`;
    details.innerHTML =
      copyChip(`Fricción ${formatNum(friction, 3)} bar`, formatNum(friction, 3)) +
      copyChip(`${formatNum(perMeter * 1000, 2)} mbar/m`, formatNum(perMeter * 1000, 2)) +
      (dz ? copyChip(`Estática ${formatNum(staticBar, 2)} bar`, formatNum(staticBar, 2)) : '') +
      copyChip(`v ${formatNum(velocity, 2)} m/s`, formatNum(velocity, 2));

    if (velocity > 10) setTagState(velocityTag, '⚠ v > 10 m/s: supera el máximo de EN 12845', true);
    else if (velocity > 6) setTagState(velocityTag, '⚠ v > 6 m/s: no admisible en válvulas', true);
    else setTagState(velocityTag, `✓ Velocidad admisible (${formatNum(velocity, 2)} m/s)`, false);
  }

  card.querySelectorAll('input, select').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', calculate));
  calculate();
}

// ==========================================================================
// 9.D WIDGET TÉCNICO: VELOCIDAD DEL AGUA EN TUBERÍA (UNE 23500 · pipe-catalog.js)
// Catálogo por norma, DN y schedule; Ø interior manual; o búsqueda del menor DN
// cuya velocidad no supere un máximo.
// ==========================================================================

const FLOW_TO_LPM = { lmin: 1, ls: 60, m3h: 1000 / 60 };

// Límites de velocidad de UNE 23500 (m/s)
function pipeVelocityStatus(v) {
  if (v <= 1.5) return { text: '✓ Válida incluso en aspiración de bomba no en carga (≤ 1,5 m/s)', warn: false };
  if (v <= 1.8) return { text: '✓ Válida en aspiración de bomba en carga (≤ 1,8 m/s)', warn: false };
  if (v <= 6) return { text: '✓ Válida en tubería y válvulas (≤ 6 m/s); no en aspiración', warn: false };
  if (v <= 10) return { text: '⚠ Solo tubería (≤ 10 m/s): supera 6 m/s en válvulas', warn: true };
  return { text: '⚠ Supera 10 m/s, máximo en tubería: aumenta el diámetro', warn: true };
}

function initPipeVelocityCalculator() {
  const card = document.getElementById('widgetCardPipeVelocity');
  const normSelect = document.getElementById('pvNormSelect');
  const entrySelect = document.getElementById('pvEntrySelect');
  const result = document.getElementById('pvVelocityResult');
  const sub = document.getElementById('pvVelocitySub');
  const details = document.getElementById('pvDetails');
  const statusTag = document.getElementById('pvStatusTag');
  const manualField = document.getElementById('pvManualField');
  const maxField = document.getElementById('pvMaxField');
  if (!card || !normSelect || typeof PIPE_CATALOG === 'undefined') return;

  normSelect.innerHTML = Object.entries(PIPE_CATALOG)
    .map(([key, norm]) => `<option value="${key}">${escapeHtml(norm.name)}</option>`).join('');
  normSelect.value = 'une10255m';

  let currentDn = 80;
  const fillEntries = () => {
    const norm = PIPE_CATALOG[normSelect.value];
    normSelect.title = norm.description;
    entrySelect.innerHTML = norm.entries.map(([dn, nps, , , id, schedule, source], i) =>
      `<option value="${i}">DN ${dn} (${escapeHtml(nps)})${schedule ? ' · ' + escapeHtml(schedule) : ''} · Ø${formatNum(id, 1)}${source !== 'EFP' ? ' ⚠' : ''}</option>`).join('');
    // Mantiene el DN al cambiar de norma si existe; si no, el primero
    const keep = norm.entries.findIndex(e => e[0] === currentDn);
    entrySelect.value = String(keep >= 0 ? keep : 0);
  };

  let mode = 'catalog';
  bindSegmented(card, 'pv-mode', (value) => {
    mode = value;
    entrySelect.hidden = mode !== 'catalog';
    manualField.hidden = mode !== 'manual';
    maxField.hidden = mode !== 'search';
    normSelect.hidden = mode === 'manual';
    calculate();
  });

  const velocity = (lpm, d) => 4000 * lpm / (60 * Math.PI * d * d); // = 21,22·Q/d²

  function show(v, d, entry) {
    result.textContent = formatNum(v, 2);
    sub.textContent = `Ø int. ${formatNum(d, 1)} mm`;
    let html = copyChip(`${formatNum(v * 60, 1)} m/min`, formatNum(v * 60, 1)) +
      copyChip(`${formatNum(v * 3.28084, 2)} ft/s`, formatNum(v * 3.28084, 2));
    if (entry) {
      const [dn, nps, od, t, , schedule, source] = entry;
      html += copyChip(`DN ${dn} (${nps})${schedule ? ' · ' + schedule : ''}`, `DN ${dn}`) +
        copyChip(`Øext ${formatNum(od, 1)} × ${formatNum(t, 2)} mm`, formatNum(od, 1));
      if (source !== 'EFP') html += badgeChip(`⚠ ${source}`, true);
    }
    details.innerHTML = html;
  }

  function calculate() {
    const lpm = numValue('pvFlowInput') * FLOW_TO_LPM[document.getElementById('pvFlowUnit').value];
    const norm = PIPE_CATALOG[normSelect.value];

    if (!(lpm > 0)) {
      result.textContent = '—';
      sub.textContent = '';
      details.innerHTML = '';
      setTagState(statusTag, 'Introduce un caudal mayor que 0', true);
      return;
    }

    if (mode === 'manual') {
      const d = numValue('pvManualInput');
      if (!(d > 0)) {
        result.textContent = '—';
        setTagState(statusTag, 'Introduce un diámetro interior válido', true);
        return;
      }
      const v = velocity(lpm, d);
      show(v, d, null);
      const st = pipeVelocityStatus(v);
      setTagState(statusTag, st.text, st.warn);
      return;
    }

    if (mode === 'search') {
      const vMax = numValue('pvMaxInput');
      if (!(vMax > 0)) {
        result.textContent = '—';
        setTagState(statusTag, 'Introduce una velocidad máxima válida', true);
        return;
      }
      // El menor diámetro interior cuya velocidad no supere v máx.
      const sorted = norm.entries.slice().sort((a, b) => a[4] - b[4]);
      const chosen = sorted.find(e => velocity(lpm, e[4]) <= vMax);
      const entry = chosen || sorted[sorted.length - 1];
      const v = velocity(lpm, entry[4]);
      show(v, entry[4], entry);
      if (chosen) setTagState(statusTag, `✓ DN ${entry[0]} es el menor que cumple v ≤ ${formatNum(vMax, 1)} m/s`, false);
      else setTagState(statusTag, `⚠ Ningún DN de la norma cumple v ≤ ${formatNum(vMax, 1)} m/s (mayor: DN ${entry[0]})`, true);
      return;
    }

    const entry = norm.entries[parseInt(entrySelect.value, 10)] || norm.entries[0];
    const v = velocity(lpm, entry[4]);
    show(v, entry[4], entry);
    const st = pipeVelocityStatus(v);
    setTagState(statusTag, st.text, st.warn);
  }

  fillEntries();
  normSelect.addEventListener('change', () => { fillEntries(); calculate(); });
  entrySelect.addEventListener('change', () => {
    const entry = PIPE_CATALOG[normSelect.value].entries[parseInt(entrySelect.value, 10)];
    if (entry) currentDn = entry[0];
  });
  card.querySelectorAll('input, select').forEach((el) => {
    if (el !== normSelect) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', calculate);
  });
  calculate();
}

// ==========================================================================
// 9.E WIDGET TÉCNICO: DISEÑO DE ROCIADORES POR CLASE DE RIESGO (EN 12845)
// ==========================================================================

// density mm/min · área de operación m² (mojado / seco; null = no admitido) ·
// área máx. por rociador m² · separación máx. m · presión mín. bar · K habitual · autonomía min
const SPRINKLER_HAZARDS = {
  LH: { name: 'RL', density: 2.25, wet: 84, dry: null, dryAlt: 'RO1', maxArea: 21, spacing: 4.6, minP: 0.7, k: 57, minutes: 30 },
  OH1: { name: 'RO1', density: 5, wet: 72, dry: 90, maxArea: 12, spacing: 4.0, minP: 0.35, k: 80, minutes: 60 },
  OH2: { name: 'RO2', density: 5, wet: 144, dry: 180, maxArea: 12, spacing: 4.0, minP: 0.35, k: 80, minutes: 60 },
  OH3: { name: 'RO3', density: 5, wet: 216, dry: 270, maxArea: 12, spacing: 4.0, minP: 0.35, k: 80, minutes: 60 },
  OH4: { name: 'RO4', density: 5, wet: 360, dry: null, dryAlt: 'REP1', maxArea: 12, spacing: 4.0, minP: 0.35, k: 80, minutes: 60 },
  HHP1: { name: 'REP1', density: 7.5, wet: 260, dry: 325, maxArea: 9, spacing: 3.7, minP: 0.5, k: 80, minutes: 90 },
  HHP2: { name: 'REP2', density: 10, wet: 260, dry: 325, maxArea: 9, spacing: 3.7, minP: 0.5, k: 115, minutes: 90 },
  HHP3: { name: 'REP3', density: 12.5, wet: 260, dry: 325, maxArea: 9, spacing: 3.7, minP: 0.5, k: 115, minutes: 90 }
};

function initSprinklerDesign() {
  const card = document.getElementById('widgetCardSprinklerDesign');
  const hazardSelect = document.getElementById('sprHazardSelect');
  const kSelect = document.getElementById('sprKSelect');
  const flowResult = document.getElementById('sprFlowResult');
  const pressureResult = document.getElementById('sprPressureResult');
  const details = document.getElementById('sprDetails');
  const reserveTag = document.getElementById('sprReserveTag');
  if (!card || !hazardSelect || !kSelect || !flowResult) return;

  const getSystem = bindSegmented(card, 'spr-system', calculate);

  function calculate() {
    const hz = SPRINKLER_HAZARDS[hazardSelect.value];
    const dry = getSystem() === 'dry';
    const area = dry ? hz.dry : hz.wet;
    const k = parseFloat(kSelect.value);

    if (area == null) {
      flowResult.textContent = '—';
      pressureResult.textContent = '';
      details.innerHTML = '';
      setTagState(reserveTag, `⚠ Sistema seco no admitido en ${hz.name}: diseña como ${SPRINKLER_HAZARDS[hz.dryAlt].name}`, true);
      return;
    }

    // Rociador más desfavorable cubriendo el área máxima: caudal por densidad o por presión mínima
    const sprinklers = Math.ceil(area / hz.maxArea);
    const qByDensity = hz.density * hz.maxArea;
    const qPerSprinkler = Math.max(qByDensity, k * Math.sqrt(hz.minP));
    const pressure = Math.pow(qPerSprinkler / k, 2);
    const qTotal = qPerSprinkler * sprinklers;
    const reserve = qTotal * hz.minutes / 1000;

    flowResult.textContent = formatNum(qTotal, 0);
    pressureResult.textContent = `${formatNum(pressure, 2)} bar/roc.`;
    details.innerHTML =
      copyChip(`${formatNum(hz.density, 2)} mm/min`, formatNum(hz.density, 2)) +
      copyChip(`AO ${area} m²`, String(area)) +
      copyChip(`${sprinklers} rociadores`, String(sprinklers)) +
      copyChip(`${formatNum(qPerSprinkler, 1)} l/min/roc.`, formatNum(qPerSprinkler, 1)) +
      copyChip(`≤ ${hz.maxArea} m²/roc. · sep. ≤ ${formatNum(hz.spacing, 1)} m`, String(hz.maxArea)) +
      copyChip(`P mín. ${formatNum(hz.minP, 2)} bar`, formatNum(hz.minP, 2));
    setTagState(reserveTag, `Reserva ${hz.minutes} min: ${formatNum(reserve, 1)} m³ (${formatNum(qTotal * 0.06, 1)} m³/h)`, false);
  }

  hazardSelect.addEventListener('change', () => {
    kSelect.value = String(SPRINKLER_HAZARDS[hazardSelect.value].k);
    calculate();
  });
  kSelect.addEventListener('change', calculate);
  calculate();
}

// ==========================================================================
// 9.F WIDGET TÉCNICO: BOMBA CONTRA INCENDIOS (UNE 23500 · NFPA 20)
// ==========================================================================

const IEC_MOTOR_KW = [0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 355, 400, 450, 500];

function initPumpCalculator() {
  const card = document.getElementById('widgetCardPump');
  const motorResult = document.getElementById('pumpMotorResult');
  const powerSub = document.getElementById('pumpPowerSub');
  const points = document.getElementById('pumpPoints');
  const note = document.getElementById('pumpNote');
  if (!card || !motorResult) return;

  const getStd = bindSegmented(card, 'pump-std', calculate);

  // Potencia absorbida (kW) para Q en l/min, P en bar y rendimiento en %
  function shaftPower(qLpm, pBar, eff) {
    return (qLpm / 60000) * (pBar * 1e5) / (eff / 100) / 1000;
  }

  function calculate() {
    const q = numValue('pumpFlowInput');
    const p = numValue('pumpPressureInput');
    const eff = numValue('pumpEffInput');
    if (!(q > 0) || !(p > 0) || !(eff > 0)) {
      motorResult.textContent = '—';
      powerSub.textContent = '';
      points.innerHTML = badgeChip('Introduce Q, P y η mayores que 0', true);
      return;
    }

    const nfpa = getStd() === 'nfpa';
    // Punto de sobrecarga: UNE 23500 140 % Q a ≥ 70 % P · NFPA 20 150 % Q a ≥ 65 % P
    const over = nfpa ? { q: 1.5, p: 0.65 } : { q: 1.4, p: 0.7 };
    const powerNominal = shaftPower(q, p, eff);
    const powerOver = shaftPower(q * over.q, p * over.p, eff);
    const required = Math.max(powerNominal, powerOver);
    const motor = IEC_MOTOR_KW.find(kw => kw >= required);

    motorResult.textContent = motor ? formatNum(motor, 1) : `> ${IEC_MOTOR_KW[IEC_MOTOR_KW.length - 1]}`;
    powerSub.textContent = `${formatNum(powerNominal, 1)} kW abs.`;

    let html = copyChip(`Nominal: ${formatNum(q, 0)} l/min · ${formatNum(p, 1)} bar`, `${formatNum(q, 0)} l/min`);
    html += copyChip(`${Math.round(over.q * 100)} % Q: ${formatNum(q * over.q, 0)} l/min ≥ ${formatNum(p * over.p, 2)} bar`, formatNum(p * over.p, 2));
    if (nfpa) html += copyChip(`Caudal cero ≤ ${formatNum(p * 1.4, 1)} bar (140 %)`, formatNum(p * 1.4, 1));
    html += copyChip(`${formatNum(q * 0.06, 1)} m³/h · ${formatNum(q * GPM_PER_LPM, 0)} gpm`, formatNum(q * 0.06, 1));
    points.innerHTML = html;

    if (note) note.textContent = `Motor ≥ potencia máx. de la curva (${formatNum(required, 1)} kW) · estimación`;
  }

  card.querySelectorAll('input').forEach(el => el.addEventListener('input', calculate));
  calculate();
}

// ==========================================================================
// 9.G WIDGET TÉCNICO: DETECCIÓN PUNTUAL (UNE 23007-14 · RIPCI)
// ==========================================================================

function initDetectionCalculator() {
  const card = document.getElementById('widgetCardDetection');
  const countResult = document.getElementById('detCountResult');
  const coverageSub = document.getElementById('detCoverageSub');
  const heightTag = document.getElementById('detHeightTag');
  if (!card || !countResult) return;

  const getType = bindSegmented(card, 'det-type', calculate);

  // Superficie máxima vigilada por detector en techo plano y altura máxima de instalación
  function coverage(type, area, height) {
    if (type === 'smoke') {
      if (area <= 80) return { sa: 80, maxH: 12 };
      return { sa: height <= 6 ? 60 : 80, maxH: 12 };
    }
    return { sa: area <= 30 ? 30 : 20, maxH: 7.5 };
  }

  function calculate() {
    const area = numValue('detAreaInput');
    const height = numValue('detHeightInput');
    if (!(area > 0) || !(height > 0)) {
      countResult.textContent = '—';
      coverageSub.textContent = '';
      setTagState(heightTag, 'Introduce superficie y altura', true);
      return;
    }

    const type = getType();
    const { sa, maxH } = coverage(type, area, height);
    countResult.textContent = Math.max(1, Math.ceil(area / sa));
    coverageSub.textContent = `≤ ${sa} m²/det.`;

    if (height > maxH) {
      setTagState(heightTag, type === 'smoke'
        ? `⚠ Altura > ${maxH} m: usa detección lineal o por aspiración`
        : `⚠ Altura > ${formatNum(maxH, 1)} m: usa detector de humo o lineal`, true);
    } else {
      setTagState(heightTag, `✓ Altura dentro del límite (≤ ${formatNum(maxH, 1)} m)`, false);
    }
  }

  card.querySelectorAll('input').forEach(el => el.addEventListener('input', calculate));
  calculate();
}

// ==========================================================================
// 9.H WIDGET TÉCNICO: EXTINCIÓN POR AGENTE GASEOSO
// ==========================================================================

// S = k1 + k2·T (m³/kg). C de diseño típica clase A y NOAEL en % vol.
const GAS_AGENTS = {
  hfc227: { label: 'HFC-227ea', type: 'halocarbon', k1: 0.1269, k2: 0.0005132, conc: 7.9, noael: 9.0, std: 'ISO 14520-9 · NFPA 2001' },
  fk5112: { label: 'FK-5-1-12', type: 'halocarbon', k1: 0.0664, k2: 0.0002741, conc: 5.3, noael: 10.0, std: 'ISO 14520-5 · NFPA 2001' },
  ig541: { label: 'IG-541', type: 'inert', k1: 0.65799, k2: 0.00239, conc: 39.9, noael: 43, std: 'ISO 14520-15 · NFPA 2001' },
  co2: { label: 'CO2', type: 'co2', std: 'NFPA 12 · fuegos superficiales (34 %)' }
};

// NFPA 12: factor de inundación (kg/m³) y cantidad mínima (kg) según volumen del recinto
const CO2_FLOODING = [
  { maxV: 3.96, factor: 1.15, min: 0 },
  { maxV: 14.15, factor: 1.07, min: 4.5 },
  { maxV: 45.28, factor: 1.01, min: 15.1 },
  { maxV: 127.35, factor: 0.90, min: 45.4 },
  { maxV: 1415, factor: 0.80, min: 113.5 },
  { maxV: Infinity, factor: 0.77, min: 1135 }
];

function initGasAgentCalculator() {
  const card = document.getElementById('widgetCardGas');
  const agentSelect = document.getElementById('gasAgentSelect');
  const concInput = document.getElementById('gasConcInput');
  const concField = document.getElementById('gasConcField');
  const tempField = document.getElementById('gasTempField');
  const qtyResult = document.getElementById('gasQtyResult');
  const qtyUnit = document.getElementById('gasQtyUnit');
  const volumeSub = document.getElementById('gasVolumeSub');
  const detail = document.getElementById('gasDetail');
  const safetyTag = document.getElementById('gasSafetyTag');
  const note = document.getElementById('gasNote');
  if (!card || !agentSelect || !qtyResult) return;

  function calculate() {
    const agent = GAS_AGENTS[agentSelect.value];
    const volume = numValue('gasLengthInput') * numValue('gasWidthInput') * numValue('gasHeightInput');
    const temp = numValue('gasTempInput');
    const conc = parseFloat(concInput.value);
    const isCo2 = agent.type === 'co2';

    concField.hidden = isCo2;
    tempField.hidden = isCo2;
    if (note) note.textContent = agent.std;

    if (!(volume > 0) || (!isCo2 && (!(conc > 0) || conc >= 100 || isNaN(temp)))) {
      qtyResult.textContent = '—';
      volumeSub.textContent = '';
      detail.textContent = '';
      setTagState(safetyTag, 'Revisa dimensiones, concentración y temperatura', true);
      return;
    }

    volumeSub.textContent = `${formatNum(volume, 1)} m³`;

    if (isCo2) {
      const row = CO2_FLOODING.find(r => volume <= r.maxV);
      const mass = Math.max(volume * row.factor, row.min);
      qtyResult.textContent = formatNum(mass, 1);
      qtyUnit.textContent = 'kg';
      detail.textContent = `${formatNum(row.factor, 2)} kg/m³${row.min ? ` · mín. ${formatNum(row.min, 1)} kg` : ''}`;
      setTagState(safetyTag, '⚠ Letal: retardo, bloqueo y señalización obligatorios', true);
      return;
    }

    const s = agent.k1 + agent.k2 * temp;
    if (agent.type === 'halocarbon') {
      // W = V/S · C/(100 − C)
      const mass = (volume / s) * (conc / (100 - conc));
      qtyResult.textContent = formatNum(mass, 1);
      qtyUnit.textContent = 'kg';
      detail.textContent = `S = ${formatNum(s, 4)} m³/kg · ${formatNum(mass / volume, 3)} kg/m³`;
    } else {
      // X = 2,303 · (Vs/S) · log10(100/(100 − C)) · V, con Vs a 20 °C
      const vs = agent.k1 + agent.k2 * 20;
      const agentVolume = 2.303 * (vs / s) * Math.log10(100 / (100 - conc)) * volume;
      qtyResult.textContent = formatNum(agentVolume, 1);
      qtyUnit.textContent = 'm³ (20 °C)';
      detail.textContent = `${formatNum(agentVolume / volume, 3)} m³/m³ · S = ${formatNum(s, 4)} m³/kg`;
    }

    if (conc > agent.noael) setTagState(safetyTag, `⚠ C ${formatNum(conc, 1)} % > NOAEL ${formatNum(agent.noael, 1)} %: no apto en zonas ocupadas`, true);
    else setTagState(safetyTag, `✓ C ${formatNum(conc, 1)} % ≤ NOAEL ${formatNum(agent.noael, 1)} %`, false);
  }

  agentSelect.addEventListener('change', () => {
    const agent = GAS_AGENTS[agentSelect.value];
    if (agent.conc) concInput.value = agent.conc;
    calculate();
  });
  card.querySelectorAll('input').forEach(el => el.addEventListener('input', calculate));
  calculate();
}

// ==========================================================================
// 9.I WIDGET TÉCNICO: SEÑALIZACIÓN Y ALUMBRADO DE EMERGENCIA (CTE)
// ==========================================================================

const EMERGENCY_LIGHTING = {
  route: { lux: 1, text: 'Suelo, eje central del recorrido', std: 'CTE DB-SU 4' },
  band: { lux: 0.5, text: 'Banda central (½ anchura del recorrido)', std: 'CTE DB-SU 4' },
  antipanic: { lux: 0.5, text: 'Suelo, área de antipánico', std: 'UNE-EN 1838' },
  equipment: { lux: 5, text: 'En equipos PCI manuales y cuadros de alumbrado', std: 'CTE DB-SU 4' },
  highrisk: { lux: 15, text: '≥ 10 % del alumbrado normal y ≥ 15 lux', std: 'UNE-EN 1838' }
};

function initSignageCalculator() {
  const card = document.getElementById('widgetCardSignage');
  const distanceRow = document.getElementById('signDistanceRow');
  const zoneSelect = document.getElementById('lightZoneSelect');
  const result = document.getElementById('signResult');
  const resultUnit = document.getElementById('signResultUnit');
  const details = document.getElementById('signDetails');
  const note = document.getElementById('signNote');
  if (!card || !result) return;

  const getMode = bindSegmented(card, 'sign-mode', calculate);

  function calculateSign() {
    const distance = numValue('signDistanceInput');
    if (!(distance > 0)) {
      result.textContent = '—';
      resultUnit.textContent = '';
      details.innerHTML = '';
      return;
    }
    // Tamaño normalizado por distancia (≤ 10 / 20 / 30 m) y superficie mínima A ≥ L²/2000
    const sizes = [[10, 210], [20, 420], [30, 594]];
    const size = sizes.find(([maxD]) => distance <= maxD);
    const minArea = distance * distance / 2000;
    const minSide = Math.sqrt(minArea) * 1000;

    result.textContent = size ? `${size[1]} × ${size[1]}` : `≥ ${Math.ceil(minSide)}`;
    resultUnit.textContent = 'mm';
    details.innerHTML =
      copyChip(`A ≥ L²/2000 = ${formatNum(minArea, 3)} m²`, formatNum(minArea, 3)) +
      copyChip(`Lado ≥ ${formatNum(minSide, 0)} mm`, formatNum(minSide, 0)) +
      (size ? '' : badgeChip('⚠ > 30 m: tamaño especial por superficie', true));
    note.textContent = 'CTE DB-SI 4 · UNE 23034 / UNE 23035 (fotoluminiscentes)';
  }

  function calculateLight() {
    const zone = EMERGENCY_LIGHTING[zoneSelect.value];
    result.textContent = formatNum(zone.lux, 1);
    resultUnit.textContent = 'lux mín.';
    details.innerHTML =
      copyChip(zone.text, `${formatNum(zone.lux, 1)} lux`) +
      copyChip('Uniformidad máx./mín. ≤ 40:1', '40:1') +
      copyChip('Autonomía ≥ 1 h', '1 h') +
      copyChip('50 % en 5 s · 100 % en 60 s', '5 s / 60 s') +
      copyChip('Ra ≥ 40', '40');
    note.textContent = zone.std;
  }

  function calculate() {
    const isSign = getMode() === 'sign';
    distanceRow.hidden = !isSign;
    zoneSelect.hidden = isSign;
    if (isSign) calculateSign();
    else calculateLight();
  }

  document.getElementById('signDistanceInput').addEventListener('input', calculate);
  zoneSelect.addEventListener('change', calculate);
  calculate();
}

// ==========================================================================
// 9.J WIDGET TÉCNICO: CLASES DE FUEGO Y AGENTES EXTINTORES (UNE-EN 2 · RIPCI)
// ==========================================================================

// Adecuación de agentes según RIPCI: 3 = muy adecuado (xxx), 2 = adecuado (xx), 1 = aceptable (x)
const FIRE_CLASSES = [
  {
    id: 'A', color: '#22C55E', desc: 'Sólidos con brasa: madera, papel, tejidos, plásticos',
    agents: [['Agua pulverizada', 3], ['Agua a chorro', 2], ['Polvo ABC', 2], ['Espuma física', 2], ['CO2', 1], ['Halogenados', 1]],
    note: 'CO2 y halogenados solo en fuegos poco profundos.'
  },
  {
    id: 'B', color: '#EF4444', desc: 'Líquidos y sólidos licuables: gasolina, aceites, ceras',
    agents: [['Polvo BC', 3], ['Polvo ABC', 2], ['Espuma física', 2], ['Halogenados', 2], ['Agua pulverizada', 1], ['CO2', 1]],
    note: 'Nunca agua a chorro: dispersa el líquido inflamado.'
  },
  {
    id: 'C', color: '#3B82F6', desc: 'Gases: butano, propano, gas natural, acetileno',
    agents: [['Polvo BC', 2], ['Polvo ABC', 2]],
    note: 'Cortar el suministro de gas antes de extinguir.'
  },
  {
    id: 'D', color: '#EAB308', desc: 'Metales combustibles: magnesio, sodio, litio, aluminio en polvo',
    agents: [['Polvo específico para metales', 2]],
    note: 'Agua y espuma pueden provocar reacciones violentas.'
  },
  {
    id: 'F', color: '#A16207', desc: 'Aceites y grasas de cocina en aparatos de cocinar',
    agents: [['Agente húmedo clase F', 3]],
    note: 'Extintores ensayados según UNE-EN 3-7 (p. ej. 75F).'
  },
  {
    id: '⚡', color: '#FACC15', desc: 'Presencia de tensión eléctrica (sin clase propia en UNE-EN 2)',
    agents: [['CO2', 2], ['Polvo ABC', 2], ['Polvo BC', 2]],
    note: 'No usar agua a chorro ni espuma. Otros agentes solo si el extintor supera el ensayo dieléctrico (35 kV).'
  }
];

function initFireClassGuide() {
  const buttons = document.getElementById('fireClassButtons');
  const desc = document.getElementById('fireClassDesc');
  const agents = document.getElementById('fireClassAgents');
  const note = document.getElementById('fireClassNote');
  if (!buttons || !desc || !agents) return;

  FIRE_CLASSES.forEach((fc, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fire-class-btn';
    btn.textContent = fc.id;
    btn.setAttribute('role', 'radio');
    btn.title = fc.desc;
    btn.style.setProperty('--fire', fc.color);
    btn.addEventListener('click', () => select(i));
    buttons.appendChild(btn);
  });

  function select(index) {
    const fc = FIRE_CLASSES[index];
    buttons.querySelectorAll('.fire-class-btn').forEach((b, i) => {
      b.classList.toggle('active', i === index);
      b.setAttribute('aria-checked', String(i === index));
    });
    desc.textContent = fc.desc;
    agents.innerHTML = fc.agents.map(([name, level]) =>
      `<span class="fire-agent"><span>${escapeHtml(name)}</span><span class="fire-agent-level" data-level="${level}">${'x'.repeat(level)}</span></span>`).join('');
    note.textContent = `${fc.note} Eficacia mínima 21A-113B cada 15 m (CTE DB-SI 4); parte superior entre 0,80 y 1,20 m (RIPCI).`;
  }

  select(0);
}

// ==========================================================================
// WIDGET TÉCNICO: PLANIFICADOR DE DOTACIÓN & COBERTURA PCI Y SEGURIDAD
// Normativa RIPCI (RD 513/2017) y Código Técnico de la Edificación CTE DB-SI
// ==========================================================================

function initCoverageCalculator() {
  const typeSelect = document.getElementById('pciCoverageTypeSelect');
  const areaInput = document.getElementById('pciCoverageAreaInput');
  const unitsResult = document.getElementById('pciCoverageUnitsResult');
  const unitLabel = document.getElementById('pciCoverageUnitLabel');
  const detailResult = document.getElementById('pciCoverageDetailResult');
  const ruleTag = document.getElementById('pciCoverageRuleTag');
  const note = document.getElementById('pciCoverageNote');

  if (!typeSelect || !areaInput || !unitsResult) return;

  function calculateCoverage() {
    const type = typeSelect.value;
    let area = parseFloat(areaInput.value);
    if (isNaN(area) || area <= 0) area = 100;

    let units = 1;
    let detail = '';
    let rule = '';
    let footNote = '';
    let label = 'uds mín.';

    switch (type) {
      case 'ext':
      case 'ext_abc6': {
        // CTE DB-SI Tabla 1.1: 1 extintor cada 15 m de recorrido en cada planta
        units = Math.max(1, Math.ceil(area / 200));
        detail = 'Radio ≤ 15 m | Eficacia ≥ 21A-113B';
        rule = 'CTE DB-SI Tabla 1.1 · RIPCI';
        footNote = 'Distancia máx. a extintor: 15 m. Altura colgado: 80-120 cm.';
        label = units === 1 ? 'extintor 6kg' : 'extintores 6kg';
        break;
      }
      case 'ext_abc9': {
        units = Math.max(1, Math.ceil(area / 250));
        detail = 'Radio ≤ 15 m | Eficacia ≥ 34A-233B';
        rule = 'RIPCI Gran Superficie / Almacén';
        footNote = 'Mayor potencia de extinción para focos industriales y carga media.';
        label = units === 1 ? 'extintor 9kg' : 'extintores 9kg';
        break;
      }
      case 'ext_co2_5': {
        units = Math.max(1, Math.ceil(area / 100));
        detail = 'Radio ≤ 15 m | Eficacia 89B Eléctrico';
        rule = 'UNE 23110 · CTE DB-SI';
        footNote = 'Dieléctrico sin residuos. Esencial en cuadros eléctricos y salas TIC.';
        label = units === 1 ? 'extintor CO2 5kg' : 'extintores CO2 5kg';
        break;
      }
      case 'ext_co2_2': {
        units = Math.max(1, Math.ceil(area / 60));
        detail = 'Eficacia 34B | Equipos delicados';
        rule = 'RIPCI CPDs y Laboratorios';
        footNote = 'Portátil ligero para atajar fuegos en rack o maquinaria de precisión.';
        label = units === 1 ? 'extintor CO2 2kg' : 'extintores CO2 2kg';
        break;
      }
      case 'ext_afff': {
        units = Math.max(1, Math.ceil(area / 200));
        detail = 'Eficacia 21A-183B | Líquidos combustibles';
        rule = 'RIPCI & UNE-EN 3-7';
        footNote = 'Extintor de agua con aditivo AFFF. No genera nube de polvo.';
        label = units === 1 ? 'extintor AFFF 6L' : 'extintores AFFF 6L';
        break;
      }
      case 'ext_carro50': {
        units = Math.max(1, Math.ceil(area / 800));
        detail = 'Cobertura móvil gran nave | Polvo 50kg';
        rule = 'RIPCI Anexo I Almacenamiento';
        footNote = 'Protección reforzada para industrias con alta carga de fuego.';
        label = units === 1 ? 'carro 50kg' : 'carros 50kg';
        break;
      }
      case 'bie25': {
        // RIPCI Anexo I / CTE DB-SI: Radio acción 25 m (manguera 20m + 5m chorro). Máx 50m entre BIEs.
        units = Math.max(1, Math.ceil(area / 500));
        detail = 'Radio 25 m | P. dinámica ≥ 2.0 bar';
        rule = 'RIPCI Anexo I · UNE-EN 671-1';
        footNote = 'Manguera semirrígida 20m + chorro 5m. Distancia máx. entre BIEs ≤ 50m.';
        label = units === 1 ? 'BIE 25' : 'BIEs 25';
        break;
      }
      case 'bie45': {
        units = Math.max(1, Math.ceil(area / 600));
        detail = 'Caudal mín. 200 l/min | P ≥ 2.0 bar';
        rule = 'RIPCI Anexo I · UNE-EN 671-2';
        footNote = 'Uso profesional bomberos o brigada entrenada. Manguera plana 20m.';
        label = units === 1 ? 'BIE 45' : 'BIEs 45';
        break;
      }
      case 'spr_lh': {
        units = Math.max(4, Math.ceil(area / 21));
        detail = '21 m² / cabeza | Distancia ≤ 4.6 m';
        rule = 'UNE-EN 12845 (Riesgo Ligero LH)';
        footNote = 'Densidad diseño: 2.25 mm/min. Oficinas, aulas y zonas comunes.';
        label = 'rociadores LH';
        break;
      }
      case 'spr_ord':
      case 'spr_oh': {
        // UNE-EN 12845 Riesgo Ordinario: Cobertura estándar 12 m² por cabeza
        units = Math.max(4, Math.ceil(area / 12));
        detail = '12 m² / cabeza | Distancia ≤ 4.0 m';
        rule = 'UNE-EN 12845 (Riesgo Ordinario OH)';
        footNote = 'Densidad diseño: 5 mm/min. Área operación: 144 m².';
        label = 'rociadores OH';
        break;
      }
      case 'spr_high':
      case 'spr_hhp': {
        // UNE-EN 12845 Riesgo Alto: Cobertura máx. 9 m² por cabeza
        units = Math.max(6, Math.ceil(area / 9));
        detail = '9 m² / cabeza | Distancia ≤ 3.0 m';
        rule = 'UNE-EN 12845 (Riesgo Alto HHP)';
        footNote = 'Densidad diseño: 7.5 a 12.5 mm/min. Almacenes y naves industriales.';
        label = 'rociadores HHP';
        break;
      }
      case 'spr_esfr': {
        units = Math.max(8, Math.ceil(area / 9));
        detail = '9 m² / cabeza | K-242 / K-360';
        rule = 'NFPA 13 · Supresión Rápida ESFR';
        footNote = 'Supresión directa de incendios en almacenes de gran altura.';
        label = 'rociadores ESFR';
        break;
      }
      case 'detector':
      case 'detector_opt': {
        // UNE 23007-14: Detectores ópticos de humo hasta 60 m² (altura ≤ 6m)
        units = Math.max(1, Math.ceil(area / 60));
        detail = '60 m² / detector | Radio ≤ 6.7 m';
        rule = 'UNE 23007-14 · RIPCI';
        footNote = 'Separación máx. a pared: 4.5 m. Altura máx: 12 m.';
        label = units === 1 ? 'detector óptico' : 'detectores ópticos';
        break;
      }
      case 'detector_term': {
        units = Math.max(1, Math.ceil(area / 30));
        detail = '30 m² / detector | Radio ≤ 4.4 m';
        rule = 'UNE 23007-14 · Detectores Térmicos';
        footNote = 'Indicado para zonas con polvo, humos o vapores de proceso.';
        label = units === 1 ? 'detector térmico' : 'detectores térmicos';
        break;
      }
      case 'scteh_exutorio': {
        units = Math.max(1, Math.ceil(area / 200));
        detail = 'Superficie aerodinámica Cv·Av (≥0.5%)';
        rule = 'UNE-EN 12101-2 · CTE DB-SI Evacuación';
        footNote = 'Evacuación de humos y gases calientes. Apertura automática 68°C.';
        label = units === 1 ? 'exutorio SCTEH' : 'exutorios SCTEH';
        break;
      }
    }

    unitsResult.textContent = units;
    if (unitLabel) unitLabel.textContent = label;
    if (detailResult) detailResult.textContent = detail;
    if (ruleTag) ruleTag.textContent = rule;
    if (note) note.textContent = footNote;
  }

  typeSelect.addEventListener('change', calculateCoverage);
  areaInput.addEventListener('input', calculateCoverage);
  calculateCoverage();
}

// ==========================================================================
// 8. DETECCIÓN AUTOMÁTICA DE UBICACIÓN (CLIMA EN VIVO)
// ==========================================================================

async function detectUserLocation(userInitiated = false) {
  const isAutoEnabled = localStorage.getItem('attlon_auto_location') !== 'false';
  if (!userInitiated && !isAutoEnabled) return;

  try {
    let detectedCity = '';

    // Consulta Geográfica IP silenciosa y compatible con CORS
    try {
      const ipRes = await fetch('https://ipwho.is/');
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        if (ipData && ipData.success && ipData.city) {
          detectedCity = ipData.city;
        }
      }
    } catch {}

    if (!detectedCity) {
      try {
        const altRes = await fetch('https://freeipapi.com/api/json');
        if (altRes.ok) {
          const altData = await altRes.json();
          detectedCity = altData.cityName || '';
        }
      } catch {}
    }

    if (!detectedCity && !userInitiated) {
      return;
    }

    const cityResolved = detectedCity || currentWeatherConfig.city || 'Paterna';

    // Actualizar ciudad en el input del modal
    const cityInput = document.getElementById('weatherCityInput');
    if (cityInput) cityInput.value = cityResolved;

    // Actualizar Clima en Vivo para la localidad detectada
    await fetchLiveWeather(cityResolved, currentWeatherConfig.unit, false);

    if (userInitiated) {
      showToast(`📍 Ubicación detectada: ${cityResolved}. Clima sincronizado en vivo.`);
    }
  } catch (err) {
    console.warn('Detección automática de ubicación:', err.message);
    if (userInitiated) {
      showToast(`Aviso: No se pudo geolocalizar automáticamente (${err.message})`);
    }
  }
}

function initLocationDetection() {
  const isAutoEnabled = localStorage.getItem('attlon_auto_location') !== 'false';
  const lastDetected = localStorage.getItem('attlon_last_location_detection');
  const now = Date.now();

  if (isAutoEnabled && (!lastDetected || (now - Number(lastDetected)) > 12 * 60 * 60 * 1000)) {
    setTimeout(() => {
      detectUserLocation(false);
      localStorage.setItem('attlon_last_location_detection', String(now));
    }, 1200);
  }
}

// ==========================================================================
// 8.2 BARRA DINÁMICA DE NOTICIAS: ESPAÑA & PROTECCIÓN CONTRA INCENDIOS (PCI)
// ==========================================================================

// Noticias reales verificadas oficiales como base de arranque
let NEWS_DATA = [
  {
    cat: 'pci',
    tag: 'BOE · RIPCI',
    tagClass: 'cat-normativa',
    title: 'Reglamento de Instalaciones de Protección Contra Incendios (RIPCI RD 513/2017)',
    summary: 'Publicación oficial en el Boletín Oficial del Estado sobre condiciones y requisitos para diseño e instalación de sistemas PCI.',
    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2017-6642',
    time: 'BOE Oficial',
    source: 'Boletín Oficial del Estado'
  },
  {
    cat: 'pci',
    tag: 'CTE DB-SI · Seguridad',
    tagClass: 'cat-normativa',
    title: 'Documento Básico SI: Seguridad en caso de incendio en edificación y evacuación',
    summary: 'Directrices oficiales de resistencia estructural al fuego, sectorización y vías de evacuación en el Código Técnico de la Edificación.',
    url: 'https://www.codigotecnico.org/DocumentosCTE/SeguridadEnCasoDeIncendio.html',
    time: 'Oficial',
    source: 'Código Técnico'
  },
  {
    cat: 'pci',
    tag: 'PCI · Tecnifuego',
    tagClass: 'cat-pci',
    title: 'Tecnifuego: Guías técnicas y novedades del sector de la protección contra incendios en España',
    summary: 'Portal oficial de la Asociación Española de Sociedades de Protección contra Incendios con directrices y eventos técnicos.',
    url: 'https://www.tecnifuego.org/',
    time: 'Oficial',
    source: 'Tecnifuego'
  },
  {
    cat: 'spain',
    tag: 'España · El País',
    tagClass: 'cat-spain',
    title: 'El País: Portada de información nacional, economía y actualidad de España',
    summary: 'Cobertura periodística completa y análisis de la actualidad económica y social española.',
    url: 'https://elpais.com/espana/',
    time: 'En vivo',
    source: 'El País'
  },
  {
    cat: 'spain',
    tag: 'AEMET · Avisos',
    tagClass: 'cat-spain',
    title: 'AEMET: Mapa oficial de avisos y alertas meteorológicas activas en España',
    summary: 'Servicio meteorológico oficial de avisos de fenómenos meteorológicos adversos en tiempo real para seguridad y logística.',
    url: 'https://www.aemet.es/es/eltiempo/prediccion/avisos',
    time: 'En vivo',
    source: 'AEMET'
  }
];

function formatNewsRelativeTime(dateStr) {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'En directo';
    const diffMs = Date.now() - d.getTime();
    const diffMin = Math.round(diffMs / 60000);
    if (diffMin < 5) return 'Ahora';
    if (diffMin < 60) return `Hace ${diffMin}m`;
    const diffH = Math.round(diffMin / 60);
    if (diffH < 24) return `Hace ${diffH}h`;
    const diffDays = Math.round(diffH / 24);
    if (diffDays === 1) return 'Ayer';
    return `Hace ${diffDays}d`;
  } catch {
    return 'En directo';
  }
}

function cleanNewsText(html) {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
}

async function fetchLiveNews() {
  // 1. Cargar caché de noticias si existe
  const cachedNews = localStorage.getItem('attlon_live_news_cache');
  if (cachedNews) {
    try {
      const parsedCache = JSON.parse(cachedNews);
      if (parsedCache && Array.isArray(parsedCache.data) && parsedCache.data.length > 0) {
        NEWS_DATA = parsedCache.data;
        if (window.__renderCurrentNews) window.__renderCurrentNews();
        if (Date.now() - parsedCache.time < 15 * 60 * 1000) {
          return;
        }
      }
    } catch {}
  }

  try {
    const pciUrl = 'https://news.google.com/rss/search?q=incendios+OR+tecnifuego+OR+"seguridad+industrial"+OR+"proteccion+contra+incendios"&hl=es&gl=ES&ceid=ES:es';
    const epUrl = 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada';
    const tmUrl = 'https://www.20minutos.es/rss/';

    const [resPci, resEp, resTm] = await Promise.allSettled([
      fetch(pciUrl).then(r => r.text()),
      fetch(epUrl).then(r => r.text()),
      fetch(tmUrl).then(r => r.text())
    ]);

    const parser = new DOMParser();
    const livePci = [];
    const liveSpain = [];

    // 1. Feed real de Incendios, Tecnifuego y Seguridad Industrial
    if (resPci.status === 'fulfilled' && resPci.value) {
      const doc = parser.parseFromString(resPci.value, 'text/xml');
      const items = doc.querySelectorAll('item');
      items.forEach((item, idx) => {
        if (idx >= 15) return;
        const rawTitle = cleanNewsText(item.querySelector('title')?.textContent);
        const link = item.querySelector('link')?.textContent?.trim();
        const pubDate = item.querySelector('pubDate')?.textContent?.trim();
        const sourceEl = item.querySelector('source');
        let sourceName = sourceEl ? cleanNewsText(sourceEl.textContent) : 'PCI';
        let cleanTitle = rawTitle;

        const lastDash = rawTitle.lastIndexOf(' - ');
        if (lastDash > 15) {
          cleanTitle = rawTitle.substring(0, lastDash).trim();
          if (!sourceEl) sourceName = rawTitle.substring(lastDash + 3).trim();
        }

        if (cleanTitle && link) {
          livePci.push({
            cat: 'pci',
            tag: `PCI · ${sourceName}`,
            tagClass: 'cat-pci',
            title: cleanTitle,
            summary: `Noticia técnica de seguridad y protección contra incendios publicada por ${sourceName}. Clic para leer el artículo original completo.`,
            url: link,
            time: formatNewsRelativeTime(pubDate),
            source: sourceName
          });
        }
      });
    }

    // 2. Feed real de El País (España / Actualidad nacional)
    if (resEp.status === 'fulfilled' && resEp.value) {
      const doc = parser.parseFromString(resEp.value, 'text/xml');
      const items = doc.querySelectorAll('item');
      items.forEach((item, idx) => {
        if (idx >= 10) return;
        const title = cleanNewsText(item.querySelector('title')?.textContent);
        const link = item.querySelector('link')?.textContent?.trim();
        const desc = cleanNewsText(item.querySelector('description')?.textContent);
        const pubDate = item.querySelector('pubDate')?.textContent?.trim();

        if (title && link) {
          liveSpain.push({
            cat: 'spain',
            tag: 'España · El País',
            tagClass: 'cat-spain',
            title: title,
            summary: desc && desc !== title ? desc : 'Información nacional y actualidad en directo. Clic para ver la noticia completa en El País.',
            url: link,
            time: formatNewsRelativeTime(pubDate),
            source: 'El País'
          });
        }
      });
    }

    // 3. Feed real de 20Minutos (Lo último)
    if (resTm.status === 'fulfilled' && resTm.value) {
      const doc = parser.parseFromString(resTm.value, 'text/xml');
      const items = doc.querySelectorAll('item');
      items.forEach((item, idx) => {
        if (idx >= 8) return;
        const title = cleanNewsText(item.querySelector('title')?.textContent);
        const link = item.querySelector('link')?.textContent?.trim();
        const desc = cleanNewsText(item.querySelector('description')?.textContent);
        const pubDate = item.querySelector('pubDate')?.textContent?.trim();

        if (title && link) {
          liveSpain.push({
            cat: 'spain',
            tag: 'España · 20Minutos',
            tagClass: 'cat-spain',
            title: title,
            summary: desc && desc !== title ? desc : 'Última hora informativa de España. Clic para leer la noticia completa en 20Minutos.',
            url: link,
            time: formatNewsRelativeTime(pubDate),
            source: '20Minutos'
          });
        }
      });
    }

    // Intercalar noticias PCI y España para una rotación equilibrada
    if (livePci.length > 0 || liveSpain.length > 0) {
      const combined = [];
      const maxLen = Math.max(livePci.length, liveSpain.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < livePci.length) combined.push(livePci[i]);
        if (i < liveSpain.length) combined.push(liveSpain[i]);
      }

      if (combined.length > 0) {
        NEWS_DATA = combined;
        localStorage.setItem('attlon_live_news_cache', JSON.stringify({
          time: Date.now(),
          data: combined
        }));
        if (window.__renderCurrentNews) window.__renderCurrentNews();
      }
    }
  } catch (err) {
    console.warn('Error al obtener noticias en vivo:', err);
  }
}

function initNewsTickerSystem() {
  const container = document.getElementById('newsTickerContainer');
  if (!container) return;

  const topicTag = document.getElementById('newsTopicTag');
  const headlineLink = document.getElementById('newsHeadlineLink');
  const headlineText = document.getElementById('newsHeadlineText');
  const summaryEl = document.getElementById('newsSummaryText');
  const timestamp = document.getElementById('newsTimestamp');
  const prevBtn = document.getElementById('newsPrevBtn');
  const nextBtn = document.getElementById('newsNextBtn');
  const pauseBtn = document.getElementById('newsPauseBtn');
  const posBtn = document.getElementById('newsPosBtn');
  const posLabel = document.getElementById('newsPosLabel');
  const drawerPosSelect = document.getElementById('newsPositionSelect');
  const catFilterBtns = document.querySelectorAll('.news-cat-btn');

  let currentCategory = 'all';
  let currentIndex = 0;
  let isPaused = false;
  let tickerInterval = null;

const NEWS_POSITIONS = ['above-shortcuts', 'between', 'below-widgets', 'top-bar'];
const NEWS_POS_LABELS = {
  'above-shortcuts': 'Sobre iconos',
  'between': 'Bajo iconos',
  'below-widgets': 'Bajo widgets',
  'top-bar': 'Superior'
};
const NEWS_POS_ORDERS = {
  'above-shortcuts': 25,
  'between': 35,
  'bottom-center': 35,
  'bottom-left': 35,
  'bottom-right': 35,
  'below-widgets': 55,
  'top-bar': 5
};

function setNewsPosition(pos) {
  const container = document.getElementById('newsTickerContainer');
  const posLabel = document.getElementById('newsPosLabel');
  const drawerPosSelect = document.getElementById('newsPositionSelect');
  if (!container) return;

  if (!NEWS_POSITIONS.includes(pos)) {
    pos = 'between';
  }

  container.classList.remove('is-custom-floating');
  container.style.left = '';
  container.style.top = '';
  localStorage.removeItem('attlon_news_free_pos');

  container.setAttribute('data-position', pos);
  container.style.order = String(NEWS_POS_ORDERS[pos] || 35);

  if (posLabel) posLabel.textContent = NEWS_POS_LABELS[pos] || 'Bajo iconos';
  if (drawerPosSelect) drawerPosSelect.value = pos;
  localStorage.setItem('attlon_news_position', pos);
}

  // Cargar posición guardada (preset)
  localStorage.removeItem('attlon_news_free_pos'); // Limpiar cualquier posición flotante fija
  const savedPos = localStorage.getItem('attlon_news_position') || 'between';
  setNewsPosition(savedPos);

  if (posBtn) {
    posBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentPos = container.getAttribute('data-position') || 'between';
      const curIdx = NEWS_POSITIONS.indexOf(currentPos);
      const nextPos = NEWS_POSITIONS[(curIdx + 1) % NEWS_POSITIONS.length];
      setNewsPosition(nextPos);
      showToast(`Noticias ubicadas: ${NEWS_POS_LABELS[nextPos]}`);
    });
  }

  if (drawerPosSelect) {
    drawerPosSelect.addEventListener('change', () => {
      setNewsPosition(drawerPosSelect.value);
    });
  }

  function getFilteredItems() {
    if (currentCategory === 'all') return NEWS_DATA;
    return NEWS_DATA.filter((item) => item.cat === currentCategory);
  }

  function renderCurrentNews() {
    const items = getFilteredItems();
    if (items.length === 0) return;
    if (currentIndex >= items.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = items.length - 1;

    const item = items[currentIndex];

    if (topicTag) {
      topicTag.textContent = item.tag;
      topicTag.className = `news-topic-tag ${item.tagClass || ''}`;
    }

    if (headlineText) {
      headlineText.textContent = item.title;
    } else if (headlineLink) {
      headlineLink.textContent = item.title;
    }

    if (headlineLink) {
      headlineLink.href = item.url;
      headlineLink.title = `${item.title} (Clic para abrir y ampliar noticia completa)`;
    }

    if (summaryEl) {
      summaryEl.textContent = item.summary || '';
    }

    if (timestamp) {
      timestamp.textContent = item.time;
    }
  }

  function nextNews() {
    const items = getFilteredItems();
    currentIndex = (currentIndex + 1) % items.length;
    renderCurrentNews();
  }

  function prevNews() {
    const items = getFilteredItems();
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    renderCurrentNews();
  }

  function startRotation() {
    stopRotation();
    tickerInterval = setInterval(() => {
      if (!isPaused) {
        nextNews();
      }
    }, 7000);
  }

  function stopRotation() {
    if (tickerInterval) {
      clearInterval(tickerInterval);
      tickerInterval = null;
    }
  }

  // Controles de usuario
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nextNews();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prevNews();
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? '▶' : '⏸';
      pauseBtn.title = isPaused ? 'Reanudar rotación' : 'Pausar rotación';
      showToast(isPaused ? 'Carrusel de noticias pausado' : 'Carrusel de noticias reanudado');
    });
  }

  // Pausar en hover para facilitar lectura
  container.addEventListener('mouseenter', () => {
    isPaused = true;
  });

  container.addEventListener('mouseleave', () => {
    if (pauseBtn && pauseBtn.textContent === '⏸') {
      isPaused = false;
    }
  });

  // Filtros de categoría
  catFilterBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      catFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-cat') || 'all';
      currentIndex = 0;
      renderCurrentNews();
    });
  });

  // Inicialización inmediata
  window.__renderCurrentNews = renderCurrentNews;
  renderCurrentNews();
  startRotation();

  // Noticias reales en vivo (RSS) y refresco cada 15 minutos
  fetchLiveNews();
  setInterval(fetchLiveNews, 15 * 60 * 1000);
}

// ==========================================================================
// 10. GESTIÓN DIRECTA DE WIDGETS: OCULTAR Y AÑADIR
// ==========================================================================

function initWidgetHideAndManageButtons() {
  // Botones de ocultar (✕) en cada tarjeta
  const hideButtons = document.querySelectorAll('.widget-hide-btn');
  hideButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const widgetKey = btn.getAttribute('data-widget-key');
      if (!widgetKey) return;

      const card = document.querySelector(`.compact-widget-card[data-widget-key="${widgetKey}"]`);
      if (card) {
        card.style.display = 'none';
      }

      localStorage.setItem(`attlon_widget_${widgetKey}`, 'false');

      const toggle = document.querySelector(`input#toggleWidget${widgetKey.charAt(0).toUpperCase() + widgetKey.slice(1)}`);
      if (toggle) toggle.checked = false;

      showToast('Widget ocultado. Puedes volver a añadirlo desde "+ Añadir Widget" o Ajustes.');
    });
  });

  // Botón "+ Añadir / Gestionar Widgets" en el propio dock
  const dockManageBtn = document.getElementById('dockManageWidgetsBtn');
  if (dockManageBtn) {
    dockManageBtn.addEventListener('click', () => {
      const settingsBtn = document.getElementById('settingsBtn');
      if (settingsBtn) settingsBtn.click();
      showToast('Selecciona los widgets que deseas activar en el panel.');
    });
  }
}

// ==========================================================================
// 10.B NAVEGACIÓN Y ENLACES DIRECTOS EN WIDGETS (CLIC-THROUGH OFICIAL)
// ==========================================================================

let isDraggingWidget = false;
let widgetPointerDownPos = null;

function initWidgetClickthroughs() {
  // 1. Clima en Barra Superior (redirige a la previsión oficial en MSN El Tiempo)
  const topWeather = document.getElementById('topWeatherWidget');
  if (topWeather) {
    topWeather.style.cursor = 'pointer';
    topWeather.title = 'Haz clic para ver el tiempo oficial en MSN El Tiempo';
    topWeather.addEventListener('click', (e) => {
      e.stopPropagation();
      const url = (currentWeatherConfig && currentWeatherConfig.msnUrl)
        ? currentWeatherConfig.msnUrl
        : 'https://www.msn.com/es-es/eltiempo';
      window.open(url, '_blank');
    });
  }

  // 2. Widget del Tiempo en el Dock (al pinchar en cualquier parte de la tarjeta)
  const weatherCard = document.getElementById('widgetCardWeather');
  if (weatherCard) {
    weatherCard.style.cursor = 'pointer';
    weatherCard.title = 'Clic para abrir MSN El Tiempo oficial (Usa ⌵ para cambiar ciudad)';
    weatherCard.addEventListener('click', (e) => {
      if (isDraggingWidget) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      // Ignorar si el usuario interactúa con el botón de ciudad, refresco, cierre o tirador
      if (e.target.closest('#weatherCityDropdownBtn') || e.target.closest('#weatherRefreshBtn') || e.target.closest('.widget-hide-btn') || e.target.closest('.widget-drag-handle')) {
        return;
      }
      const url = (currentWeatherConfig && currentWeatherConfig.msnUrl)
        ? currentWeatherConfig.msnUrl
        : 'https://www.msn.com/es-es/eltiempo';
      window.open(url, '_blank');
    });
  }

  // 3. Widget de Calidad del Aire en el Dock (redirige a la web oficial europea de calidad del aire)
  const airCard = document.getElementById('widgetCardAir');
  if (airCard) {
    airCard.style.cursor = 'pointer';
    airCard.title = 'Clic para abrir el Índice Oficial Europeo de Calidad del Aire (EEA)';
    airCard.addEventListener('click', (e) => {
      if (isDraggingWidget) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.target.closest('.widget-hide-btn') || e.target.closest('.widget-drag-handle')) return;
      window.open('https://airindex.eea.europa.eu/', '_blank');
    });
  }

  // 4. Widget de Divisas y Mercados en el Dock (redirige a MSN Dinero)
  const currencyCard = document.getElementById('widgetCardCurrency');
  if (currencyCard) {
    currencyCard.style.cursor = 'pointer';
    currencyCard.title = 'Clic para abrir cotizaciones oficiales en MSN Dinero';
    currencyCard.addEventListener('click', (e) => {
      if (isDraggingWidget) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.target.closest('.widget-hide-btn') || e.target.closest('.widget-drag-handle')) return;
      window.open('https://www.msn.com/es-es/dinero', '_blank');
    });
  }

  // Medidor de desplazamiento de ratón para suprimir clics accidentales si el usuario intentó arrastrar
  [weatherCard, airCard, currencyCard].forEach((card) => {
    if (!card) return;
    card.addEventListener('mousedown', (e) => {
      widgetPointerDownPos = { x: e.clientX, y: e.clientY };
    });
    card.addEventListener('mouseup', (e) => {
      if (widgetPointerDownPos) {
        const dist = Math.hypot(e.clientX - widgetPointerDownPos.x, e.clientY - widgetPointerDownPos.y);
        if (dist > 8) {
          isDraggingWidget = true;
          setTimeout(() => { isDraggingWidget = false; }, 300);
        }
      }
      widgetPointerDownPos = null;
    });
  });
}

// ==========================================================================
// 10.C DRAG & DROP Y REORDENACIÓN TOTAL DE WIDGETS EN TODAS DIRECCIONES
// ==========================================================================

// Cuadrícula tipo mosaico: cada tarjeta ocupa tantas filas de 2 px como mide su contenido,
// así las tarjetas bajas no dejan huecos debajo. El orden sigue siendo el del dock.
function initDockMasonry() {
  const dock = document.getElementById('compactWidgetsDock');
  if (!dock || typeof ResizeObserver === 'undefined') return;

  const ROW = 2;
  const GAP = 14;
  const fit = (el) => {
    const h = el.getBoundingClientRect().height;
    el.style.gridRowEnd = h ? 'span ' + Math.ceil((h + GAP) / ROW) : '';
  };
  const observer = new ResizeObserver(entries => entries.forEach(entry => fit(entry.target)));
  const observeAll = () => Array.from(dock.children).forEach(el => observer.observe(el));

  dock.classList.add('is-masonry');
  observeAll();
  // Tarjetas que se muestran/ocultan o se reordenan
  new MutationObserver(observeAll).observe(dock, { childList: true });
}

function initWidgetsDragAndDrop() {
  const dock = document.getElementById('compactWidgetsDock');
  if (!dock) return;

  // 1. Restaurar orden guardado en localStorage
  const savedOrder = localStorage.getItem('attlon_widgets_order');
  if (savedOrder) {
    try {
      const orderKeys = JSON.parse(savedOrder);
      if (Array.isArray(orderKeys)) {
        orderKeys.forEach((key) => {
          const card = dock.querySelector(`.compact-widget-card[data-widget-key="${key}"]`);
          if (card) {
            dock.appendChild(card);
          }
        });
      }
    } catch (err) {
      console.warn('Error restaurando orden de widgets:', err);
    }
  }

  // Los widgets fijados (data-pinned) van siempre al principio y no se arrastran
  const pinnedCards = Array.from(dock.querySelectorAll('.compact-widget-card[data-pinned]'));
  pinnedCards.reverse().forEach(card => dock.prepend(card));

  // 2. Configurar eventos de arrastre bidireccional en cada tarjeta
  const cards = dock.querySelectorAll('.compact-widget-card');
  let draggedCard = null;

  cards.forEach((card) => {
    const isPinned = card.hasAttribute('data-pinned');
    card.setAttribute('draggable', isPinned ? 'false' : 'true');

    // Dragstart
    card.addEventListener('dragstart', (e) => {
      // Ignorar si se hace clic en elementos interactivos que no sean el tirador
      if (e.target.closest('input') || e.target.closest('select') || e.target.closest('button')) {
        if (!e.target.classList.contains('widget-drag-handle')) {
          e.preventDefault();
          return;
        }
      }

      draggedCard = card;
      isDraggingWidget = true;
      e.dataTransfer.setData('text/plain', card.getAttribute('data-widget-key') || '');
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('dragging');
      dock.classList.add('is-reordering-widgets');

      if (e.dataTransfer.setDragImage) {
        try {
          e.dataTransfer.setDragImage(card, card.offsetWidth / 2, 25);
        } catch (_) {}
      }
    });

    // Dragover: detecta si se inserta a la izquierda o derecha de la tarjeta
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!draggedCard || draggedCard === card) return;

      const rect = card.getBoundingClientRect();
      const isLeftHalf = !isPinned && (e.clientX < rect.left + rect.width / 2);

      card.classList.toggle('drag-over-left', isLeftHalf);
      card.classList.toggle('drag-over-right', !isLeftHalf);
    });

    // Dragleave
    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over-left', 'drag-over-right');
    });

    // Drop: reordenación limpia en cuadrícula sin solapamiento
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over-left', 'drag-over-right');
      if (!draggedCard || draggedCard === card) return;

      const rect = card.getBoundingClientRect();
      const isLeftHalf = !isPinned && (e.clientX < rect.left + rect.width / 2);

      if (isLeftHalf) {
        dock.insertBefore(draggedCard, card);
      } else {
        dock.insertBefore(draggedCard, card.nextSibling);
      }

      // Guardar el nuevo orden persistente en localStorage
      const currentCards = dock.querySelectorAll('.compact-widget-card');
      const orderKeys = Array.from(currentCards)
        .map((c) => c.getAttribute('data-widget-key'))
        .filter(Boolean);
      localStorage.setItem('attlon_widgets_order', JSON.stringify(orderKeys));
      showToast('✓ Widget reordenado correctamente');
    });

    // Dragend
    card.addEventListener('dragend', () => {
      dock.classList.remove('is-reordering-widgets');
      dock.querySelectorAll('.compact-widget-card').forEach((c) => {
        c.classList.remove('dragging', 'drag-over-left', 'drag-over-right');
      });
      draggedCard = null;
      setTimeout(() => { isDraggingWidget = false; }, 300);
    });
  });
}

// ==========================================================================
// 10.D DRAG & DROP Y PERSONALIZACIÓN DE POSICIÓN DE NOTICIAS (SIN SOLAPAMIENTO)
// ==========================================================================

function initNewsDragAndDrop() {
  const container = document.getElementById('newsTickerContainer');
  const handle = document.getElementById('newsDragHandle');
  const stage = document.querySelector('.main-center-stage');
  const shortcutsRow = document.getElementById('shortcutsRow');
  const widgetsDock = document.getElementById('compactWidgetsDock');
  const searchWrapper = document.querySelector('.search-bar-wrapper');

  if (!container || !handle || !stage) return;

  let isDragging = false;
  let dropIndicator = null;
  let targetPosition = 'between';

  function getOrCreateIndicator() {
    let ind = document.getElementById('newsDropIndicator');
    if (!ind) {
      ind = document.createElement('div');
      ind.className = 'news-drop-indicator';
      ind.id = 'newsDropIndicator';
      ind.innerHTML = '<span>⠿ Soltar aquí la barra de noticias</span>';
    }
    return ind;
  }

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    isDragging = true;
    container.classList.add('is-dragging-news');
    dropIndicator = getOrCreateIndicator();
    stage.appendChild(dropIndicator);

    try {
      handle.setPointerCapture(e.pointerId);
    } catch {}
  });

  handle.addEventListener('pointermove', (e) => {
    if (!isDragging || !dropIndicator) return;
    e.preventDefault();

    const curY = e.clientY;
    const searchRect = searchWrapper ? searchWrapper.getBoundingClientRect() : { top: 120, bottom: 180 };
    const shortcutsRect = shortcutsRow ? shortcutsRow.getBoundingClientRect() : { top: 220, bottom: 320 };
    const dockRect = widgetsDock ? widgetsDock.getBoundingClientRect() : { top: 400, bottom: 600 };

    if (curY < searchRect.top + 20) {
      // 1. Barra superior
      targetPosition = 'top-bar';
      dropIndicator.style.order = '5';
      dropIndicator.innerHTML = '<span>↑ Barra Superior (Arriba del todo)</span>';
    } else if (curY < (shortcutsRect.top + shortcutsRect.height / 2)) {
      // 2. Sobre los marcadores (Entre buscador y marcadores)
      targetPosition = 'above-shortcuts';
      dropIndicator.style.order = '25';
      dropIndicator.innerHTML = '<span>⠿ Sobre los Marcadores (Ajuste automático de iconos)</span>';
    } else if (curY < (dockRect.top + dockRect.height / 2)) {
      // 3. Bajo marcadores (Entre marcadores y widgets)
      targetPosition = 'between';
      dropIndicator.style.order = '35';
      dropIndicator.innerHTML = '<span>⠿ Bajo los Marcadores (Entre iconos y widgets)</span>';
    } else {
      // 4. Bajo los widgets (Al fondo)
      targetPosition = 'below-widgets';
      dropIndicator.style.order = '55';
      dropIndicator.innerHTML = '<span>↓ Bajo los Widgets (Al fondo del escenario)</span>';
    }
  });

  function stopNewsDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    container.classList.remove('is-dragging-news');

    if (dropIndicator && dropIndicator.parentNode) {
      dropIndicator.parentNode.removeChild(dropIndicator);
    }
    dropIndicator = null;

    try {
      handle.releasePointerCapture(e.pointerId);
    } catch {}

    setNewsPosition(targetPosition);

    const labels = {
      'above-shortcuts': 'Sobre los marcadores (iconos ajustados)',
      'between': 'Bajo los marcadores',
      'below-widgets': 'Bajo los widgets',
      'top-bar': 'En la barra superior'
    };
    showToast(`✓ Noticias ubicadas: ${labels[targetPosition] || targetPosition}`);
  }

  handle.addEventListener('pointerup', stopNewsDrag);
  handle.addEventListener('pointercancel', stopNewsDrag);
}

// ==========================================================================
// 11. GESTOR DE MARCADORES (CRUD DINÁMICO)
// ==========================================================================

let userShortcuts = [];
let contextShortcutIndex = -1;

function initShortcutsManager() {
  const saved = localStorage.getItem('attlon_user_shortcuts');
  if (saved) {
    try {
      userShortcuts = JSON.parse(saved);
      const hasPayFit = userShortcuts.some(b => b.url && b.url.includes('payfit.com'));
      if (!hasPayFit) {
        userShortcuts.splice(2, 0, DEFAULT_BOOKMARKS.find(b => b.id === 'payfit'));
      }
      const hasYouTube = userShortcuts.some(b => b.url && b.url.includes('youtube.com'));
      if (!hasYouTube) {
        const yt = DEFAULT_BOOKMARKS.find(b => b.id === 'youtube');
        if (yt) userShortcuts.splice(3, 0, yt);
      }
      // Acceso a Cálculo de soportes: se añade una sola vez (si el usuario lo borra, no vuelve)
      if (localStorage.getItem('attlon_soportes_shortcut_added') !== 'true') {
        if (!userShortcuts.some(b => b.id === 'cottes-soportes')) {
          userShortcuts.unshift(DEFAULT_BOOKMARKS.find(b => b.id === 'cottes-soportes'));
        }
        localStorage.setItem('attlon_soportes_shortcut_added', 'true');
      }
      saveShortcuts();
    } catch {
      userShortcuts = [...DEFAULT_BOOKMARKS];
    }
  } else {
    userShortcuts = [...DEFAULT_BOOKMARKS];
  }

  renderShortcuts();
  initContextMenuHandlers();
  initShortcutModalHandlers();
}

function saveShortcuts() {
  localStorage.setItem('attlon_user_shortcuts', JSON.stringify(userShortcuts));
}

function renderShortcuts() {
  const row = document.getElementById('shortcutsRow');
  if (!row) return;

  const openInNewTab = localStorage.getItem('attlon_open_newtab') !== 'false';
  const targetAttr = openInNewTab ? '_blank' : '_self';

  row.innerHTML = '';

  userShortcuts.forEach((bm, index) => {
    const item = document.createElement('div');
    item.className = 'shortcut-item';
    item.dataset.index = index;
    item.setAttribute('draggable', 'true');
    let isDraggingShortcut = false;

    item.addEventListener('dragstart', (e) => {
      isDraggingShortcut = true;
      e.dataTransfer.setData('text/plain', String(index));
      e.dataTransfer.effectAllowed = 'move';
      if (e.dataTransfer.setDragImage) {
        try {
          e.dataTransfer.setDragImage(item, item.offsetWidth / 2, item.offsetHeight / 2);
        } catch (_) {}
      }
      item.classList.add('dragging');
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      item.classList.add('drag-over');
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('drag-over');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
      if (isNaN(fromIndex) || fromIndex === index) return;
      const moved = userShortcuts.splice(fromIndex, 1)[0];
      userShortcuts.splice(index, 0, moved);
      saveShortcuts();
      renderShortcuts();
      showToast('✓ Marcador reordenado');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      document.querySelectorAll('.shortcut-item').forEach(el => el.classList.remove('drag-over'));
      setTimeout(() => { isDraggingShortcut = false; }, 150);
    });

    const link = document.createElement('a');
    link.href = bm.url;
    link.target = targetAttr;
    link.addEventListener('click', (e) => {
      if (isDraggingShortcut) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
    link.style.display = 'flex';
    link.style.flexDirection = 'column';
    link.style.alignItems = 'center';
    link.style.textDecoration = 'none';
    link.style.gap = '8px';
    link.title = bm.fullName || bm.title;

    const tile = document.createElement('div');
    tile.className = 'shortcut-tile';
    tile.innerHTML = getShortcutIconHtml(bm);

    const label = document.createElement('span');
    label.className = 'shortcut-label';
    label.textContent = bm.title;

    link.appendChild(tile);
    link.appendChild(label);
    item.appendChild(link);

    const optBtn = document.createElement('button');
    optBtn.className = 'shortcut-options-btn';
    optBtn.title = 'Más opciones';
    optBtn.innerHTML = '•••';
    optBtn.addEventListener('mousedown', (e) => {
      e.stopPropagation();
    });
    optBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openContextMenu(e, index);
    });

    item.appendChild(optBtn);

    item.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      openContextMenu(e, index);
    });

    row.appendChild(item);
  });

  const addBtn = document.createElement('button');
  addBtn.className = 'shortcut-item add-shortcut-btn';
  addBtn.id = 'openAddShortcutBtn';
  addBtn.title = 'Agregar nuevo acceso directo a la página';

  addBtn.innerHTML = `
    <div class="shortcut-tile add-tile">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
      </svg>
    </div>
    <span class="shortcut-label">Agregar acc...</span>
  `;

  addBtn.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    addBtn.classList.add('drag-over');
  });

  addBtn.addEventListener('dragleave', () => {
    addBtn.classList.remove('drag-over');
  });

  addBtn.addEventListener('drop', (e) => {
    e.preventDefault();
    addBtn.classList.remove('drag-over');
    const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(fromIndex) || fromIndex < 0 || fromIndex >= userShortcuts.length) return;
    const moved = userShortcuts.splice(fromIndex, 1)[0];
    userShortcuts.push(moved);
    saveShortcuts();
    renderShortcuts();
    showToast('✓ Marcador movido al final');
  });

  addBtn.addEventListener('click', () => {
    openShortcutModal(-1);
  });

  row.appendChild(addBtn);
}

function openContextMenu(e, index) {
  contextShortcutIndex = index;
  const menu = document.getElementById('shortcutContextMenu');
  if (!menu) return;

  menu.classList.add('open');
  menu.setAttribute('aria-hidden', 'false');

  const x = Math.min(e.clientX, window.innerWidth - 230);
  const y = Math.min(e.clientY, window.innerHeight - 200);

  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
}

function closeContextMenu() {
  const menu = document.getElementById('shortcutContextMenu');
  if (menu) {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
  }
}

function initContextMenuHandlers() {
  const menu = document.getElementById('shortcutContextMenu');
  const renameBtn = document.getElementById('ctxRenameBtn');
  const removeBtn = document.getElementById('ctxRemoveBtn');
  const disableBtn = document.getElementById('ctxDisableBtn');
  const pinBtn = document.getElementById('ctxPinBtn');
  const taskbarBtn = document.getElementById('ctxTaskbarBtn');

  document.addEventListener('click', (e) => {
    if (menu && !menu.contains(e.target)) {
      closeContextMenu();
    }
  });

  if (renameBtn) {
    renameBtn.addEventListener('click', () => {
      closeContextMenu();
      if (contextShortcutIndex >= 0) {
        openShortcutModal(contextShortcutIndex);
      }
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      closeContextMenu();
      if (contextShortcutIndex >= 0 && contextShortcutIndex < userShortcuts.length) {
        const removed = userShortcuts.splice(contextShortcutIndex, 1)[0];
        saveShortcuts();
        renderShortcuts();
        showToast(`✓ Se ha quitado "${removed.title}".`);
      }
    });
  }

  if (disableBtn) {
    disableBtn.addEventListener('click', () => {
      closeContextMenu();
      showToast('Acceso directo temporalmente deshabilitado.');
    });
  }

  if (pinBtn) {
    pinBtn.addEventListener('click', () => {
      closeContextMenu();
      showToast('✓ Acceso directo anclado a la página principal.');
    });
  }

  if (taskbarBtn) {
    taskbarBtn.addEventListener('click', () => {
      closeContextMenu();
      showToast('Para anclar en Windows: Menú de Edge (...) > Más herramientas > Anclar a la barra de tareas');
    });
  }
}

function updateModalIconPreview() {
  const urlInput = document.getElementById('shortcutUrlInput');
  const preview = document.getElementById('shortcutModalIconPreview');
  const nameInput = document.getElementById('shortcutNameInput');
  if (!urlInput || !preview) return;

  const rawUrl = urlInput.value.trim();
  if (!rawUrl || rawUrl === 'https://') {
    preview.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#A0B2C6" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    return;
  }

  const domain = extractDomain(rawUrl);
  if (domain) {
    preview.innerHTML = getShortcutIconHtml({ url: rawUrl, title: domain });
    if (nameInput && (!nameInput.value || nameInput.dataset.autoFilled === 'true')) {
      const suggested = formatDomainAsTitle(domain);
      nameInput.value = suggested;
      nameInput.dataset.autoFilled = 'true';
    }
  }
}

function openShortcutModal(index) {
  const overlay = document.getElementById('shortcutModalOverlay');
  const titleEl = document.getElementById('shortcutModalTitle');
  const nameInput = document.getElementById('shortcutNameInput');
  const urlInput = document.getElementById('shortcutUrlInput');
  const indexInput = document.getElementById('editShortcutIndex');

  if (!overlay || !nameInput || !urlInput) return;

  indexInput.value = index;

  if (index >= 0 && index < userShortcuts.length) {
    titleEl.textContent = 'Cambiar nombre / Editar acceso';
    nameInput.value = userShortcuts[index].fullName || userShortcuts[index].title;
    urlInput.value = userShortcuts[index].url;
    nameInput.dataset.autoFilled = 'false';
  } else {
    titleEl.textContent = 'Agregar acceso directo';
    nameInput.value = '';
    urlInput.value = 'https://';
    nameInput.dataset.autoFilled = 'true';
  }

  updateModalIconPreview();
  overlay.classList.add('active');
  urlInput.focus();
}

function closeShortcutModal() {
  const overlay = document.getElementById('shortcutModalOverlay');
  if (overlay) overlay.classList.remove('active');
}

function initShortcutModalHandlers() {
  const form = document.getElementById('shortcutModalForm');
  const cancelBtn = document.getElementById('cancelShortcutModalBtn');
  const closeBtn = document.getElementById('closeShortcutModalBtn');
  const overlay = document.getElementById('shortcutModalOverlay');
  const urlInput = document.getElementById('shortcutUrlInput');
  const nameInput = document.getElementById('shortcutNameInput');

  if (cancelBtn) cancelBtn.addEventListener('click', closeShortcutModal);
  if (closeBtn) closeBtn.addEventListener('click', closeShortcutModal);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeShortcutModal();
    });
  }

  if (urlInput) {
    urlInput.addEventListener('input', updateModalIconPreview);
    urlInput.addEventListener('blur', updateModalIconPreview);
  }

  if (nameInput) {
    nameInput.addEventListener('input', () => {
      nameInput.dataset.autoFilled = 'false';
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const index = parseInt(document.getElementById('editShortcutIndex').value, 10);
      const name = document.getElementById('shortcutNameInput').value.trim();
      let url = document.getElementById('shortcutUrlInput').value.trim();

      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }

      if (index >= 0 && index < userShortcuts.length) {
        userShortcuts[index].title = name.length > 13 ? name.slice(0, 11) + '...' : name;
        userShortcuts[index].fullName = name;
        userShortcuts[index].url = url;
        showToast(`✓ Acceso directo actualizado.`);
      } else {
        userShortcuts.push({
          id: 'custom-' + Date.now(),
          title: name.length > 13 ? name.slice(0, 11) + '...' : name,
          fullName: name,
          url: url
        });
        showToast(`✓ Nuevo acceso directo agregado.`);
      }

      saveShortcuts();
      renderShortcuts();
      closeShortcutModal();
    });
  }
}

// ==========================================================================
// 9. VERSIÓN & VERIFICADOR DE ACTUALIZACIONES (CHROME WEB STORE)
// ==========================================================================

// Novedades de cada versión (se muestran una vez tras actualizar). Añadir aquí cada entrega
// y subir "version" en manifest.json, manifest-dynamic.json y package.json.
const RELEASE_NOTES = {
  '1.7.0': [
    'Nueva barra «Cottés Informa»: noticias de SharePoint, publicaciones de LinkedIn de Attlon y avisos importantes que siempre se muestran.',
    'Avisos meteorológicos de AEMET de tu zona en la pestaña y notificaciones de Windows de avisos, anuncios y noticias (Ajustes → Avisos y notificaciones).',
    '«Frase del día» en la esquina inferior derecha, con cambio continuo (rueda del ratón o clic para ver otra); las barras anchas se reordenan con ⠿.',
    'Nuevo widget «Velocidad en tubería»: 8 normas con DN y schedule, Ø manual y búsqueda del DN por velocidad máxima.',
    'Secciones de herramientas Ingeniería, Comercial, Services, CAE y General, configurables en Ajustes.',
    'Con «✎ Editar» puedes ocultar herramientas, cambiar su HTML o añadir las tuyas.',
    'El buscador encuentra herramientas y widgets; con la barra vacía muestra las recientes.',
    '☆ en cada herramienta para fijarla en accesos directos, y marca «Nuevo» en las añadidas.',
    'Widgets plegables (▾), «Copiar informe» (⧉) en los widgets PCI y copia de seguridad de tu configuración.'
  ]
};

function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff) return diff;
  }
  return 0;
}

function initVersionAndUpdates() {
  let currentVersion = '1.7.0';
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) {
    try {
      currentVersion = chrome.runtime.getManifest().version;
    } catch {
      currentVersion = '1.7.0';
    }
  }

  const versionBadge = document.getElementById('extensionVersionBadge');
  if (versionBadge) {
    versionBadge.textContent = `v${currentVersion}`;
  }

  const notesBtn = document.getElementById('showReleaseNotesBtn');
  if (notesBtn) {
    notesBtn.addEventListener('click', () => showReleaseNotes(currentVersion, null));
  }

  // Aviso «Novedades» la primera vez que se abre la página tras una actualización.
  // Sin versión guardada: si ya había datos del usuario es una actualización desde ≤ 1.6.0;
  // si no, es una instalación nueva y no se muestra nada.
  const lastSeen = localStorage.getItem('attlon_last_seen_version');
  const hadData = localStorage.getItem('attlon_user_shortcuts') !== null;
  localStorage.setItem('attlon_last_seen_version', currentVersion);

  if (lastSeen ? compareVersions(currentVersion, lastSeen) > 0 : hadData) {
    showReleaseNotes(currentVersion, lastSeen || '0');
  }
}

// Muestra las novedades de las versiones posteriores a «since» (o solo la actual si es null)
function showReleaseNotes(currentVersion, since) {
  const versions = Object.keys(RELEASE_NOTES)
    .filter(v => compareVersions(v, currentVersion) <= 0 && (since === null ? v === currentVersion : compareVersions(v, since) > 0))
    .sort((a, b) => compareVersions(b, a))
    .slice(0, 3);
  if (!versions.length) {
    showToast(`Attlon Workspace v${currentVersion}`);
    return;
  }

  document.querySelectorAll('.release-notes').forEach(el => el.remove());
  const box = document.createElement('section');
  box.className = 'release-notes';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Novedades de Attlon Workspace');

  const head = document.createElement('div');
  head.className = 'release-notes-head';
  const title = document.createElement('strong');
  title.textContent = since === null ? `Novedades de la v${currentVersion}` : `Attlon actualizado a v${currentVersion}`;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'release-notes-close';
  close.textContent = '✕';
  close.title = 'Cerrar';
  head.append(title, close);
  box.appendChild(head);

  versions.forEach((v) => {
    if (versions.length > 1) {
      const label = document.createElement('div');
      label.className = 'release-notes-version';
      label.textContent = 'v' + v;
      box.appendChild(label);
    }
    const list = document.createElement('ul');
    RELEASE_NOTES[v].forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    });
    box.appendChild(list);
  });

  const foot = document.createElement('div');
  foot.className = 'release-notes-foot';
  const keep = document.createElement('span');
  keep.textContent = 'Tus accesos directos, widgets y herramientas se conservan.';
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'release-notes-ok';
  ok.textContent = 'Entendido';
  foot.append(keep, ok);
  box.appendChild(foot);

  const dismiss = () => box.remove();
  close.addEventListener('click', dismiss);
  ok.addEventListener('click', dismiss);
  document.body.appendChild(box);
}

// ==========================================================================
// 10. PANEL DE CONFIGURACIÓN DE PÁGINA
// ==========================================================================

function initPageConfiguration() {
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsDrawer = document.getElementById('settingsDrawer');
  const settingsOverlay = document.getElementById('settingsOverlay');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');

  function openSettings() {
    settingsDrawer.classList.add('open');
    settingsOverlay.classList.add('active');
    settingsDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeSettings() {
    settingsDrawer.classList.remove('open');
    settingsOverlay.classList.remove('active');
    settingsDrawer.setAttribute('aria-hidden', 'true');
  }

  if (settingsBtn && settingsDrawer && settingsOverlay) {
    settingsBtn.addEventListener('click', openSettings);
    if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', closeSettings);
    settingsOverlay.addEventListener('click', closeSettings);
  }

  // 1. Abrir en nueva pestaña
  const newTabToggle = document.getElementById('newTabToggle');
  const savedNewTab = localStorage.getItem('attlon_open_newtab');
  if (newTabToggle) {
    if (savedNewTab !== null) {
      newTabToggle.checked = savedNewTab === 'true';
    }
    newTabToggle.addEventListener('change', () => {
      const isChecked = newTabToggle.checked;
      localStorage.setItem('attlon_open_newtab', String(isChecked));
      renderShortcuts();
      showToast(isChecked ? 'Enlaces configurados para abrir en nueva pestaña' : 'Enlaces configurados para abrir en la misma pestaña');
    });
  }

  // 2. Conmutador de la Barra Dinámica de Noticias PCI y España
  const toggleNewsTicker = document.getElementById('toggleNewsTicker');
  const newsTickerContainer = document.getElementById('newsTickerContainer');
  if (toggleNewsTicker && newsTickerContainer) {
    const savedTicker = localStorage.getItem('attlon_show_news_ticker');
    if (savedTicker !== null) {
      const show = savedTicker === 'true';
      toggleNewsTicker.checked = show;
      newsTickerContainer.style.display = show ? 'flex' : 'none';
    }
    toggleNewsTicker.addEventListener('change', () => {
      const show = toggleNewsTicker.checked;
      localStorage.setItem('attlon_show_news_ticker', String(show));
      newsTickerContainer.style.display = show ? 'flex' : 'none';
    });
  }

  // 2.1 Conmutador de Detección Automática de Ubicación
  const toggleAutoLocation = document.getElementById('toggleAutoLocation');
  if (toggleAutoLocation) {
    const savedAuto = localStorage.getItem('attlon_auto_location');
    if (savedAuto !== null) {
      toggleAutoLocation.checked = savedAuto === 'true';
    }
    toggleAutoLocation.addEventListener('change', () => {
      const isAuto = toggleAutoLocation.checked;
      localStorage.setItem('attlon_auto_location', String(isAuto));
      if (isAuto) {
        detectUserLocation(true);
      } else {
        showToast('Detección automática desactivada.');
      }
    });
  }

  // 3. Conmutadores modulares para cada widget individual del dock
  const widgetsMap = [
    { toggleId: 'toggleWidgetWeather', cardId: 'widgetCardWeather', storageKey: 'attlon_widget_weather' },
    { toggleId: 'toggleWidgetAir', cardId: 'widgetCardAir', storageKey: 'attlon_widget_air' },
    { toggleId: 'toggleWidgetCurrency', cardId: 'widgetCardCurrency', storageKey: 'attlon_widget_currency' },
    { toggleId: 'toggleWidgetTasks', cardId: 'widgetCardTasks', storageKey: 'attlon_widget_tasks', defaultOn: false },
    { toggleId: 'toggleWidgetHydraulic', cardId: 'widgetCardHydraulic', storageKey: 'attlon_widget_hydraulic' },
    { toggleId: 'toggleWidgetConverter', cardId: 'widgetCardConverter', storageKey: 'attlon_widget_converter' },
    { toggleId: 'toggleWidgetBulb', cardId: 'widgetCardBulb', storageKey: 'attlon_widget_bulb' },
    { toggleId: 'toggleWidgetFriction', cardId: 'widgetCardFriction', storageKey: 'attlon_widget_friction' },
    { toggleId: 'toggleWidgetSprinklerDesign', cardId: 'widgetCardSprinklerDesign', storageKey: 'attlon_widget_sprinklerDesign' },
    { toggleId: 'toggleWidgetPump', cardId: 'widgetCardPump', storageKey: 'attlon_widget_pump' },
    { toggleId: 'toggleWidgetDetection', cardId: 'widgetCardDetection', storageKey: 'attlon_widget_detection' },
    { toggleId: 'toggleWidgetGas', cardId: 'widgetCardGas', storageKey: 'attlon_widget_gas' },
    { toggleId: 'toggleWidgetSignage', cardId: 'widgetCardSignage', storageKey: 'attlon_widget_signage' },
    { toggleId: 'toggleWidgetFireClass', cardId: 'widgetCardFireClass', storageKey: 'attlon_widget_fireClass' },
    { toggleId: 'toggleWidgetCoverage', cardId: 'widgetCardCoverage', storageKey: 'attlon_widget_coverage' },
    { toggleId: 'toggleWidgetPipeVelocity', cardId: 'widgetCardPipeVelocity', storageKey: 'attlon_widget_pipeVelocity' },
    { toggleId: 'toggleWidgetQuote', cardId: 'widgetCardQuote', storageKey: 'attlon_widget_quote' },
    { toggleId: 'toggleWidgetAnnouncements', cardId: 'widgetCardAnnouncements', storageKey: 'attlon_widget_announcements' }
  ];

  widgetsMap.forEach(({ toggleId, cardId, storageKey, defaultOn = true }) => {
    const toggle = document.getElementById(toggleId);
    const card = document.getElementById(cardId);
    if (!toggle || !card) return;

    // Sin preferencia guardada se aplica el valor por defecto del widget
    const saved = localStorage.getItem(storageKey);
    const show = saved === null ? defaultOn : saved === 'true';
    toggle.checked = show;
    card.style.display = show ? 'flex' : 'none';

    toggle.addEventListener('change', () => {
      const show = toggle.checked;
      localStorage.setItem(storageKey, String(show));
      card.style.display = show ? 'flex' : 'none';
    });
  });

  // 3.1 Botón de restauración rápida de todos los widgets del dock
  const restoreAllBtn = document.getElementById('btnRestoreAllWidgets');
  if (restoreAllBtn) {
    restoreAllBtn.addEventListener('click', () => {
      widgetsMap.forEach(({ toggleId, cardId, storageKey }) => {
        const toggle = document.getElementById(toggleId);
        const card = document.getElementById(cardId);
        if (toggle) toggle.checked = true;
        if (card) card.style.display = 'flex';
        localStorage.setItem(storageKey, 'true');
      });
      showToast('✓ Todos los widgets del dock han sido restaurados y activados.');
    });
  }

  // 3. Restablecer favoritos predeterminados de Attlon
  const resetBtn = document.getElementById('resetBookmarksBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      userShortcuts = [...DEFAULT_BOOKMARKS];
      saveShortcuts();
      renderShortcuts();
      showToast('✓ Marcadores de Attlon restablecidos (incluye PayFit).');
    });
  }

  // 4. Sincronizar marcadores nativos
  const syncBtn = document.getElementById('syncBookmarksAction');
  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      syncToNativeBookmarks(true);
    });
  }
}

// ==========================================================================
// 11. NAVEGACIÓN LATERAL (WAFFLE APP LAUNCHER)
// ==========================================================================

function initDrawerNavigation() {
  const waffleBtn = document.getElementById('waffleBtn');
  const sidebarDrawer = document.getElementById('sidebarDrawer');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');

  function openSidebar() {
    sidebarDrawer.classList.add('open');
    sidebarOverlay.classList.add('active');
    sidebarDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeSidebar() {
    sidebarDrawer.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    sidebarDrawer.setAttribute('aria-hidden', 'true');
  }

  if (waffleBtn && sidebarDrawer && sidebarOverlay) {
    waffleBtn.addEventListener('click', openSidebar);
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSidebar();
      closeContextMenu();
      closeShortcutModal();
      closeWeatherModal();
      const settingsDrawer = document.getElementById('settingsDrawer');
      const settingsOverlay = document.getElementById('settingsOverlay');
      if (settingsDrawer) settingsDrawer.classList.remove('open');
      if (settingsOverlay) settingsOverlay.classList.remove('active');
    }
  });
}

// ==========================================================================
// 12. BUSCADOR CENTRAL CONECTADO CON MICROSOFT COPILOT
// ==========================================================================

function initSearchAndCopilot() {
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const copilotBtn = document.getElementById('copilotBtn');

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (e) => {
      const query = searchInput.value.trim();
      if (!query) {
        e.preventDefault();
        return;
      }
      if (query.toLowerCase().startsWith('/copilot') || query.toLowerCase().startsWith('copilot:')) {
        e.preventDefault();
        const cleanQuery = query.replace(/^\/(copilot|ai)\s*/i, '').replace(/^copilot:\s*/i, '');
        window.location.href = `https://copilot.microsoft.com/?q=${encodeURIComponent(cleanQuery)}`;
      }
    });
  }

  if (copilotBtn && searchInput) {
    copilotBtn.addEventListener('click', (e) => {
      const query = searchInput.value.trim();
      if (query) {
        e.preventDefault();
        window.open(`https://copilot.microsoft.com/?q=${encodeURIComponent(query)}`, '_blank');
      }
    });
  }
}



// ==========================================================================
// 15. SINCRONIZACIÓN DE MARCADORES NATIVOS (CHROME.BOOKMARKS API)
// ==========================================================================

function syncToNativeBookmarks(userInitiated) {
  if (typeof chrome === 'undefined' || !chrome.bookmarks) {
    if (userInitiated) {
      showToast('Barra de favoritos activa al instalar la extensión.');
    }
    return;
  }

  const folderTitle = '⭐ Attlon Corporativo';

  chrome.bookmarks.getTree((tree) => {
    let bookmarkBarId = '1';

    if (tree && tree[0] && tree[0].children) {
      const barNode = tree[0].children.find(
        (c) => c.id === '1' || c.title.toLowerCase().includes('bar') || c.title.toLowerCase().includes('marcadores') || c.title.toLowerCase().includes('favoritos')
      );
      if (barNode) bookmarkBarId = barNode.id;
    }

    chrome.bookmarks.getChildren(bookmarkBarId, (children) => {
      const existingFolder = children ? children.find((c) => c.title === folderTitle) : null;

      if (existingFolder) {
        if (userInitiated) {
          showToast(`✓ Carpeta "${folderTitle}" ya está activa en tu barra de favoritos.`);
        }
      } else {
        chrome.bookmarks.create(
          {
            parentId: bookmarkBarId,
            title: folderTitle
          },
          (newFolder) => {
            userShortcuts.forEach((bm) => {
              chrome.bookmarks.create({
                parentId: newFolder.id,
                title: bm.fullName || bm.title,
                url: bm.url
              });
            });

            showToast(`✓ Sincronizados con éxito los accesos (incluye PayFit) en "${folderTitle}".`);
          }
        );
      }
    });
  });
}

// ==========================================================================
// 15. TOAST NOTIFIER
// ==========================================================================

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMessage');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// ==========================================================================
// 17. ACCESOS DIRECTOS DESDE LAS HERRAMIENTAS (☆ en cada herramienta · tools-launcher.js)
// ==========================================================================

function isShortcutPinned(id) {
  return userShortcuts.some(b => b && b.id === id);
}

// Añade o quita la herramienta de la fila de accesos directos. Devuelve si queda fijada.
function toggleToolShortcut(tool) {
  const index = userShortcuts.findIndex(b => b && (b.id === tool.id || b.url === tool.url));
  if (index >= 0) {
    userShortcuts.splice(index, 1);
    saveShortcuts();
    renderShortcuts();
    showToast(`«${tool.name}» quitada de accesos directos.`);
    return false;
  }
  userShortcuts.push({
    id: tool.id,
    title: tool.name.length > 13 ? tool.name.slice(0, 11) + '...' : tool.name,
    fullName: tool.name,
    url: tool.url,
    iconSvg: tool.iconHtml
  });
  saveShortcuts();
  renderShortcuts();
  showToast(`★ «${tool.name}» añadida a accesos directos.`);
  return true;
}

// ==========================================================================
// 18. BUSCADOR: HERRAMIENTAS, WIDGETS Y RECIENTES
// Al escribir en la barra se sugieren herramientas de las secciones y widgets del dock;
// con la barra vacía, las últimas herramientas abiertas. Enter sin selección busca en la web.
// ==========================================================================

function normalizeSearch(text) {
  return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function widgetCardTitle(card) {
  if (card.dataset.widgetKey === 'weather') return 'El Tiempo';
  const title = card.querySelector('.widget-title-static');
  return (title ? title.textContent : card.dataset.widgetKey || '').replace(/^[^\p{L}\d]+/u, '').trim();
}

function widgetCardBadge(card) {
  const badge = card.querySelector('.widget-header-actions > .badge-pill-formula');
  return badge ? badge.textContent.trim() : '';
}

// Muestra un widget (aunque estuviera oculto o plegado), lo centra en pantalla y lo resalta
function revealWidgetCard(card) {
  const key = card.dataset.widgetKey;
  if (card.style.display === 'none') {
    card.style.display = 'flex';
    localStorage.setItem(`attlon_widget_${key}`, 'true');
    const toggle = document.getElementById('toggleWidget' + key.charAt(0).toUpperCase() + key.slice(1));
    if (toggle) toggle.checked = true;
  }
  setWidgetCollapsed(card, false);
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.remove('widget-flash');
  void card.offsetWidth;
  card.classList.add('widget-flash');
  setTimeout(() => card.classList.remove('widget-flash'), 1800);
}

function initSearchSuggestions() {
  const wrapper = document.querySelector('.search-bar-wrapper');
  const input = document.getElementById('searchInput');
  if (!wrapper || !input) return;

  const panel = document.createElement('div');
  panel.className = 'search-suggest';
  panel.id = 'searchSuggest';
  panel.setAttribute('role', 'listbox');
  panel.hidden = true;
  wrapper.appendChild(panel);
  input.setAttribute('aria-controls', 'searchSuggest');

  let items = [];
  let active = -1;

  const close = () => {
    panel.hidden = true;
    items = [];
    active = -1;
  };

  const highlight = (index) => {
    active = index;
    panel.querySelectorAll('.search-suggest-item').forEach((el, i) => {
      el.classList.toggle('active', i === active);
      el.setAttribute('aria-selected', String(i === active));
    });
  };

  const activate = (item) => {
    close();
    if (item.type === 'tool') {
      input.value = '';
      if (window.CottesTools) window.CottesTools.openTool(item.hubId, item.id);
    } else {
      input.value = '';
      input.blur();
      revealWidgetCard(item.card);
    }
  };

  const render = (groups) => {
    panel.textContent = '';
    items = [];
    groups.forEach(({ title, entries }) => {
      if (!entries.length) return;
      const head = document.createElement('div');
      head.className = 'search-suggest-head';
      head.textContent = title;
      panel.appendChild(head);
      entries.forEach((entry) => {
        const index = items.length;
        items.push(entry);
        const el = document.createElement('div');
        el.className = 'search-suggest-item';
        el.setAttribute('role', 'option');
        const icon = document.createElement('span');
        icon.className = 'search-suggest-icon';
        icon.innerHTML = entry.iconHtml || '▦';
        const text = document.createElement('span');
        text.className = 'search-suggest-text';
        const name = document.createElement('span');
        name.className = 'search-suggest-name';
        name.textContent = entry.name;
        const meta = document.createElement('span');
        meta.className = 'search-suggest-meta';
        meta.textContent = entry.meta;
        text.append(name, meta);
        el.append(icon, text);
        el.addEventListener('mousedown', e => e.preventDefault());
        el.addEventListener('mouseenter', () => highlight(index));
        el.addEventListener('click', () => activate(entry));
        panel.appendChild(el);
      });
    });
    panel.hidden = !items.length;
    active = -1;
  };

  const toolEntry = t => ({
    type: 'tool',
    hubId: t.hubId,
    id: t.id,
    name: t.name,
    meta: [t.hubName, t.category].filter(Boolean).join(' · '),
    iconHtml: t.iconHtml
  });

  const update = async () => {
    const query = normalizeSearch(input.value.trim());
    const tools = window.CottesTools ? window.CottesTools.searchTools() : [];

    if (!query) {
      const recent = window.CottesTools ? await window.CottesTools.getRecentTools() : [];
      if (input.value.trim() || document.activeElement !== input) return;
      render([{ title: 'Herramientas recientes', entries: recent.slice(0, 5).map(toolEntry) }]);
      return;
    }
    if (query.length < 2) return close();

    const words = query.split(/\s+/);
    const matches = haystack => words.every(w => haystack.includes(w));

    const toolHits = tools
      .filter(t => matches(normalizeSearch([t.name, t.description, t.category, t.hubName].join(' '))))
      .slice(0, 6)
      .map(toolEntry);

    const widgetHits = Array.from(document.querySelectorAll('#compactWidgetsDock .compact-widget-card[data-widget-key]'))
      .map(card => ({ card, name: widgetCardTitle(card), badge: widgetCardBadge(card) }))
      .filter(w => matches(normalizeSearch(w.name + ' ' + w.badge + ' ' + w.card.dataset.widgetKey)))
      .slice(0, 4)
      .map(w => ({
        type: 'widget',
        card: w.card,
        name: w.name,
        meta: ['Widget', w.badge, w.card.style.display === 'none' ? 'oculto · se mostrará' : ''].filter(Boolean).join(' · '),
        iconHtml: '▦'
      }));

    render([
      { title: 'Herramientas', entries: toolHits },
      { title: 'Widgets', entries: widgetHits }
    ]);
  };

  input.addEventListener('input', update);
  input.addEventListener('focus', update);
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('keydown', (e) => {
    if (panel.hidden || !items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlight((active + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlight(active <= 0 ? items.length - 1 : active - 1);
    } else if (e.key === 'Escape') {
      close();
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      activate(items[active]);
    }
  });
}

// ==========================================================================
// 19. WIDGETS PLEGABLES Y «COPIAR INFORME» EN LOS WIDGETS PCI
// ==========================================================================

const PCI_REPORT_WIDGETS = ['hydraulic', 'converter', 'bulb', 'friction', 'pipeVelocity', 'sprinklerDesign', 'pump', 'detection', 'gas', 'signage', 'fireClass', 'coverage'];

function getCollapsedWidgets() {
  try {
    const list = JSON.parse(localStorage.getItem('attlon_widget_collapsed') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

function setWidgetCollapsed(card, collapsed) {
  const key = card.dataset.widgetKey;
  card.classList.toggle('is-collapsed', collapsed);
  const btn = card.querySelector('.widget-collapse-btn');
  if (btn) {
    btn.textContent = collapsed ? '▸' : '▾';
    btn.title = collapsed ? 'Desplegar widget' : 'Plegar widget';
    btn.setAttribute('aria-expanded', String(!collapsed));
  }
  const list = getCollapsedWidgets().filter(k => k !== key);
  if (collapsed) list.push(key);
  localStorage.setItem('attlon_widget_collapsed', JSON.stringify(list));
}

function addHeaderButton(card, className, text, title) {
  const actions = card.querySelector('.widget-header-actions');
  if (!actions) return null;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.textContent = text;
  btn.title = title;
  actions.insertBefore(btn, actions.querySelector('.widget-hide-btn'));
  return btn;
}

function initWidgetCollapseAndReports() {
  const collapsed = getCollapsedWidgets();

  document.querySelectorAll('#compactWidgetsDock .compact-widget-card[data-widget-key]').forEach((card) => {
    const key = card.dataset.widgetKey;

    if (PCI_REPORT_WIDGETS.includes(key)) {
      const copyBtn = addHeaderButton(card, 'widget-copy-btn', '⧉', 'Copiar informe (datos y resultados)');
      copyBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(widgetReportText(card));
          showToast('✓ Informe copiado: pégalo en tu memoria o correo.');
        } catch (err) {
          showToast('No se pudo copiar al portapapeles.');
        }
      });
    }

    const collapseBtn = addHeaderButton(card, 'widget-collapse-btn', '▾', 'Plegar widget');
    if (!collapseBtn) return;
    collapseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setWidgetCollapsed(card, !card.classList.contains('is-collapsed'));
    });
    if (collapsed.includes(key)) setWidgetCollapsed(card, true);
  });
}

// Texto del widget tal como se ve: entradas (valor actual), opción activa y resultados
function widgetReportText(card) {
  const lines = [];
  let line = [];
  const flush = () => {
    const text = line.join(' ').replace(/\s+/g, ' ').trim();
    if (text) lines.push(text);
    line = [];
  };
  const isChosen = el => el.classList.contains('active') || el.classList.contains('conv-tag') ||
    el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true';

  // inline: el padre es un flex en fila (sus hijos van en la misma línea aunque el navegador los trate como bloque)
  const walk = (node, inline) => {
    if (node.nodeType === Node.TEXT_NODE) {
      line.push(node.textContent);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.hidden) return;
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return;

    const tag = node.tagName.toLowerCase();
    if (tag === 'svg' || tag === 'script' || tag === 'style') return;
    if (tag === 'input') {
      if (!['file', 'checkbox', 'radio', 'button'].includes(node.type)) line.push(node.value || '—');
      return;
    }
    if (tag === 'select') {
      const option = node.options[node.selectedIndex];
      line.push(option ? option.text : '');
      return;
    }
    if (tag === 'button' && !isChosen(node)) return;

    const block = !inline && !style.display.startsWith('inline');
    const rowFlex = style.display.includes('flex') && !style.flexDirection.startsWith('column');
    if (block) flush();
    node.childNodes.forEach(child => walk(child, rowFlex));
    if (block) flush();
  };

  Array.from(card.children).filter(el => !el.classList.contains('widget-header')).forEach(el => walk(el, false));
  flush();

  // «Etiqueta:» + valor en la misma línea
  const merged = [];
  lines.forEach((text) => {
    if (merged.length && /:$/.test(merged[merged.length - 1])) merged[merged.length - 1] += ' ' + text;
    else merged.push(text);
  });

  const badge = widgetCardBadge(card);
  return [
    widgetCardTitle(card) + (badge ? ` (${badge})` : ''),
    ...merged,
    '',
    'Attlon Workspace · ' + new Date().toLocaleString('es-ES')
  ].join('\n');
}

// ==========================================================================
// 20. COPIA DE SEGURIDAD DE LA CONFIGURACIÓN (Ajustes)
// Exporta/importa preferencias de la página, secciones de herramientas y HTML propios.
// ==========================================================================

const BACKUP_STORAGE_KEYS = /^(cottes_hubs_config|cottes_recent_tools|cottes_tools_seen|cottes_news_seen|attlon_alert_settings|cottes_local_html_.+)$/;

function initConfigBackup() {
  const exportBtn = document.getElementById('exportConfigBtn');
  const importBtn = document.getElementById('importConfigBtn');
  const fileInput = document.getElementById('importConfigFile');
  if (!exportBtn || !importBtn || !fileInput) return;

  const hasStorage = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

  exportBtn.addEventListener('click', async () => {
    const local = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('attlon_')) local[key] = localStorage.getItem(key);
    }
    const all = hasStorage ? await new Promise(resolve => chrome.storage.local.get(null, items => resolve(items || {}))) : {};
    const storage = {};
    Object.keys(all).filter(k => BACKUP_STORAGE_KEYS.test(k)).forEach((k) => { storage[k] = all[k]; });

    const data = { app: 'attlon-workspace', version: 1, exportedAt: new Date().toISOString(), localStorage: local, storage };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `attlon-configuracion-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    showToast('✓ Configuración exportada.');
  });

  importBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;

    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (err) {
      showToast('El archivo no es una configuración válida.');
      return;
    }
    if (!data || data.app !== 'attlon-workspace' || typeof data.localStorage !== 'object') {
      showToast('El archivo no es una configuración de Attlon Workspace.');
      return;
    }
    if (!confirm('Se sustituirá tu configuración actual (widgets, accesos directos, secciones y herramientas propias). ¿Continuar?')) return;

    Object.entries(data.localStorage || {}).forEach(([key, value]) => {
      if (key.startsWith('attlon_') && typeof value === 'string') localStorage.setItem(key, value);
    });
    const storage = {};
    Object.entries(data.storage || {}).forEach(([key, value]) => {
      if (BACKUP_STORAGE_KEYS.test(key)) storage[key] = value;
    });
    if (hasStorage && Object.keys(storage).length) {
      await new Promise(resolve => chrome.storage.local.set(storage, () => resolve()));
    }
    showToast('✓ Configuración importada. Recargando…');
    setTimeout(() => location.reload(), 800);
  });
}

// ==========================================================================
// 21. FRASE DEL DÍA (texto en la esquina inferior derecha · clic para ver otra)
// ==========================================================================

const INSPIRATION_QUOTES = [
  { text: 'Si he visto más lejos es porque estoy sentado sobre los hombros de gigantes.', author: 'Isaac Newton' },
  { text: 'Dadme un punto de apoyo y moveré el mundo.', author: 'Arquímedes' },
  { text: 'La imaginación es más importante que el conocimiento.', author: 'Albert Einstein' },
  { text: 'El genio es un uno por ciento de inspiración y un noventa y nueve por ciento de transpiración.', author: 'Thomas A. Edison' },
  { text: 'Nada en la vida debe ser temido, solamente comprendido.', author: 'Marie Curie' },
  { text: 'La suerte favorece a la mente preparada.', author: 'Louis Pasteur' },
  { text: 'Todo hombre puede ser, si se lo propone, escultor de su propio cerebro.', author: 'Santiago Ramón y Cajal' },
  { text: 'Caminante, no hay camino, se hace camino al andar.', author: 'Antonio Machado' },
  { text: 'La diligencia es madre de la buena ventura.', author: 'Miguel de Cervantes' },
  { text: 'Cada uno es artífice de su ventura.', author: 'Miguel de Cervantes' },
  { text: 'Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.', author: 'Will Durant, sobre Aristóteles' },
  { text: 'Divide cada una de las dificultades en tantas partes como sea posible para resolverlas mejor.', author: 'René Descartes' },
  { text: 'Investigar es ver lo que todo el mundo ha visto y pensar lo que nadie ha pensado.', author: 'Albert Szent-Györgyi' },
  { text: 'El que no sabe lo que busca no entiende lo que encuentra.', author: 'Claude Bernard' },
  { text: 'La mejor forma de predecir el futuro es inventarlo.', author: 'Alan Kay' },
  { text: 'El único modo de hacer un gran trabajo es amar lo que haces.', author: 'Steve Jobs' },
  { text: 'Un viaje de mil millas comienza con un solo paso.', author: 'Lao-Tse' },
  { text: 'Si quieres ir rápido, ve solo; si quieres llegar lejos, ve acompañado.', author: 'Proverbio africano' },
  { text: 'Ninguno de nosotros es tan inteligente como todos nosotros.', author: 'Ken Blanchard' },
  { text: 'El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos.', author: 'Michael Jordan' },
  { text: 'La disciplina es el puente entre las metas y los logros.', author: 'Jim Rohn' },
  { text: 'La calidad nunca es un accidente; siempre es el resultado de un esfuerzo inteligente.', author: 'John Ruskin' },
  { text: 'El fuego es un buen servidor, pero un mal amo.', author: 'Proverbio' },
  { text: 'Más vale prevenir que curar.', author: 'Refranero español' },
  { text: 'Lo que sabemos es una gota de agua; lo que ignoramos es el océano.', author: 'Isaac Newton' },
  { text: 'Hablar es fácil. Enséñame el código.', author: 'Linus Torvalds' }
];

function initQuoteOfDay() {
  const textEl = document.getElementById('quoteText');
  const authorEl = document.getElementById('quoteAuthor');
  if (!textEl || !authorEl) return;

  // Una frase distinta cada día (la misma para todo el equipo ese día)
  const today = new Date();
  const dayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000);
  let index = dayNumber % INSPIRATION_QUOTES.length;

  const card = document.getElementById('widgetCardQuote');
  const render = () => {
    const quote = INSPIRATION_QUOTES[index];
    textEl.textContent = `«${quote.text}»`;
    authorEl.textContent = `— ${quote.author}`;
  };

  // Cambio con desplazamiento: la frase sale hacia arriba y la siguiente entra desde abajo
  let animating = false;
  const step = (delta) => {
    if (animating || !card) return;
    animating = true;
    card.classList.remove('quote-in');
    card.classList.add(delta > 0 ? 'quote-out-up' : 'quote-out-down');
    setTimeout(() => {
      index = (index + delta + INSPIRATION_QUOTES.length) % INSPIRATION_QUOTES.length;
      render();
      card.classList.remove('quote-out-up', 'quote-out-down');
      card.dataset.dir = delta > 0 ? 'up' : 'down';
      void card.offsetWidth;
      card.classList.add('quote-in');
      setTimeout(() => { animating = false; }, 450);
    }, 350);
  };

  // Desplazamiento continuo: cambia sola cada 10 min (en pausa con el ratón encima o la pestaña oculta)
  const AUTO_MS = 10 * 60 * 1000;
  let paused = false;
  setInterval(() => {
    if (!paused && document.visibilityState === 'visible' && card && card.style.display !== 'none') step(1);
  }, AUTO_MS);

  if (card) {
    card.addEventListener('click', () => step(1));
    card.addEventListener('mouseenter', () => { paused = true; });
    card.addEventListener('mouseleave', () => { paused = false; });
    // Rueda del ratón encima de la frase: pasa frases hacia delante o hacia atrás
    card.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) > 4) step(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }

  const hideBtn = document.getElementById('quoteHideBtn');
  if (hideBtn) {
    hideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      card.style.display = 'none';
      localStorage.setItem('attlon_widget_quote', 'false');
      const toggle = document.getElementById('toggleWidgetQuote');
      if (toggle) toggle.checked = false;
      showToast('Frase del día oculta. Puedes reactivarla en Ajustes → «Frase del día».');
    });
  }
  render();
}

// ==========================================================================
// 22. BARRAS ANCHAS REORDENABLES (Anuncios y secciones de herramientas)
// Se arrastran por su tirador ⠿; el orden se guarda en attlon_bars_order.
// ==========================================================================

function applyWideBarOrder() {
  const box = document.getElementById('cottesHubs');
  if (!box) return;
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('attlon_bars_order') || '[]');
  } catch (err) {
    saved = [];
  }
  // Sin orden guardado: primero los anuncios y después las secciones de herramientas
  const defaults = { announcements: 500 };
  const rank = (card, i) => {
    const pos = saved.indexOf(card.dataset.barKey);
    if (pos >= 0) return pos;
    return (defaults[card.dataset.barKey] || 1000) + i;
  };
  Array.from(box.children)
    .map((card, i) => ({ card, r: rank(card, i) }))
    .sort((a, b) => a.r - b.r)
    .forEach(({ card }) => box.appendChild(card));
}

function initWideBarsDragAndDrop() {
  const box = document.getElementById('cottesHubs');
  if (!box) return;
  let dragged = null;

  applyWideBarOrder();

  // Solo se arrastra desde el tirador, para no interferir con botones y campos
  box.addEventListener('mousedown', (e) => {
    const handle = e.target.closest('.bar-drag-handle');
    if (handle) handle.closest('.wide-bar').draggable = true;
  });
  document.addEventListener('mouseup', () => {
    box.querySelectorAll('.wide-bar[draggable="true"]').forEach((card) => {
      if (card !== dragged) card.draggable = false;
    });
  });

  box.addEventListener('dragstart', (e) => {
    const card = e.target.closest && e.target.closest('.wide-bar');
    if (!card || !card.draggable) return;
    dragged = card;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', card.dataset.barKey || '');
  });

  box.addEventListener('dragover', (e) => {
    if (!dragged) return;
    e.preventDefault();
    const target = e.target.closest('.wide-bar');
    if (!target || target === dragged) return;
    const rect = target.getBoundingClientRect();
    const before = e.clientY < rect.top + rect.height / 2;
    box.insertBefore(dragged, before ? target : target.nextSibling);
  });

  box.addEventListener('drop', e => e.preventDefault());

  box.addEventListener('dragend', () => {
    if (!dragged) return;
    dragged.classList.remove('dragging');
    dragged.draggable = false;
    dragged = null;
    const order = Array.from(box.children).map(c => c.dataset.barKey).filter(Boolean);
    localStorage.setItem('attlon_bars_order', JSON.stringify(order));
  });
}
