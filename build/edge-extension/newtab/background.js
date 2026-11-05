/**
 * newtab/background.js
 * Proceso en segundo plano (service worker), aunque no haya ninguna pestaña abierta:
 * los avisos de anuncios.json cada minuto; AEMET, noticias y LinkedIn cada 5 minutos;
 * y todo al abrir una pestaña nueva.
 * - lee los avisos de AEMET de las zonas configuradas, los guarda para la nueva pestaña
 *   y notifica los nuevos desde el nivel elegido (amarillo, naranja o rojo);
 * - lee anuncios.json y las noticias del sitio de SharePoint y notifica los nuevos.
 * Al pulsar una notificación se abre el aviso, el anuncio o la noticia.
 *
 * La nueva pestaña también le envía lo que ha leído de SharePoint («attlon-annc-data»): así se
 * notifica al momento aunque Edge no deje al service worker usar la sesión de SharePoint.
 * El resultado de cada comprobación se guarda en cottes_bg_status (se ve en Ajustes).
 *
 * Usa config.js (ANNOUNCEMENTS_CONFIG) y alerts-core.js. Ajustes en chrome.storage.local
 * (los escribe la nueva pestaña: alerts.js y announcements.js).
 */

importScripts('config.js', 'alerts-core.js');

const A = self.AttlonAlerts;
const ALARM = 'attlon-alerts';
const PERIOD_MIN = 1; // avisos de anuncios.json
const SLOW_MS = 5 * 60 * 1000; // AEMET, noticias y LinkedIn
const NEWS_CACHE_KEY = 'cottes_news_cache'; // la misma caché que pinta la nueva pestaña
const MIN_GAP_MS = 45 * 1000; // entre comprobaciones pedidas por las pestañas
const ICON = chrome.runtime.getURL('assets/icons/icon128.png');

chrome.runtime.onInstalled.addListener(setup);
chrome.runtime.onStartup.addListener(setup);

function setup() {
  chrome.alarms.create(ALARM, { delayInMinutes: 1, periodInMinutes: PERIOD_MIN });
  checkAll();
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) checkAll();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return false;
  if (msg.type === 'attlon-check-alerts') {
    checkAll(true).finally(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === 'attlon-annc-data') {
    processAnnouncements(msg.site, { state: 'ok', items: msg.pinned || [], linkedin: msg.linkedin || [] },
      Array.isArray(msg.news) ? { state: 'ok', items: msg.news } : { state: 'skip' }, 'pestaña')
      .finally(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === 'attlon-test-notification') {
    notify('test-' + Date.now(), {
      title: 'Attlon · Notificaciones activadas',
      message: 'Así verás los avisos de AEMET y los anuncios de Cottés.',
      priority: 1
    }, '').then(() => sendResponse({ ok: true }));
    return true;
  }
  return false;
});

chrome.notifications.onClicked.addListener(async (id) => {
  const urls = (await chrome.storage.local.get(A.KEYS.notifUrls))[A.KEYS.notifUrls] || {};
  if (urls[id]) chrome.tabs.create({ url: urls[id] });
  chrome.notifications.clear(id);
  delete urls[id];
  await chrome.storage.local.set({ [A.KEYS.notifUrls]: urls });
});

let running = null;
let lastRun = 0;

function checkAll(fromTab) {
  if (running) return running;
  if (fromTab && Date.now() - lastRun < MIN_GAP_MS) return Promise.resolve();
  lastRun = Date.now();
  running = (async () => {
    const status = (await chrome.storage.local.get('cottes_bg_status')).cottes_bg_status || {};
    const now = Date.now();
    const slowDue = fromTab || !status.slowAt || now - status.slowAt >= SLOW_MS;
    const [aemet, annc] = await Promise.allSettled([
      slowDue ? checkAemet() : Promise.resolve(status.aemet),
      checkAnnouncements(slowDue)
    ]);
    const reason = r => (r.status === 'fulfilled' ? r.value || 'ok' : 'error: ' + (r.reason && r.reason.message || r.reason));
    const patch = { checkedAt: now, aemet: reason(aemet), annc: reason(annc) };
    if (slowDue) patch.slowAt = now;
    await setStatus(patch);
  })().finally(() => { running = null; });
  return running;
}

