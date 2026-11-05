/**
 * newtab/announcements.js
 * Barra «Cottés Informa» de la nueva pestaña (noticias de SharePoint + publicaciones de LinkedIn).
 *
 * 1. Noticias: lee con la sesión de Microsoft 365 del usuario las últimas «Publicaciones de noticias»
 *    del sitio de SharePoint configurado (biblioteca de páginas del sitio, PromotedState = 2).
 *    Cada usuario solo ve las que SharePoint le deja ver.
 * 2. Avisos fijados: lee anuncios.json del mismo sitio (título, texto, enlace, nivel y fechas).
 *    Se muestran en su propia franja, encima de las barras, siempre que estén vigentes: no se
 *    pueden cerrar ni dependen de que el usuario tenga activada la barra de anuncios.
 * 2b. Publicaciones de LinkedIn de Attlon: las que se listan en anuncios.json («linkedin»), mezcladas
 *    con las noticias por fecha. LinkedIn no permite leer las publicaciones de una página sin una
 *    aplicación aprobada por LinkedIn, así que se destacan a mano (basta con pegar el enlace).
 * 3. Marca «Nuevo» en las noticias de los últimos 14 días que el usuario aún no ha abierto.
 * 4. Guarda la última lista en chrome.storage.local para mostrarla sin conexión.
 *
 * Depende de config.js (ANNOUNCEMENTS_CONFIG) y alerts-core.js (lectura de SharePoint, compartida
 * con background.js). El sitio se puede cambiar en Ajustes (localStorage attlon_annc_site, copiado
 * en chrome.storage.local para que lo use también el proceso en segundo plano).
 */

