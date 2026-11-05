/**
 * newtab/alerts.js
 * Avisos meteorológicos de AEMET en la nueva pestaña y ajustes de notificaciones.
 *
 * - Pinta los avisos vigentes de las zonas configuradas en una franja encima de las barras.
 *   No se pueden cerrar; desaparecen solos al caducar.
 * - Los datos los escribe background.js en chrome.storage.local (cada 5 min). La pestaña
 *   escucha esos cambios, así que un aviso nuevo aparece al momento (con un destello).
 * - Al abrir la pestaña pide a background.js que compruebe ya; si no hay proceso en
 *   segundo plano y la caché es antigua, consulta el feed directamente.
 * - Ajustes → «Avisos y notificaciones»: zonas, nivel mínimo para notificar y qué notificar.
 */

(function () {
  const A = self.AttlonAlerts;
  const STALE_MS = 10 * 60 * 1000;
  const MAX_GROUPS = 5;

  const ICONS = {
    'lluvias': '🌧️', 'lluvias e inundaciones': '🌊', 'inundaciones': '🌊', 'viento': '💨',
    'tormentas': '⛈️', 'nieve': '❄️', 'nieve y hielo': '❄️', 'nieblas': '🌫️',
    'temperaturas máximas': '🌡️', 'temperaturas mínimas': '🥶', 'fenómenos costeros': '🌊',
    'riesgo de incendios': '🔥', 'aludes': '🏔️', 'polvo en suspensión': '🌫️'
  };

  let els = {};
  let shownIds = null;

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    els = {
      box: document.getElementById('aemetAlerts'),
      zones: document.getElementById('alertZonesInput'),
      minLevel: document.getElementById('alertMinLevelSelect'),
      notifyAemet: document.getElementById('alertNotifyAemetToggle'),
      notifyAnnc: document.getElementById('alertNotifyAnncToggle'),
      save: document.getElementById('alertSettingsSaveBtn'),
      test: document.getElementById('alertTestBtn'),
      status: document.getElementById('alertStatusText')
    };
    await initSettings();
    showStatus();
    if (!els.box || !A) return;

    const cache = (await storageGet(A.KEYS.aemetCache))[A.KEYS.aemetCache];
    render(cache, false);
    requestCheck();

    if (hasStorage() && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes[A.KEYS.aemetCache]) render(changes[A.KEYS.aemetCache].newValue, true);
        if (area === 'local' && changes.cottes_bg_status) showStatus();
      });
    }
  }

  // ------------------------------------------------------------------------
  // Datos
  // ------------------------------------------------------------------------

  async function getSettings() {
    const stored = (await storageGet(A.KEYS.settings))[A.KEYS.settings];
    return Object.assign({}, A.DEFAULT_SETTINGS, stored || {});
  }

  function requestCheck() {
    try {
      chrome.runtime.sendMessage({ type: 'attlon-check-alerts' }, () => {
        if (chrome.runtime.lastError) fetchHereIfStale();
      });
    } catch (err) {
      fetchHereIfStale();
    }
  }

  async function fetchHereIfStale() {
    const cache = (await storageGet(A.KEYS.aemetCache))[A.KEYS.aemetCache];
    if (!cache || Date.now() - (cache.fetchedAt || 0) > STALE_MS) fetchHere();
  }

  // Sin proceso en segundo plano: se consulta el feed desde la propia pestaña
  async function fetchHere() {
    try {
      const settings = await getSettings();
      const items = A.filterAemetByZones(await A.fetchAemet(), settings.aemetZones);
      const entry = { items, zones: settings.aemetZones, fetchedAt: Date.now() };
      await storageSet({ [A.KEYS.aemetCache]: entry });
      if (!hasStorage()) render(entry, true);
    } catch (err) {
      console.warn('Avisos AEMET:', err);
    }
  }

  // ------------------------------------------------------------------------
  // Pintado
  // ------------------------------------------------------------------------

  // Un grupo por nivel + fenómeno + periodo, con todas sus zonas
  function groupItems(items) {
    const groups = new Map();
    items.filter(it => it.expires > Date.now()).forEach((it) => {
      const key = [it.level, it.phenomenon, it.onset, it.expires].join('|');
      if (!groups.has(key)) groups.set(key, Object.assign({}, it, { areas: [], ids: [] }));
      const g = groups.get(key);
      g.areas.push(it.area);
      g.ids.push(it.id);
    });
    return [...groups.values()].sort((a, b) => b.level - a.level || (a.onset || 0) - (b.onset || 0));
  }

  function render(entry, live) {
    const groups = groupItems((entry && entry.items) || []);
    const previous = shownIds;
    shownIds = new Set(groups.flatMap(g => g.ids));

    els.box.textContent = '';
    groups.slice(0, MAX_GROUPS).forEach((g) => {
      const box = createEl('div', 'annc-pinned-item aemet-item aemet-level-' + g.level);
      if (live && previous && g.ids.some(id => !previous.has(id))) box.classList.add('is-fresh');

      box.appendChild(createEl('span', 'annc-pinned-icon', ICONS[g.phenomenon] || '⚠️'));
      const text = createEl('div', 'annc-pinned-text');
      text.appendChild(createEl('strong', null, A.aemetTitle(g)));
      text.appendChild(createEl('span', null, `${g.areas.join(', ')} · ${A.aemetPeriod(g)}`));
      box.appendChild(text);
      box.appendChild(createEl('span', 'aemet-source', 'AEMET'));

      const link = createEl('button', 'annc-pinned-link', 'Ver ↗');
      link.type = 'button';
      link.title = 'Abrir los avisos en la web de AEMET';
      link.addEventListener('click', () => openTab(A.AEMET_PAGE));
      box.appendChild(link);
      els.box.appendChild(box);
    });

    if (groups.length > MAX_GROUPS) {
      const more = createEl('button', 'aemet-more', `+${groups.length - MAX_GROUPS} avisos más en AEMET ↗`);
      more.type = 'button';
      more.addEventListener('click', () => openTab(A.AEMET_PAGE));
      els.box.appendChild(more);
    }
    els.box.hidden = !groups.length;
  }

  // ------------------------------------------------------------------------
  // Ajustes
  // ------------------------------------------------------------------------

  async function showStatus() {
    if (!els.status) return;
    const st = (await storageGet('cottes_bg_status')).cottes_bg_status;
    if (!st || !st.checkedAt) {
      els.status.textContent = 'Aún no se ha hecho ninguna comprobación en segundo plano.';
      return;
    }
    const when = new Date(st.checkedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    els.status.textContent = `Última comprobación ${when} · AEMET: ${st.aemet || '—'} · Anuncios: ${st.annc || '—'}`;
  }

  async function initSettings() {
    if (!els.save || !A) return;
    const settings = await getSettings();
    els.zones.value = settings.aemetZones;
    els.minLevel.value = String(settings.aemetMinNotify);
    els.notifyAemet.checked = settings.notifyAemet;
    els.notifyAnnc.checked = settings.notifyAnnouncements;

    els.save.addEventListener('click', async () => {
      const next = {
        aemetZones: els.zones.value.trim(),
        aemetMinNotify: parseInt(els.minLevel.value, 10) || 1,
        notifyAemet: els.notifyAemet.checked,
        notifyAnnouncements: els.notifyAnnc.checked
      };
      const zonesChanged = next.aemetZones !== settings.aemetZones;
      Object.assign(settings, next);
      await storageSet({ [A.KEYS.settings]: settings });
      if (zonesChanged) {
        await storageRemove(A.KEYS.aemetCache);
        if (els.box) render(null, false);
        requestCheck();
      }
      toast('✓ Avisos y notificaciones guardados.');
    });

    if (els.test) {
      els.test.addEventListener('click', () => {
        try {
          chrome.runtime.sendMessage({ type: 'attlon-test-notification' }, () => {
            if (chrome.runtime.lastError) toast('No se pudo enviar la notificación de prueba.');
          });
          toast('Notificación de prueba enviada. Si no la ves, revisa las notificaciones de Windows para Edge.');
        } catch (err) {
          toast('No se pudo enviar la notificación de prueba.');
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------------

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