async function setStatus(patch) {
  const current = (await chrome.storage.local.get('cottes_bg_status')).cottes_bg_status || {};
  await chrome.storage.local.set({ cottes_bg_status: Object.assign(current, patch) });
}

async function getSettings() {
  const stored = (await chrome.storage.local.get(A.KEYS.settings))[A.KEYS.settings];
  return Object.assign({}, A.DEFAULT_SETTINGS, stored || {});
}

async function getNotified() {
  const stored = (await chrome.storage.local.get(A.KEYS.notified))[A.KEYS.notified];
  return Object.assign({ aemet: [], pinned: [], news: null, linkedin: null }, stored || {});
}

async function saveNotified(notified) {
  // Se guardan solo los últimos identificadores de cada tipo
  ['aemet', 'pinned', 'news', 'linkedin'].forEach((k) => {
    if (Array.isArray(notified[k])) notified[k] = notified[k].slice(-300);
  });
  await chrome.storage.local.set({ [A.KEYS.notified]: notified });
}

async function notify(id, { title, message, priority, requireInteraction }, url) {
  try {
    await chrome.notifications.create(id, {
      type: 'basic',
      iconUrl: ICON,
      title,
      message,
      priority: priority || 0,
      requireInteraction: Boolean(requireInteraction)
    });
    if (url) {
      const urls = (await chrome.storage.local.get(A.KEYS.notifUrls))[A.KEYS.notifUrls] || {};
      urls[id] = url;
      const keys = Object.keys(urls);
      if (keys.length > 50) keys.slice(0, keys.length - 50).forEach(k => delete urls[k]);
      await chrome.storage.local.set({ [A.KEYS.notifUrls]: urls });
    }
  } catch (err) {
    console.warn('Notificación:', err);
  }
}

// ------------------------------------------------------------------------
// AEMET
// ------------------------------------------------------------------------

async function checkAemet() {
  const settings = await getSettings();
  const items = A.filterAemetByZones(await A.fetchAemet(), settings.aemetZones);
  await chrome.storage.local.set({ [A.KEYS.aemetCache]: { items, zones: settings.aemetZones, fetchedAt: Date.now() } });

  if (!settings.notifyAemet) return `ok (${items.length} avisos; notificaciones desactivadas)`;
  const notified = await getNotified();
  const fresh = items.filter(it => it.level >= settings.aemetMinNotify && !notified.aemet.includes(it.id));
  if (!fresh.length) return `ok (${items.length} avisos en tus zonas)`;

  // Una notificación por nivel + fenómeno + periodo, con todas sus zonas
  const groups = new Map();
  fresh.forEach((it) => {
    const key = [it.level, it.phenomenon, it.onset, it.expires].join('|');
    if (!groups.has(key)) groups.set(key, Object.assign({}, it, { areas: [] }));
    groups.get(key).areas.push(it.area);
  });

  for (const g of groups.values()) {
    await notify('aemet-' + encodeURIComponent(g.id).slice(0, 80), {
      title: `${g.level === 3 ? '🔴' : g.level === 2 ? '🟠' : '🟡'} AEMET · ${A.aemetTitle(g)}`,
      message: `${g.areas.join(', ')}\n${A.aemetPeriod(g)}`,
      priority: g.level >= 2 ? 2 : 1,
      requireInteraction: g.level === 3
    }, A.AEMET_PAGE);
  }
  notified.aemet = notified.aemet.concat(fresh.map(it => it.id));
  await saveNotified(notified);
  return `ok (${items.length} avisos, ${fresh.length} notificados)`;
}

// ------------------------------------------------------------------------
// Anuncios (anuncios.json) y noticias de SharePoint
// ------------------------------------------------------------------------

// withNews: también noticias y LinkedIn (cada 5 min); si no, solo anuncios.json (cada minuto)
async function checkAnnouncements(withNews) {
  const config = typeof ANNOUNCEMENTS_CONFIG !== 'undefined' ? ANNOUNCEMENTS_CONFIG : {};
  const synced = (await chrome.storage.local.get(A.KEYS.anncSite))[A.KEYS.anncSite];
  const site = A.normalizeSite(synced) || A.normalizeSite(config.site);
  if (!site) return 'sin sitio configurado';

  const [pinned, news, feed] = await Promise.all([
    A.fetchPinned(site, config.pinnedFile).catch(() => ({ state: 'offline' })),
    withNews ? A.fetchNews(site, config.maxNews).catch(() => ({ state: 'offline' })) : { state: 'skip' },
    withNews ? A.fetchFeedPosts(config.linkedinFeed).catch(() => []) : []
  ]);
  if (pinned.state === 'ok') {
    if (feed.length) pinned.linkedin = A.mergePosts(pinned.linkedin, feed);
    await sharePinnedWithTabs(site, pinned.items, withNews ? pinned.linkedin : null);
  }
  return processAnnouncements(site, pinned, news, 'segundo plano');
}