(function () {
  const A = self.AttlonAlerts;
  const SHAREPOINT_ORIGIN = A.SHAREPOINT_ORIGIN;
  const CACHE_KEY = 'cottes_news_cache';
  const SEEN_KEY = 'cottes_news_seen';
  const SITE_KEY = 'attlon_annc_site';
  const NEW_DAYS = 14;
  const REFRESH_MS = 5 * 60 * 1000; // noticias y LinkedIn
  const PINNED_MS = 30 * 1000; // avisos de anuncios.json con la pestaña visible
  const MAX_IMAGE_BYTES = 1024 * 1024;
  const MAX_LINKEDIN = 4;
  const HIDDEN_KEY = 'attlon_info_hidden'; // noticias y publicaciones cerradas por el usuario

  const CONFIG = typeof ANNOUNCEMENTS_CONFIG !== 'undefined' ? ANNOUNCEMENTS_CONFIG : { site: '', pinnedFile: '', maxNews: 6 };

  let els = {};
  let lastState = null;
  let loading = null;
  const imageUrls = new Map(); // URL de SharePoint -> blob: (las imágenes de SharePoint necesitan la sesión)

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    els = {
      card: document.getElementById('widgetCardAnnouncements'),
      pinned: document.getElementById('anncPinned'),
      status: document.getElementById('anncStatus'),
      list: document.getElementById('anncList'),
      loginBtn: document.getElementById('anncLoginBtn'),
      allBtn: document.getElementById('anncAllBtn'),
      linkedinBtn: document.getElementById('anncLinkedinBtn'),
      siteInput: document.getElementById('anncSiteInput'),
      siteSave: document.getElementById('anncSiteSaveBtn'),
      siteMsg: document.getElementById('anncSiteMsg')
    };
    initSettings();
    if (!els.card) return;

    els.allBtn.addEventListener('click', () => openTab(newsPageUrl()));
    els.loginBtn.addEventListener('click', () => openTab(siteUrl()));
    if (els.linkedinBtn) {
      els.linkedinBtn.hidden = !CONFIG.linkedinPage;
      els.linkedinBtn.addEventListener('click', () => openTab(CONFIG.linkedinPage));
    }

    refresh();
    setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, REFRESH_MS);
    setInterval(() => { if (document.visibilityState === 'visible') refreshPinned(); }, PINNED_MS);
    // Al volver a la pestaña: avisos siempre; todo si la última carga falló
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (lastState !== 'ok') refresh();
      else refreshPinned();
    });

    // Lo que actualice otra pestaña o el proceso en segundo plano se ve aquí al momento
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        const next = area === 'local' && changes[CACHE_KEY] && changes[CACHE_KEY].newValue;
        if (next && next.site === siteUrl() && lastEntry) render(next, lastRenderState || 'ok');
      });
    }
  }

  // Solo anuncios.json (archivo pequeño): rápido y frecuente
  let pinnedLoading = null;
  function refreshPinned() {
    if (loading || pinnedLoading) return;
    pinnedLoading = (async () => {
      const site = siteUrl();
      if (!site) return;
      const res = await A.fetchPinned(site, CONFIG.pinnedFile).catch(() => ({ state: 'offline' }));
      if (res.state !== 'ok') return;
      const cache = (await storageGet(CACHE_KEY))[CACHE_KEY];
      const base = cache && cache.site === site ? cache : { site, news: [], linkedin: [], fetchedAt: 0 };
      const linkedin = A.mergePosts(res.linkedin, base.linkedin);
      if (JSON.stringify(base.pinned || []) === JSON.stringify(res.items) &&
          JSON.stringify(base.linkedin || []) === JSON.stringify(linkedin)) return;
      const entry = Object.assign({}, base, { pinned: res.items, linkedin });
      await storageSet({ [CACHE_KEY]: entry });
      render(entry, lastRenderState || 'ok');
      sendToBackground({ type: 'attlon-annc-data', site, pinned: res.items, linkedin, news: null });
    })().finally(() => { pinnedLoading = null; });
  }

  // ------------------------------------------------------------------------
  // Configuración del sitio
  // ------------------------------------------------------------------------

  const normalizeSite = A.normalizeSite;

  function siteUrl() {
    return normalizeSite(localStorage.getItem(SITE_KEY)) || normalizeSite(CONFIG.site);
  }

  function newsPageUrl() {
    const site = siteUrl();
    return site ? site + '/_layouts/15/news.aspx' : SHAREPOINT_ORIGIN;
  }

  // El proceso en segundo plano no puede leer localStorage: se le copia el sitio
  function syncSite() {
    return storageSet({ [A.KEYS.anncSite]: siteUrl() });
  }

  function initSettings() {
    syncSite();
    if (!els.siteInput || !els.siteSave) return;
    els.siteInput.value = siteUrl();
    els.siteInput.placeholder = CONFIG.site;
    els.siteSave.addEventListener('click', async () => {
      const raw = els.siteInput.value.trim();
      const site = normalizeSite(raw);
      if (raw && !site) {
        els.siteMsg.textContent = 'El sitio tiene que estar en ' + SHAREPOINT_ORIGIN;
        els.siteMsg.hidden = false;
        return;
      }
      els.siteMsg.hidden = true;
      if (!raw || site === normalizeSite(CONFIG.site)) localStorage.removeItem(SITE_KEY);
      else localStorage.setItem(SITE_KEY, site);
      els.siteInput.value = siteUrl();
      await syncSite();
      await storageRemove(CACHE_KEY);
      if (els.card) refresh();
      toast('✓ Sitio de anuncios actualizado.');
    });
  }

  // ------------------------------------------------------------------------
  // Carga
  // ------------------------------------------------------------------------

  function refresh() {
    if (!loading) loading = load().finally(() => { loading = null; });
    return loading;
  }

  async function load() {
    const site = siteUrl();
    const cache = (await storageGet(CACHE_KEY))[CACHE_KEY];
    if (cache && !lastState) render(cache, 'cached');
    else if (!cache) setStatus('Cargando anuncios…', 'info');

    if (!site) {
      lastState = 'nosite';
      setStatus('Configura el sitio de anuncios en Ajustes.', 'warn');
      return;
    }

    // Noticias y avisos se cargan por separado: si falla una, la otra se muestra igual
    const safe = promise => promise.catch((err) => {
      console.warn('Cottés Informa:', err);
      return { state: 'offline' };
    });
    const [news, pinned] = await Promise.all([
      safe(A.fetchNews(site, CONFIG.maxNews)),
      safe(A.fetchPinned(site, CONFIG.pinnedFile))
    ]);

    const sameSite = cache && cache.site === site;
    const pinnedItems = pinned.state === 'ok' ? pinned.items : (sameSite ? cache.pinned || [] : []);
    const feedPosts = await A.fetchFeedPosts(CONFIG.linkedinFeed).catch(() => []);
    const linkedin = A.mergePosts(pinned.state === 'ok' ? pinned.linkedin || [] : (sameSite ? cache.linkedin || [] : []), feedPosts);
    renderPinned(pinnedItems);

    // Lo leído se pasa al proceso en segundo plano para que notifique lo nuevo al momento
    if (pinned.state === 'ok' || news.state === 'ok') {
      sendToBackground({
        type: 'attlon-annc-data',
        site,
        pinned: pinned.state === 'ok' ? pinnedItems : [],
        linkedin: pinned.state === 'ok' ? linkedin : [],
        news: news.state === 'ok' ? news.items : null
      });
    }

    if (news.state === 'ok') {
      const entry = { site, news: news.items, pinned: pinnedItems, linkedin, fetchedAt: Date.now() };
      await storageSet({ [CACHE_KEY]: entry });
      await initSeen(entry.news.concat(entry.linkedin));
      lastState = 'ok';
      render(entry, 'ok');
      return;
    }

    lastState = news.state;
    if (sameSite) {
      const entry = Object.assign({}, cache, { pinned: pinnedItems, linkedin });
      if (pinned.state === 'ok') await storageSet({ [CACHE_KEY]: entry });
      render(entry, news.state);
    } else {
      const entry = { site, news: [], pinned: pinnedItems, linkedin, fetchedAt: 0 };
      if (pinned.state === 'ok') await storageSet({ [CACHE_KEY]: entry });
      render(entry, news.state);
    }
  }

  // ------------------------------------------------------------------------
  // «Nuevo»: noticias recientes que el usuario aún no ha abierto
  // ------------------------------------------------------------------------

  let seen = null;

  async function initSeen(news) {
    if (seen) return;
    const stored = (await storageGet(SEEN_KEY))[SEEN_KEY];
    if (Array.isArray(stored)) {
      seen = stored;
      return;
    }
    // Primera carga: lo ya publicado no cuenta como nuevo
    seen = news.map(n => n.id);
    await storageSet({ [SEEN_KEY]: seen });
  }

  function isNew(item) {
    if (!seen || seen.includes(item.id) || !item.date) return false;
    return Date.now() - new Date(item.date).getTime() < NEW_DAYS * 86400000;
  }

  async function markSeen(item) {
    if (!seen) seen = [];
    if (!seen.includes(item.id)) {
      seen.push(item.id);
      await storageSet({ [SEEN_KEY]: seen.slice(-200) });
    }
  }

  // ------------------------------------------------------------------------
  // Pintado
  // ------------------------------------------------------------------------

  let lastEntry = null;
  let lastRenderState = null;

  function getHidden() {
    try {
      const list = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function setHidden(list) {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(list.slice(-300)));
  }

  function render(entry, state) {
    lastEntry = entry;
    lastRenderState = state;
    renderPinned(entry.pinned || []);
    els.list.textContent = '';
    const hidden = getHidden();
    const visible = it => !hidden.includes(itemKey(it));
    // Noticias y publicaciones de LinkedIn juntas, de la más reciente a la más antigua
    const time = it => (it.date ? new Date(it.date).getTime() || 0 : 0);
    // De LinkedIn solo las 4 más recientes, para que no tapen las noticias de SharePoint
    const posts = (entry.linkedin || []).filter(visible).sort((a, b) => time(b) - time(a)).slice(0, MAX_LINKEDIN);
    const items = (entry.news || []).filter(visible).concat(posts).sort((a, b) => time(b) - time(a));
    items.slice(0, (Number(CONFIG.maxNews) || 6) + 2).forEach(item => els.list.appendChild(renderNews(item)));

    // Las cerradas se pueden recuperar
    const all = (entry.news || []).concat(entry.linkedin || []);
    const closed = all.filter(it => hidden.includes(itemKey(it))).length;
    if (closed) {
      const restore = createEl('button', 'annc-restore', `↺ Mostrar ${closed === 1 ? '1 oculta' : closed + ' ocultas'}`);
      restore.type = 'button';
      restore.addEventListener('click', () => {
        const keys = all.map(itemKey);
        setHidden(getHidden().filter(k => !keys.includes(k)));
        render(lastEntry, lastRenderState);
      });
      els.list.appendChild(restore);
    }
    renderStatus(state, entry);
  }

  // Las noticias de SharePoint usan el Id de la página; las de LinkedIn ya llevan «li-»
  function itemKey(item) {
    return item.source === 'linkedin' ? item.id : 'news-' + item.id;
  }

  function renderStatus(state, entry) {
    els.loginBtn.hidden = state !== 'auth';
    const hasNews = entry && ((entry.news && entry.news.length) || (entry.linkedin && entry.linkedin.length));
    if (state === 'auth') {
      setStatus(hasNews
        ? 'Inicia sesión en SharePoint para actualizar los anuncios. Mostrando los últimos guardados.'
        : 'Inicia sesión en SharePoint con tu cuenta corporativa para ver los anuncios.', 'warn');
    } else if (state === 'offline' || state === 'missing') {
      setStatus(hasNews
        ? 'Sin conexión con SharePoint. Mostrando los anuncios guardados el ' + formatDate(entry.fetchedAt) + '.'
        : state === 'missing'
          ? 'No se encuentra el sitio de anuncios. Revisa la dirección en Ajustes.'
          : 'No se pudieron cargar los anuncios.', hasNews ? 'warn' : 'error');
    } else if (state === 'ok' && !hasNews) {
      setStatus('Aún no hay noticias publicadas en el sitio.', 'info');
    } else {
      setStatus('', 'info');
    }
  }

  function renderPinned(items) {
    els.pinned.textContent = '';
    const active = A.activePinned(items);

    active.forEach((a) => {
      const box = createEl('div', 'annc-pinned-item level-' + a.level);
      const icon = createEl('span', 'annc-pinned-icon', a.level === 'urgente' ? '🚨' : a.level === 'aviso' ? '⚠️' : '📌');
      const text = createEl('div', 'annc-pinned-text');
      if (a.title) text.appendChild(createEl('strong', null, a.title));
      if (a.text) text.appendChild(createEl('span', null, a.text));
      box.append(icon, text);
      if (a.link) {
        const link = createEl('button', 'annc-pinned-link', 'Abrir ↗');
        link.type = 'button';
        link.addEventListener('click', () => openTab(a.link));
        box.appendChild(link);
      }
      els.pinned.appendChild(box);
    });
    els.pinned.hidden = !active.length;
  }

  function renderNews(item) {
    const card = createEl('a', 'annc-item');
    card.href = item.url;
    card.title = item.title;
    card.addEventListener('click', async (e) => {
      e.preventDefault();
      openTab(item.url);
      await markSeen(item);
      const flag = card.querySelector('.annc-new');
      if (flag) flag.remove();
    });

    const isLinkedin = item.source === 'linkedin';
    if (isLinkedin) card.classList.add('is-linkedin');
    const thumb = createEl('div', 'annc-thumb');
    thumb.appendChild(createEl('span', 'annc-thumb-icon', isLinkedin ? 'in' : '📰'));
    if (item.image && isLinkedin) showImage(item.image, thumb);
    else if (item.image) loadImage(item.image, thumb);

    const body = createEl('div', 'annc-body');
    const meta = createEl('span', 'annc-meta', item.date ? relativeDate(item.date) : '');
    if (isLinkedin) meta.prepend(createEl('span', 'annc-source-li', 'LinkedIn'));
    if (isNew(item)) meta.appendChild(createEl('span', 'cottes-tool-flag is-new annc-new', 'Nuevo'));
    body.append(meta, createEl('span', 'annc-title', item.title));
    if (item.description) body.appendChild(createEl('span', 'annc-desc', item.description));

    card.append(thumb, body);

    const close = createEl('button', 'annc-close', '✕');
    close.type = 'button';
    close.title = isLinkedin ? 'Ocultar esta publicación' : 'Ocultar esta noticia';
    close.setAttribute('aria-label', close.title);
    close.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setHidden(getHidden().concat(itemKey(item)));
      if (lastEntry) render(lastEntry, lastRenderState);
    });
    card.appendChild(close);
    return card;
  }

  // Imagen pública (LinkedIn): se muestra directamente
  function showImage(url, thumb) {
    const img = document.createElement('img');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('load', () => {
      thumb.textContent = '';
      thumb.appendChild(img);
    });
    img.src = url;
  }

  // Las imágenes de SharePoint requieren la sesión: se descargan y se muestran como blob:
  async function loadImage(url, thumb) {
    try {
      let objectUrl = imageUrls.get(url);
      if (!objectUrl) {
        const res = await fetch(url, { credentials: 'include', redirect: 'manual' });
        if (!res.ok) return;
        const blob = await res.blob();
        if (!blob.type.startsWith('image/') || blob.size > MAX_IMAGE_BYTES) return;
        objectUrl = URL.createObjectURL(blob);
        imageUrls.set(url, objectUrl);
      }
      const img = document.createElement('img');
      img.src = objectUrl;
      img.alt = '';
      thumb.textContent = '';
      thumb.appendChild(img);
    } catch (err) {
      // Se queda el icono por defecto
    }
  }

  function setStatus(message, level) {
    if (!els.status) return;
    els.status.textContent = message;
    els.status.hidden = !message;
    els.status.dataset.level = level || 'info';
  }

  // ------------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------------

  function relativeDate(value) {
    const date = new Date(value);
    if (isNaN(date)) return '';
    const days = Math.floor((Date.now() - date.getTime()) / 86400000);
    if (days <= 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    if (days < 7) return `Hace ${days} días`;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined });
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }

  function sendToBackground(msg) {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage(msg, () => void chrome.runtime.lastError);
      }
    } catch (err) {
      // Sin proceso en segundo plano (p. ej. página abierta fuera de la extensión)
    }
  }

  function openTab(url) {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) chrome.tabs.create({ url });
    else window.open(url, '_blank', 'noopener');
  }

  function hasStorage() {
    return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  }

  function storageGet(key) {
    return new Promise((resolve) => {
      if (!hasStorage()) return resolve({});
      chrome.storage.local.get(key, items => resolve(items || {}));
    });
  }

  function storageSet(items) {
    return new Promise((resolve) => {
      if (!hasStorage()) return resolve();
      chrome.storage.local.set(items, () => resolve());
    });
  }

  function storageRemove(keys) {
    return new Promise((resolve) => {
      if (!hasStorage()) return resolve();
      chrome.storage.local.remove(keys, () => resolve());
    });
  }

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function toast(message) {
    if (typeof showToast === 'function') showToast(message);
  }
})();
