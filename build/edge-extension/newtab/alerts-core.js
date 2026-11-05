/**
 * newtab/alerts-core.js
 * Código común de la nueva pestaña (announcements.js, alerts.js) y del proceso en segundo plano
 * (background.js) para leer:
 * - Avisos meteorológicos oficiales de AEMET, publicados en Meteoalarm (feed Atom/CAP de España,
 *   sin clave). Sin DOMParser, porque el service worker no lo tiene.
 * - Noticias (páginas con PromotedState 2) y avisos fijados (anuncios.json) del sitio de SharePoint.
 *
 * Expone self.AttlonAlerts (vale para window y para el service worker).
 */

(function (global) {
  const SHAREPOINT_ORIGIN = 'https://cottesgroup.sharepoint.com/';
  const AEMET_FEED = 'https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-spain';
  const AEMET_PAGE = 'https://www.aemet.es/es/eltiempo/prediccion/avisos';

  // Claves compartidas en chrome.storage.local
  const KEYS = {
    settings: 'attlon_alert_settings',
    anncSite: 'attlon_annc_site_sync',
    aemetCache: 'cottes_aemet_cache',
    notified: 'cottes_notified',
    notifUrls: 'cottes_notif_urls'
  };

  const DEFAULT_SETTINGS = {
    aemetZones: 'Valencia',
    aemetMinNotify: 1, // 1 amarillo · 2 naranja · 3 rojo
    notifyAemet: true,
    notifyAnnouncements: true
  };

  const LEVELS = {
    yellow: { n: 1, name: 'amarillo' },
    orange: { n: 2, name: 'naranja' },
    red: { n: 3, name: 'rojo' }
  };

  // Fenómeno del título en inglés («Yellow Rain Warning…») → castellano
  const PHENOMENA = {
    'rain': 'lluvias',
    'rain-flood': 'lluvias e inundaciones',
    'flooding': 'inundaciones',
    'wind': 'viento',
    'thunderstorm': 'tormentas',
    'snow-ice': 'nieve y hielo',
    'snow': 'nieve',
    'fog': 'nieblas',
    'high-temperature': 'temperaturas máximas',
    'high temperature': 'temperaturas máximas',
    'low-temperature': 'temperaturas mínimas',
    'low temperature': 'temperaturas mínimas',
    'coastalevent': 'fenómenos costeros',
    'coastal event': 'fenómenos costeros',
    'forest-fire': 'riesgo de incendios',
    'forest fire': 'riesgo de incendios',
    'avalanches': 'aludes',
    'dust': 'polvo en suspensión'
  };

  function normalize(text) {
    return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  function decodeXml(text) {
    return String(text || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, '&').trim();
  }

  // ------------------------------------------------------------------------
  // AEMET (Meteoalarm)
  // ------------------------------------------------------------------------

  function parseAemetFeed(xml, now) {
    const time = now || Date.now();
    const items = [];
    const seen = new Set();

    String(xml || '').split(/<entry[\s>]/).slice(1).forEach((chunk) => {
      const tag = (name) => {
        const m = chunk.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
        return m ? decodeXml(m[1]) : '';
      };
      const title = tag('title');
      const area = tag('cap:areaDesc');
      const expires = Date.parse(tag('cap:expires'));
      if (!title || !area || !(expires > time)) return;

      const m = title.match(/^(yellow|orange|red)\s+(.+?)\s+warning/i);
      if (!m) return;
      const level = LEVELS[m[1].toLowerCase()];
      const key = m[2].toLowerCase();
      const phenomenon = PHENOMENA[key] || PHENOMENA[key.replace(/\s+/g, '-')] || key;

      const onset = Date.parse(tag('cap:onset')) || Date.parse(tag('cap:effective')) || null;
      const ident = tag('cap:identifier') || tag('id');
      const id = `${ident}|${area}`;
      if (seen.has(id)) return;
      seen.add(id);

      items.push({ id, area, level: level.n, levelName: level.name, phenomenon, onset, expires });
    });

    return items.sort((a, b) => b.level - a.level || (a.onset || 0) - (b.onset || 0));
  }

  // Zonas: lista separada por comas («Valencia, Castellón»); vacío o «España» = todas
  function filterAemetByZones(items, zonesText) {
    const zones = String(zonesText || '').split(',').map(normalize).filter(Boolean);
    if (!zones.length || zones.some(z => z === 'espana' || z === 'toda espana' || z === '*')) return items;
    return items.filter(it => zones.some(z => normalize(it.area).includes(z)));
  }

  async function fetchAemet() {
    const res = await fetch(AEMET_FEED, { cache: 'no-cache' });
    if (!res.ok) throw new Error('AEMET ' + res.status);
    return parseAemetFeed(await res.text());
  }

  function formatWhen(ts) {
    try {
      return new Date(ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }

  function aemetTitle(item) {
    return `Aviso ${item.levelName} por ${item.phenomenon}`;
  }

  function aemetPeriod(item) {
    const now = Date.now();
    if (item.onset && item.onset > now) return `De ${formatWhen(item.onset)} a ${formatWhen(item.expires)}`;
    return `Activo hasta ${formatWhen(item.expires)}`;
  }

  // ------------------------------------------------------------------------
  // SharePoint: noticias y anuncios.json
  // ------------------------------------------------------------------------

  function normalizeSite(raw) {
    const value = String(raw || '').trim().replace(/\/+$/, '');
    if (!value) return '';
    try {
      const url = new URL(value + '/');
      return url.href.startsWith(SHAREPOINT_ORIGIN) ? url.href.replace(/\/$/, '') : '';
    } catch (err) {
      return '';
    }
  }

  // GET con la sesión del usuario; redirect manual para detectar el login de Microsoft
  async function fetchJson(url) {
    const res = await fetch(url, {
      credentials: 'include',
      redirect: 'manual',
      cache: 'no-cache',
      headers: { Accept: 'application/json;odata=nometadata' }
    });
    if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) return { state: 'auth' };
    if (res.status === 404) return { state: 'missing' };
    if (!res.ok) return { state: 'offline' };
    try {
      return { state: 'ok', data: await res.json() };
    } catch (err) {
      return { state: 'auth' };
    }
  }

  const pagesListIds = new Map(); // sitio -> Id de la biblioteca «Páginas del sitio»

  // Noticias = páginas del sitio con PromotedState 2 (publicadas como noticia)
  async function fetchNews(site, max) {
    let listId = pagesListIds.get(site);
    if (!listId) {
      // Biblioteca de páginas (plantilla 119); su título depende del idioma del sitio
      const lists = await fetchJson(site + '/_api/web/lists?$select=Id&$filter=' + encodeURIComponent('BaseTemplate eq 119'));
      if (lists.state !== 'ok') return lists;
      const first = lists.data && Array.isArray(lists.data.value) && lists.data.value[0];
      if (!first) return { state: 'ok', items: [] };
      listId = first.Id;
      pagesListIds.set(site, listId);
    }

    const query = [
      '$select=Id,Title,Description,FileRef,FirstPublishedDate,BannerImageUrl',
      '$filter=' + encodeURIComponent('PromotedState eq 2'),
      '$orderby=' + encodeURIComponent('FirstPublishedDate desc'),
      '$top=' + (Number(max) || 6)
    ].join('&');
    const res = await fetchJson(`${site}/_api/web/lists(guid'${listId}')/items?${query}`);
    if (res.state !== 'ok') {
      if (res.state === 'missing') pagesListIds.delete(site);
      return res;
    }

    const origin = new URL(site).origin;
    const items = (res.data.value || []).filter(it => it && it.Title && it.FileRef).map(it => ({
      id: String(it.Id),
      title: String(it.Title),
      description: String(it.Description || ''),
      url: origin + encodeURI(it.FileRef),
      date: it.FirstPublishedDate || null,
      image: bannerUrl(it.BannerImageUrl, origin)
    }));
    return { state: 'ok', items };
  }

  function bannerUrl(field, origin) {
    const raw = field && typeof field === 'object' ? field.Url : field;
    if (!raw || typeof raw !== 'string') return '';
    try {
      const url = new URL(raw, origin);
      return url.href.startsWith(SHAREPOINT_ORIGIN) ? url.href : '';
    } catch (err) {
      return '';
    }
  }

  function pinnedFileUrl(site, file) {
    if (!site || !file) return '';
    try {
      return new URL(file, site + '/').href;
    } catch (err) {
      return '';
    }
  }

  // anuncios.json: { anuncios: [...avisos fijados], linkedin: [...publicaciones destacadas] }
  async function fetchPinned(site, file) {
    const url = pinnedFileUrl(site, file);
    if (!url) return { state: 'ok', items: [], linkedin: [] };
    // Parámetro único para que ni SharePoint ni el navegador devuelvan una copia antigua
    const res = await fetchJson(url + (url.includes('?') ? '&' : '?') + 'nocache=' + Date.now());
    if (res.state === 'missing') return { state: 'ok', items: [], linkedin: [] };
    if (res.state !== 'ok') return res;
    const list = res.data && Array.isArray(res.data.anuncios) ? res.data.anuncios : [];
    const items = list.filter(a => a && (a.titulo || a.texto)).map((a, i) => ({
      id: String(a.id || 'a' + i + '-' + (a.titulo || '')),
      title: String(a.titulo || ''),
      text: String(a.texto || ''),
      link: /^https:\/\//i.test(a.enlace || '') ? a.enlace : '',
      level: ['info', 'aviso', 'urgente'].includes(a.nivel) ? a.nivel : 'info',
      from: a.desde || '',
      to: a.hasta || ''
    }));

    // Publicaciones de LinkedIn de Attlon (enlace a la publicación, texto, fecha e imagen opcional)
    const posts = res.data && Array.isArray(res.data.linkedin) ? res.data.linkedin : [];
    const linkedin = posts
      .filter(p => p && /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(p.enlace || ''))
      .map(p => ({
        id: 'li-' + String(p.enlace).replace(/[?#].*$/, ''),
        title: String(p.texto || p.titulo || 'Publicación en LinkedIn'),
        url: p.enlace,
        date: p.fecha || null,
        image: /^https:\/\//i.test(p.imagen || '') ? p.imagen : '',
        source: 'linkedin'
      }));
    return { state: 'ok', items, linkedin };
  }

  // Publicaciones de LinkedIn desde un feed RSS/Atom (p. ej. generado con RSS.app a partir de
  // la página de empresa). Devuelve el mismo formato que la lista «linkedin» de anuncios.json.
  async function fetchFeedPosts(url) {
    if (!url || !/^https:\/\//i.test(url)) return [];
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error('Feed ' + res.status);
    const xml = await res.text();
    const blocks = xml.split(/<item[\s>]|<entry[\s>]/).slice(1);
    return blocks.map((chunk) => {
      const tag = (name) => {
        const m = chunk.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
        return m ? decodeXml(m[1]) : '';
      };
      const attr = (name, attrName) => {
        const m = chunk.match(new RegExp(`<${name}[^>]*\\s${attrName}="([^"]+)"`));
        return m ? decodeXml(m[1]) : '';
      };
      const link = tag('link') || attr('link', 'href');
      const text = (tag('description') || tag('title')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const date = tag('pubDate') || tag('published') || tag('updated');
      const image = attr('media:content', 'url') || attr('enclosure', 'url') || attr('media:thumbnail', 'url');
      if (!/^https:\/\//i.test(link) || !text) return null;
      return {
        id: 'li-' + link.replace(/[?#].*$/, ''),
        title: text.slice(0, 280),
        url: link,
        date: date ? new Date(date).toISOString() : null,
        image: /^https:\/\//i.test(image) ? image : '',
        source: 'linkedin'
      };
    }).filter(Boolean);
  }

  // Une publicaciones de varias fuentes sin repetir (misma publicación = mismo enlace)
  function mergePosts(a, b) {
    const out = [];
    const ids = new Set();
    (a || []).concat(b || []).forEach((p) => {
      if (p && !ids.has(p.id)) {
        ids.add(p.id);
        out.push(p);
      }
    });
    return out;
  }

  function activePinned(items) {
    const today = new Date().toISOString().slice(0, 10);
    return (items || []).filter(a => (!a.from || a.from <= today) && (!a.to || a.to >= today));
  }

  global.AttlonAlerts = {
    SHAREPOINT_ORIGIN,
    AEMET_PAGE,
    KEYS,
    DEFAULT_SETTINGS,
    normalizeSite,
    parseAemetFeed,
    filterAemetByZones,
    fetchAemet,
    aemetTitle,
    aemetPeriod,
    fetchJson,
    fetchNews,
    fetchPinned,
    fetchFeedPosts,
    mergePosts,
    activePinned
  };
})(self);