// Los avisos leídos aquí se guardan en la caché de la nueva pestaña: las pestañas abiertas
// la escuchan y se actualizan al momento
async function sharePinnedWithTabs(site, pinnedItems, linkedin) {
  const cache = (await chrome.storage.local.get(NEWS_CACHE_KEY))[NEWS_CACHE_KEY];
  if (cache && cache.site !== site) return;
  const base = cache || { site, news: [], linkedin: [], fetchedAt: 0 };
  const same = JSON.stringify(base.pinned || []) === JSON.stringify(pinnedItems) &&
    (!linkedin || JSON.stringify(base.linkedin || []) === JSON.stringify(linkedin));
  if (same) return;
  const next = Object.assign({}, base, { pinned: pinnedItems });
  if (linkedin) next.linkedin = linkedin;
  await chrome.storage.local.set({ [NEWS_CACHE_KEY]: next });
}

// Notifica lo nuevo de anuncios.json, noticias y LinkedIn (datos leídos aquí o enviados por la pestaña)
async function processAnnouncements(site, pinned, news, source) {
  const settings = await getSettings();
  const notified = await getNotified();
  let count = 0;

  // Avisos fijados vigentes: se notifican siempre (también la primera vez)
  if (pinned.state === 'ok') {
    const fresh = A.activePinned(pinned.items).filter(a => !notified.pinned.includes(a.id));
    if (settings.notifyAnnouncements) {
      for (const a of fresh) {
        count++;
        await notify('annc-' + encodeURIComponent(a.id).slice(0, 80), {
          title: `${a.level === 'urgente' ? '🚨' : a.level === 'aviso' ? '⚠️' : '📌'} Cottés Informa · ${a.title || 'Aviso'}`,
          message: a.text || '',
          priority: a.level === 'urgente' ? 2 : 1,
          requireInteraction: a.level === 'urgente'
        }, a.link || site);
      }
    }
    notified.pinned = notified.pinned.concat(fresh.map(a => a.id));

    // Publicaciones de LinkedIn: la primera vez solo se anotan
    const posts = pinned.linkedin || [];
    if (!Array.isArray(notified.linkedin)) {
      notified.linkedin = posts.map(p => p.id);
    } else {
      const freshPosts = posts.filter(p => !notified.linkedin.includes(p.id));
      if (settings.notifyAnnouncements) {
        for (const p of freshPosts.slice(0, 2)) {
          count++;
          await notify('li-' + Date.now() + Math.random().toString(36).slice(2, 6), {
            title: '💼 Attlon en LinkedIn · Nueva publicación',
            message: p.title.slice(0, 180),
            priority: 0
          }, p.url);
        }
      }
      notified.linkedin = notified.linkedin.concat(freshPosts.map(p => p.id));
    }
  }

  // Noticias: la primera vez solo se anotan las ya publicadas, sin notificar
  if (news.state === 'ok') {
    if (!Array.isArray(notified.news)) {
      notified.news = news.items.map(n => n.id);
    } else {
      const fresh = news.items.filter(n => !notified.news.includes(n.id));
      if (settings.notifyAnnouncements) {
        for (const n of fresh.slice(0, 3)) {
          count++;
          await notify('news-' + n.id, {
            title: '📰 Cottés Informa · Nueva noticia',
            message: n.title,
            priority: 1
          }, n.url);
        }
      }
      notified.news = notified.news.concat(fresh.map(n => n.id));
    }
  }

  await saveNotified(notified);
  const summary = `${pinned.state === 'ok' ? 'ok' : 'anuncios.json: ' + pinned.state} · noticias: ${news.state} · ${count} notificados (${source})`;
  await setStatus({ annc: summary, anncAt: Date.now() });
  return summary;
}
