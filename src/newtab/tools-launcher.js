/**
 * newtab/tools-launcher.js
 * Secciones de herramientas (Ingeniería, Comercial, CAE…) alojadas en carpetas de SharePoint.
 *
 * 1. Cada sección lee el catálogo <carpeta>/tools.json con la sesión de Microsoft 365 del usuario
 *    y pinta sus herramientas como una barra horizontal encima del dock de widgets.
 * 2. Abre cada herramienta en una pestaña nueva con tool.html (SharePoint descarga los .html
 *    en vez de mostrarlos, así que la extensión los descarga y los pinta en un sandbox).
 * 3. Guarda el último catálogo válido en chrome.storage.local y lo usa sin conexión.
 * 4. Cada usuario puede, sin tocar SharePoint:
 *    - activar, renombrar o cambiar la carpeta de cada sección y crear secciones nuevas (Ajustes);
 *    - ocultar herramientas, renombrarlas, sustituir su HTML por un archivo propio o añadir
 *      herramientas nuevas desde un archivo HTML de su equipo («✎ Editar»).
 *    Esas preferencias se guardan solo en su navegador (chrome.storage.local).
 *
 * Depende de config.js (TOOL_HUBS / TOOLS_BASE_URL), que se carga antes que este archivo.
 * tool.js reutiliza window.CottesTools.
 */

(function () {
  const HUBS_KEY = 'cottes_hubs_config';
  const RECENT_KEY = 'cottes_recent_tools';
  const SEEN_KEY = 'cottes_tools_seen';
  const MAX_RECENT = 8;
  const DEFAULT_HUB = 'ingenieria';
  const LEGACY_DEFAULT_FOLDERS = [
    'https://cottesgroup.sharepoint.com/sites/INGENIERA/Documentos compartidos/Herramientas/Comercial',
    'https://cottesgroup.sharepoint.com/sites/INGENIERA/Documentos compartidos/Herramientas/CAE'
  ];
  const SHAREPOINT_ORIGIN = 'https://cottesgroup.sharepoint.com/';
  const MAX_ICON_BYTES = 200 * 1024;
  const MAX_LOCAL_HTML_BYTES = 20 * 1024 * 1024;

  const DEFAULT_HUBS = (typeof TOOL_HUBS !== 'undefined' && Array.isArray(TOOL_HUBS))
    ? TOOL_HUBS
    : [{ id: DEFAULT_HUB, name: 'Herramientas Ingeniería', icon: '🧮', folder: typeof TOOLS_BASE_URL === 'string' ? TOOLS_BASE_URL : '', enabled: true }];

  window.CottesTools = {
    DEFAULT_HUB,
    loadConfig,
    resolveTool,
    fetchText,
    hubFolder,
    htmlCacheKey,
    localHtmlKey,
    storageGet,
    storageSet,
    markOpened,
    searchTools,
    getRecentTools,
    openTool
  };

  let cfg = null;
  let seen = {}; // hubId -> ids del catálogo ya vistos (para la marca «Nuevo»)
  const hubState = new Map(); // id -> { entry, state, editing, els, loading }

  document.addEventListener('DOMContentLoaded', initToolHubs);

  async function initToolHubs() {
    const container = document.getElementById('cottesHubs');
    const settings = document.getElementById('cottesHubSettings');
    if (!container && !settings) return;

    cfg = await loadConfig();
    seen = (await storageGet(SEEN_KEY))[SEEN_KEY] || {};
    renderHubs();
    renderSettings();

    // Al volver a esta pestaña tras iniciar sesión en otra, reintenta las secciones sin catálogo
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      hubState.forEach((st, id) => { if (st.state && st.state !== 'ok') refreshHub(id); });
    });
  }

  // ------------------------------------------------------------------------
  // Configuración (secciones + preferencias del usuario)
  // ------------------------------------------------------------------------

  async function loadConfig() {
    const stored = (await storageGet(HUBS_KEY))[HUBS_KEY] || {};
    const storedHubs = Array.isArray(stored.hubs) ? stored.hubs.filter(h => h && typeof h.id === 'string') : [];
    // Carpetas por defecto de la v1.7.0 guardadas como si fueran del usuario: se descartan
    storedHubs.forEach((h) => {
      if (LEGACY_DEFAULT_FOLDERS.includes(h.folder)) delete h.folder;
    });

    // Primero las secciones de config.js (en su orden, con los cambios del usuario) y después las propias
    const hubs = DEFAULT_HUBS.map((d) => {
      const own = storedHubs.find(h => h.id === d.id);
      return Object.assign({}, d, own || {}, { builtin: true, custom: false });
    });
    storedHubs.forEach((h) => {
      if (h.custom && !hubs.some(x => x.id === h.id)) hubs.push(Object.assign({}, h, { builtin: false }));
    });

    const prefs = stored.prefs && typeof stored.prefs === 'object' ? stored.prefs : {};
    return { hubs, prefs };
  }

  // De las secciones de config.js solo se guarda lo que el usuario ha cambiado, para que
  // los valores por defecto (p. ej. una carpeta nueva) lleguen con las actualizaciones
  function saveConfig() {
    const hubs = cfg.hubs.map((hub) => {
      if (hub.custom) {
        const { id, name, icon, folder, enabled } = hub;
        return { id, name, icon, folder, enabled, custom: true };
      }
      const def = DEFAULT_HUBS.find(d => d.id === hub.id) || {};
      const out = { id: hub.id };
      ['name', 'icon', 'folder', 'enabled'].forEach((k) => {
        if (hub[k] !== def[k]) out[k] = hub[k];
      });
      return out;
    });
    return storageSet({ [HUBS_KEY]: { hubs, prefs: cfg.prefs } });
  }

  function hubPrefs(config, hubId) {
    const p = config.prefs[hubId] || (config.prefs[hubId] = {});
    if (!Array.isArray(p.hidden)) p.hidden = [];
    if (!p.overrides || typeof p.overrides !== 'object') p.overrides = {};
    if (!Array.isArray(p.custom)) p.custom = [];
    return p;
  }

  function getHub(id) {
    return cfg.hubs.find(h => h.id === id);
  }

  // Carpeta de SharePoint de la sección (con barra final) o '' si no es válida.
  // Solo se admite el SharePoint de cottesgroup (es el único host con permiso en el manifiesto).
  function hubFolder(hub) {
    const raw = hub && typeof hub.folder === 'string' ? hub.folder.trim().replace(/\/+$/, '') : '';
    if (!raw) return '';
    try {
      const url = new URL(raw + '/');
      return url.href.startsWith(SHAREPOINT_ORIGIN) ? url.href : '';
    } catch (err) {
      return '';
    }
  }

  // Solo admite rutas relativas dentro de la carpeta (evita abrir otros sitios)
  function resolveIn(folder, path) {
    if (!folder || typeof path !== 'string' || !path) return null;
    if (/^[a-z]+:|^[\\/]|\.\./i.test(path)) return null;
    try {
      const url = new URL(path, folder);
      return url.href.startsWith(folder) ? url.href : null;
    } catch (err) {
      return null;
    }
  }

  // La sección de Ingeniería conserva las claves de caché anteriores
  function catalogCacheKey(hubId) {
    return hubId === DEFAULT_HUB ? 'cottes_tools_cache' : 'cottes_tools_cache_' + hubId;
  }

  function htmlCacheKey(hubId, toolId) {
    return hubId === DEFAULT_HUB ? 'cottes_tool_html_' + toolId : 'cottes_tool_html_' + hubId + '_' + toolId;
  }

  function localHtmlKey(hubId, toolId) {
    return 'cottes_local_html_' + hubId + '_' + toolId;
  }

  // Devuelve lo que tool.js necesita para abrir una herramienta:
  // { hub, tool, local (HTML guardado por el usuario), url (HTML en SharePoint) }
  async function resolveTool(hubId, toolId) {
    const config = await loadConfig();
    const hub = config.hubs.find(h => h.id === hubId);
    if (!hub || !toolId) return null;
    const folder = hubFolder(hub);
    const prefs = hubPrefs(config, hubId);

    const custom = prefs.custom.find(t => t.id === toolId);
    if (custom) {
      return { hub, tool: custom, local: custom.source === 'local', url: custom.source === 'local' ? null : resolveIn(folder, custom.path) };
    }

    const match = data => data && Array.isArray(data.tools) && data.tools.find(t => t && t.id === toolId && t.enabled !== false);
    const cache = await readCache(hubId);
    let tool = cache && match(cache.data);
    if (!tool && folder) {
      try {
        const result = await fetchText(folder + 'tools.json');
        if (result.state === 'ok') tool = match(JSON.parse(result.text));
      } catch (err) {
        tool = null;
      }
    }
    if (!tool) return null;

    const ov = prefs.overrides[toolId] || {};
    return { hub, tool: applyOverride(tool, ov), local: Boolean(ov.local), url: resolveIn(folder, tool.path) };
  }

  function applyOverride(tool, ov) {
    const out = Object.assign({}, tool);
    ['name', 'description', 'category', 'emoji'].forEach((k) => {
      if (ov[k]) out[k] = ov[k];
    });
    return out;
  }

  // ------------------------------------------------------------------------
  // Barras de sección
  // ------------------------------------------------------------------------

  function renderHubs() {
    const container = document.getElementById('cottesHubs');
    if (!container) return;
    // El contenedor también tiene la «Frase del día»: solo se sustituyen las barras de sección
    container.querySelectorAll('[data-hub]').forEach(el => el.remove());

    cfg.hubs.filter(h => h.enabled).forEach((hub) => {
      const st = hubState.get(hub.id) || { entry: null, state: null, editing: false };
      hubState.set(hub.id, st);
      st.els = buildHubCard(hub, st);
      container.appendChild(st.els.card);
      paintHub(hub.id);
      if (!st.loading && !st.loaded) loadHub(hub.id);
    });

    if (typeof applyWideBarOrder === 'function') applyWideBarOrder();
  }

  function buildHubCard(hub, st) {
    const card = createEl('div', 'compact-widget-card cottes-tools-widget wide-bar');
    card.dataset.hub = hub.id;
    card.dataset.barKey = 'hub:' + hub.id;
    card.classList.toggle('is-editing', st.editing);

    const header = createEl('div', 'widget-header hub-header');
    const handle = createEl('span', 'widget-drag-handle bar-drag-handle', '⠿');
    handle.title = 'Arrastra para mover esta barra';
    header.appendChild(handle);
    const title = createEl('span', 'widget-title-static');
    title.appendChild(createEl('span', 'hub-icon', hub.icon || '🧰'));
    title.appendChild(document.createTextNode(' ' + (hub.name || 'Herramientas')));
    header.appendChild(title);

    const actions = createEl('div', 'widget-header-actions cottes-tools-actions');
    const loginBtn = button('cottes-tools-btn cottes-tools-btn-primary', 'Iniciar sesión');
    loginBtn.hidden = true;
    const editBtn = button('cottes-tools-btn cottes-hub-edit-btn', st.editing ? '✓ Listo' : '✎ Editar');
    editBtn.title = 'Añadir, cambiar u ocultar herramientas de esta sección (solo para ti)';
    const folderBtn = button('cottes-tools-btn', 'SharePoint ↗');
    folderBtn.title = 'Abrir la carpeta de SharePoint de esta sección';
    const hideBtn = button('hub-hide-btn', '✕');
    hideBtn.title = 'Ocultar sección (se reactiva en Ajustes)';
    actions.append(loginBtn, editBtn, folderBtn, hideBtn);
    header.appendChild(actions);

    const section = createEl('div', 'cottes-tools-section');
    const status = createEl('div', 'cottes-tools-status');
    status.hidden = true;
    const list = createEl('div', 'cottes-tools-list');
    const hiddenRow = createEl('div', 'cottes-hub-hidden');
    hiddenRow.hidden = true;
    section.append(status, list, hiddenRow);

    card.append(header, section);

    const folder = hubFolder(hub);
    folderBtn.hidden = !folder;
    folderBtn.addEventListener('click', () => openTab(folder));
    loginBtn.addEventListener('click', () => openTab(folder));
    editBtn.addEventListener('click', () => {
      st.editing = !st.editing;
      card.classList.toggle('is-editing', st.editing);
      editBtn.textContent = st.editing ? '✓ Listo' : '✎ Editar';
      paintHub(hub.id);
    });
    hideBtn.addEventListener('click', async () => {
      hub.enabled = false;
      await saveConfig();
      renderHubs();
      renderSettings();
      toast('Sección ocultada. Puedes reactivarla en Ajustes → Secciones de herramientas.');
    });

    return { card, status, list, hiddenRow, loginBtn };
  }

  function loadHub(hubId) {
    const st = hubState.get(hubId);
    st.loading = true;
    readCache(hubId).then((cache) => {
      if (cache && !st.entry) {
        st.entry = cache;
        paintHub(hubId);
      }
      return refreshHub(hubId);
    }).finally(() => {
      st.loading = false;
      st.loaded = true;
    });
  }

  async function refreshHub(hubId) {
    const hub = getHub(hubId);
    const st = hubState.get(hubId);
    if (!hub || !st) return;
    const folder = hubFolder(hub);

    if (!folder) {
      st.state = 'nofolder';
      paintHub(hubId);
      return;
    }

    let result;
    try {
      result = await fetchCatalog(folder);
    } catch (err) {
      result = { state: 'offline' };
    }

    if (result.state === 'ok') {
      const icons = await fetchIcons(folder, result.data, st.entry ? st.entry.icons : {});
      st.entry = { data: result.data, icons, fetchedAt: Date.now() };
      await writeCache(hubId, st.entry);
      // La primera vez que se carga una sección, todo su catálogo cuenta como visto
      if (!Array.isArray(seen[hubId])) {
        seen[hubId] = result.data.tools.filter(t => t && t.id).map(t => t.id);
        await storageSet({ [SEEN_KEY]: seen });
      }
    }
    st.state = result.state;
    paintHub(hubId);
  }

  async function fetchCatalog(folder) {
    const result = await fetchText(folder + 'tools.json');
    if (result.state !== 'ok') return result;

    let data;
    try {
      data = JSON.parse(result.text);
    } catch (err) {
      // SharePoint devuelve la página de login como HTML cuando la sesión ha caducado
      return { state: /^\s*</.test(result.text) ? 'auth' : 'offline' };
    }
    if (!data || !Array.isArray(data.tools)) return { state: 'offline' };
    return { state: 'ok', data };
  }

  // Descarga un archivo de SharePoint con la sesión del usuario.
  // redirect: 'manual' para detectar la redirección al login de Microsoft en vez de seguirla.
  async function fetchText(url) {
    const res = await fetch(url, { credentials: 'include', redirect: 'manual', cache: 'no-cache' });
    if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) {
      return { state: 'auth' };
    }
    if (res.status === 404) return { state: 'missing' };
    if (!res.ok) return { state: 'offline' };
    return { state: 'ok', text: await res.text() };
  }

  // Los iconos se guardan como data: URI para que también se vean sin conexión
  async function fetchIcons(folder, data, previousIcons) {
    const icons = {};
    const tools = data.tools.filter(t => t && t.enabled !== false && typeof t.icon === 'string');

    await Promise.all(tools.map(async (tool) => {
      const url = resolveIn(folder, tool.icon);
      if (!url) return;
      const prev = previousIcons && previousIcons[tool.icon];
      try {
        const res = await fetch(url, { credentials: 'include', redirect: 'manual' });
        if (!res.ok) throw new Error('icon');
        let blob = await res.blob();
        if (blob.size > MAX_ICON_BYTES) throw new Error('icon too large');
        // SharePoint no siempre envía el content-type de imagen correcto
        const type = imageType(tool.icon, res.headers.get('content-type'));
        if (!type) throw new Error('icon');
        if (blob.type !== type) blob = new Blob([blob], { type });
        icons[tool.icon] = await blobToDataUrl(blob);
      } catch (err) {
        if (prev) icons[tool.icon] = prev;
      }
    }));

    return icons;
  }

  function imageType(path, contentType) {
    if (contentType && contentType.startsWith('image/')) return contentType.split(';')[0];
    const ext = (path.split('.').pop() || '').toLowerCase();
    return { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }[ext] || null;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  // Lista visible de la sección: catálogo (menos ocultas, con cambios del usuario) + propias
  function hubTools(hub, st) {
    const prefs = hubPrefs(cfg, hub.id);
    const folder = hubFolder(hub);
    const icons = (st.entry && st.entry.icons) || {};
    const catalog = (st.entry && st.entry.data && st.entry.data.tools) || [];

    const fromCatalog = catalog
      .filter(t => t && t.id && t.enabled !== false && resolveIn(folder, t.path))
      .map((t) => {
        const ov = prefs.overrides[t.id] || {};
        return Object.assign(applyOverride(t, ov), {
          origin: 'catalog',
          iconSrc: !ov.emoji && t.icon ? icons[t.icon] : null,
          local: Boolean(ov.local),
          changed: Object.keys(ov).length > 0,
          isNew: Array.isArray(seen[hub.id]) && !seen[hub.id].includes(t.id),
          original: t
        });
      });

    const visible = fromCatalog.filter(t => !prefs.hidden.includes(t.id));
    const hidden = fromCatalog.filter(t => prefs.hidden.includes(t.id));
    const custom = prefs.custom.map(t => Object.assign({}, t, { origin: 'custom', local: t.source === 'local' }));

    return { visible: visible.concat(custom), hidden };
  }

  function paintHub(hubId) {
    const hub = getHub(hubId);
    const st = hubState.get(hubId);
    if (!hub || !st || !st.els) return;
    const { list, hiddenRow, loginBtn } = st.els;
    const { visible, hidden } = hubTools(hub, st);

    list.textContent = '';
    const grouped = visible.slice().sort((a, b) =>
      (a.category || 'General').localeCompare(b.category || 'General', 'es'));
    grouped.forEach(tool => list.appendChild(renderTool(hub, tool, st.editing)));

    if (st.editing) {
      const add = createEl('button', 'cottes-tool-item cottes-tool-add');
      add.type = 'button';
      add.appendChild(createEl('span', 'cottes-tool-add-plus', '+'));
      add.appendChild(createEl('span', 'cottes-tool-name', 'Añadir herramienta'));
      add.addEventListener('click', () => openToolDialog(hub, null));
      list.appendChild(add);
    } else if (!visible.length && ['ok', 'missing', 'nofolder'].includes(st.state)) {
      list.appendChild(createEl('div', 'cottes-tools-empty',
        'Aún no hay herramientas en esta sección. Pulsa «✎ Editar» para añadir tus propios HTML.'));
    }

    hiddenRow.textContent = '';
    hiddenRow.hidden = !(st.editing && hidden.length);
    if (st.editing && hidden.length) {
      hiddenRow.appendChild(createEl('span', 'cottes-hub-hidden-label', 'Ocultas:'));
      hidden.forEach((tool) => {
        const chip = button('cottes-hub-hidden-chip', '↺ ' + tool.name);
        chip.title = 'Volver a mostrar';
        chip.addEventListener('click', async () => {
          const prefs = hubPrefs(cfg, hub.id);
          prefs.hidden = prefs.hidden.filter(id => id !== tool.id);
          await saveConfig();
          paintHub(hub.id);
        });
        hiddenRow.appendChild(chip);
      });
    }

    // Estado de la carga
    const cached = st.entry;
    loginBtn.hidden = st.state !== 'auth';
    if (st.state === 'auth') {
      setStatus(st, cached
        ? 'Inicia sesión en SharePoint para actualizar la lista. Mostrando la última lista guardada.'
        : 'Inicia sesión en SharePoint con tu cuenta corporativa para ver las herramientas.', 'warn');
    } else if (st.state === 'offline') {
      setStatus(st, cached
        ? 'Sin conexión. Mostrando la lista guardada el ' + formatDate(cached.fetchedAt) + '.'
        : 'No se pudo cargar el catálogo de herramientas.', cached ? 'warn' : 'error');
    } else if (st.state === 'missing' && st.editing) {
      setStatus(st, 'La carpeta de SharePoint aún no tiene tools.json. Puedes añadir herramientas propias igualmente.', 'info');
    } else if (st.state === 'nofolder' && st.editing) {
      setStatus(st, 'Sección sin carpeta de SharePoint: solo muestra tus herramientas propias. Configúrala en Ajustes.', 'info');
    } else if (st.state === null && !cached) {
      setStatus(st, 'Cargando herramientas…', 'info');
    } else {
      setStatus(st, '');
    }
  }

  function renderTool(hub, tool, editing) {
    const url = toolPageUrl(hub.id, tool.id);

    const item = createEl('a', 'cottes-tool-item');
    item.href = url;
    item.title = tool.description ? `${tool.name} — ${tool.description}` : tool.name;
    item.addEventListener('click', (e) => {
      e.preventDefault();
      if (editing) openToolDialog(hub, tool);
      else openTool(hub.id, tool.id);
    });

    const iconWrap = createEl('div', 'app-icon-wrap cottes-tool-icon');
    if (tool.iconSrc) {
      const img = document.createElement('img');
      img.src = tool.iconSrc;
      img.alt = '';
      iconWrap.appendChild(img);
    } else if (tool.emoji) {
      iconWrap.classList.add('is-emoji');
      iconWrap.textContent = tool.emoji;
    } else {
      iconWrap.textContent = initials(tool.name);
    }

    const body = createEl('div', 'cottes-tool-body');
    const cat = createEl('span', 'cottes-tool-cat', tool.category || 'General');
    if (tool.isNew && !editing) cat.appendChild(createEl('span', 'cottes-tool-flag is-new', 'Nuevo'));
    if (tool.origin === 'custom') cat.appendChild(createEl('span', 'cottes-tool-flag', 'propia'));
    else if (tool.local) cat.appendChild(createEl('span', 'cottes-tool-flag', 'HTML propio'));
    body.appendChild(cat);
    body.appendChild(createEl('span', 'cottes-tool-name', tool.name || tool.id));
    if (tool.description) body.appendChild(createEl('span', 'cottes-tool-desc', tool.description));

    item.appendChild(iconWrap);
    item.appendChild(body);

    if (editing) {
      const tools = createEl('div', 'cottes-tool-edit-actions');
      const edit = button('cottes-tool-mini', '✎');
      edit.title = 'Cambiar nombre o HTML';
      const del = button('cottes-tool-mini danger', tool.origin === 'custom' ? '🗑' : '✕');
      del.title = tool.origin === 'custom' ? 'Eliminar herramienta' : 'Ocultar herramienta';
      edit.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openToolDialog(hub, tool); });
      del.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); removeTool(hub, tool); });
      tools.append(edit, del);
      item.appendChild(tools);
    } else if (typeof toggleToolShortcut === 'function') {
      // ☆ Fija la herramienta en la fila de accesos directos (newtab.js)
      const scId = shortcutId(hub.id, tool.id);
      const star = button('cottes-tool-star', '');
      const paintStar = (on) => {
        star.textContent = on ? '★' : '☆';
        star.classList.toggle('is-on', on);
        star.title = on ? 'Quitar de accesos directos' : 'Añadir a accesos directos';
      };
      paintStar(isShortcutPinned(scId));
      star.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        paintStar(toggleToolShortcut({
          id: scId,
          name: tool.name || tool.id,
          url,
          iconHtml: toolIconHtml(tool)
        }));
      });
      item.appendChild(star);
    }
    return item;
  }

  function shortcutId(hubId, toolId) {
    return hubId === DEFAULT_HUB && toolId === 'soportes' ? 'cottes-soportes' : 'tool-' + hubId + '-' + toolId;
  }

  // Icono de la herramienta como HTML (accesos directos y buscador)
  function toolIconHtml(tool) {
    if (tool.iconSrc && /^data:image\//.test(tool.iconSrc)) {
      return '<img class="tool-shortcut-img" src="' + tool.iconSrc.replace(/"/g, '%22') + '" alt="">';
    }
    const text = tool.emoji || initials(tool.name);
    const span = createEl('span', tool.emoji ? 'tool-shortcut-emoji' : 'tool-shortcut-monogram', text);
    return span.outerHTML;
  }

  // ------------------------------------------------------------------------
  // Apertura, recientes y búsqueda
  // ------------------------------------------------------------------------

  async function openTool(hubId, toolId) {
    const hub = getHub(hubId);
    const st = hubState.get(hubId);
    const tool = hub && st && hubTools(hub, st).visible.find(t => t.id === toolId);
    openTab(toolPageUrl(hubId, toolId));
    if (tool) {
      await markOpened(hubId, tool);
      paintHub(hubId);
    }
  }

  // Guarda la herramienta en «recientes» y le quita la marca «Nuevo»
  async function markOpened(hubId, tool) {
    const items = await storageGet([RECENT_KEY, SEEN_KEY]);
    const recent = (Array.isArray(items[RECENT_KEY]) ? items[RECENT_KEY] : [])
      .filter(r => !(r.hub === hubId && r.id === tool.id));
    recent.unshift({ hub: hubId, id: tool.id, name: tool.name || tool.id, at: Date.now() });

    const seenAll = items[SEEN_KEY] || {};
    if (Array.isArray(seenAll[hubId]) && !seenAll[hubId].includes(tool.id)) seenAll[hubId].push(tool.id);
    seen = seenAll;

    await storageSet({ [RECENT_KEY]: recent.slice(0, MAX_RECENT), [SEEN_KEY]: seenAll });
  }

  // Herramientas visibles de todas las secciones activas (buscador de la nueva pestaña)
  function searchTools() {
    if (!cfg) return [];
    const out = [];
    cfg.hubs.filter(h => h.enabled).forEach((hub) => {
      const st = hubState.get(hub.id);
      if (!st) return;
      hubTools(hub, st).visible.forEach((tool) => {
        out.push({
          hubId: hub.id,
          hubName: hub.name,
          id: tool.id,
          name: tool.name || tool.id,
          description: tool.description || '',
          category: tool.category || '',
          iconHtml: toolIconHtml(tool)
        });
      });
    });
    return out;
  }

  async function getRecentTools() {
    const recent = (await storageGet(RECENT_KEY))[RECENT_KEY];
    if (!Array.isArray(recent)) return [];
    const available = searchTools();
    return recent
      .map(r => available.find(t => t.hubId === r.hub && t.id === r.id))
      .filter(Boolean);
  }

  async function removeTool(hub, tool) {
    const prefs = hubPrefs(cfg, hub.id);
    if (tool.origin === 'custom') {
      if (!confirm(`¿Eliminar «${tool.name}»? Se borrará el HTML guardado en este navegador.`)) return;
      prefs.custom = prefs.custom.filter(t => t.id !== tool.id);
      await storageRemove(localHtmlKey(hub.id, tool.id));
      toast('Herramienta eliminada.');
    } else {
      if (!prefs.hidden.includes(tool.id)) prefs.hidden.push(tool.id);
      toast('Herramienta ocultada. Puedes recuperarla en «Ocultas».');
    }
    await saveConfig();
    paintHub(hub.id);
  }

  function setStatus(st, message, level) {
    st.els.status.textContent = message;
    st.els.status.hidden = !message;
    st.els.status.dataset.level = level || 'info';
  }

  // ------------------------------------------------------------------------
  // Diálogo: añadir / editar herramienta
  // ------------------------------------------------------------------------

  let dialog = null;

  function getDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'cottes-tool-dialog';
    dialog.innerHTML = `
      <form method="dialog" class="cottes-dlg-form">
        <h3 class="cottes-dlg-title"></h3>
        <label class="cottes-dlg-field">Nombre
          <input name="name" maxlength="60" autocomplete="off">
        </label>
        <label class="cottes-dlg-field">Descripción
          <input name="description" maxlength="140" autocomplete="off">
        </label>
        <div class="cottes-dlg-row">
          <label class="cottes-dlg-field">Categoría
            <input name="category" maxlength="40" autocomplete="off">
          </label>
          <label class="cottes-dlg-field cottes-dlg-emoji">Icono
            <input name="emoji" maxlength="4" placeholder="🧮" autocomplete="off">
          </label>
        </div>
        <fieldset class="cottes-dlg-html">
          <legend>Archivo HTML</legend>
          <p class="cottes-dlg-current"></p>
          <label class="cottes-dlg-field">Usar un archivo de mi equipo
            <input type="file" name="file" accept=".html,.htm,text/html">
          </label>
          <label class="cottes-dlg-field cottes-dlg-path">…o ruta dentro de la carpeta de SharePoint
            <input name="path" placeholder="mi-herramienta.html" autocomplete="off">
          </label>
          <button type="button" class="cottes-dlg-btn" data-act="restore">↺ Volver al HTML original de SharePoint</button>
        </fieldset>
        <p class="cottes-dlg-error" hidden></p>
        <div class="cottes-dlg-actions">
          <button type="button" class="cottes-dlg-btn danger" data-act="remove"></button>
          <span class="cottes-dlg-spacer"></span>
          <button type="button" class="cottes-dlg-btn" data-act="cancel">Cancelar</button>
          <button type="submit" class="cottes-dlg-btn primary">Guardar</button>
        </div>
      </form>`;
    document.body.appendChild(dialog);
    dialog.querySelector('[data-act="cancel"]').addEventListener('click', () => dialog.close());
    return dialog;
  }

  function openToolDialog(hub, tool) {
    const dlg = getDialog();
    const form = dlg.querySelector('form');
    const f = form.elements;
    const isNew = !tool;
    const isCustom = isNew || tool.origin === 'custom';
    const hasFolder = Boolean(hubFolder(hub));
    const prefs = hubPrefs(cfg, hub.id);
    const ov = (!isCustom && prefs.overrides[tool.id]) || {};

    form.reset();
    dlg.querySelector('.cottes-dlg-title').textContent = isNew ? `Añadir herramienta · ${hub.name}` : `Editar «${tool.name}»`;
    f.name.value = isNew ? '' : tool.name || '';
    f.description.value = isNew ? '' : tool.description || '';
    f.category.value = isNew ? '' : tool.category || '';
    f.emoji.value = isNew ? '' : tool.emoji || '';
    f.name.required = isCustom;
    f.name.placeholder = isCustom ? '' : (tool.original && tool.original.name) || '';

    const current = dlg.querySelector('.cottes-dlg-current');
    if (isNew) current.textContent = hasFolder
      ? 'Elige un archivo HTML de tu equipo o indica la ruta de un HTML ya subido a la carpeta.'
      : 'Elige un archivo HTML de tu equipo.';
    else if (tool.local) current.textContent = `Actual: archivo propio «${(isCustom ? tool.fileName : ov.fileName) || 'HTML'}» guardado en este navegador.`;
    else current.textContent = `Actual: ${tool.path || tool.original && tool.original.path} (SharePoint).`;

    const pathField = dlg.querySelector('.cottes-dlg-path');
    pathField.hidden = !(isCustom && hasFolder);
    if (isCustom && !isNew && tool.source === 'url') f.path.value = tool.path || '';

    const restoreBtn = dlg.querySelector('[data-act="restore"]');
    restoreBtn.hidden = isCustom || !tool.local;
    let restore = false;
    restoreBtn.onclick = () => {
      restore = true;
      restoreBtn.disabled = true;
      current.textContent = 'Se usará de nuevo el HTML original de SharePoint al guardar.';
    };
    restoreBtn.disabled = false;

    const removeBtn = dlg.querySelector('[data-act="remove"]');
    removeBtn.hidden = isNew;
    removeBtn.textContent = isCustom ? '🗑 Eliminar' : '✕ Ocultar';
    removeBtn.onclick = async () => {
      dlg.close();
      await removeTool(hub, tool);
    };

    const errorEl = dlg.querySelector('.cottes-dlg-error');
    errorEl.hidden = true;
    const fail = (msg) => { errorEl.textContent = msg; errorEl.hidden = false; };

    form.onsubmit = async (e) => {
      e.preventDefault();
      const file = f.file.files && f.file.files[0];
      const path = f.path.value.trim();
      const text = {
        name: f.name.value.trim(),
        description: f.description.value.trim(),
        category: f.category.value.trim(),
        emoji: f.emoji.value.trim()
      };

      let html = null;
      if (file) {
        if (!/\.html?$/i.test(file.name) && file.type !== 'text/html') return fail('El archivo tiene que ser .html');
        if (file.size > MAX_LOCAL_HTML_BYTES) return fail('El archivo supera los 20 MB.');
        html = await file.text();
      }

      if (isCustom) {
        if (!text.name) return fail('Pon un nombre a la herramienta.');
        const useUrl = !file && path;
        if (useUrl && !resolveIn(hubFolder(hub), path)) return fail('La ruta tiene que ser relativa a la carpeta de la sección (p. ej. calculo.html).');
        if (isNew && !file && !path) return fail('Elige un archivo HTML o indica su ruta en SharePoint.');

        const id = isNew ? 'u-' + Date.now().toString(36) : tool.id;
        const prev = prefs.custom.find(t => t.id === id) || {};
        const entry = Object.assign({}, prev, text, { id });
        if (file) {
          Object.assign(entry, { source: 'local', fileName: file.name });
          delete entry.path;
        } else if (useUrl) {
          Object.assign(entry, { source: 'url', path });
          delete entry.fileName;
        }
        if (!entry.category) entry.category = 'Mis herramientas';
        if (!entry.emoji) delete entry.emoji;

        if (file) await storageSet({ [localHtmlKey(hub.id, id)]: { html, fileName: file.name, savedAt: Date.now() } });
        else if (useUrl) await storageRemove(localHtmlKey(hub.id, id));

        prefs.custom = isNew ? prefs.custom.concat(entry) : prefs.custom.map(t => (t.id === id ? entry : t));
      } else {
        const orig = tool.original || {};
        const next = {};
        ['name', 'description', 'category'].forEach((k) => {
          if (text[k] && text[k] !== orig[k]) next[k] = text[k];
        });
        if (text.emoji) next.emoji = text.emoji;
        if (file) {
          await storageSet({ [localHtmlKey(hub.id, tool.id)]: { html, fileName: file.name, savedAt: Date.now() } });
          Object.assign(next, { local: true, fileName: file.name });
        } else if (ov.local && !restore) {
          Object.assign(next, { local: true, fileName: ov.fileName });
        } else if (restore) {
          await storageRemove(localHtmlKey(hub.id, tool.id));
        }
        if (Object.keys(next).length) prefs.overrides[tool.id] = next;
        else delete prefs.overrides[tool.id];
      }

      await saveConfig();
      dlg.close();
      paintHub(hub.id);
      toast(isNew ? '✓ Herramienta añadida.' : '✓ Cambios guardados.');
    };

    dlg.showModal();
    (isCustom ? f.name : f.description).focus();
  }

  // ------------------------------------------------------------------------
  // Ajustes: secciones de herramientas
  // ------------------------------------------------------------------------

  function renderSettings() {
    const box = document.getElementById('cottesHubSettings');
    if (!box) return;
    box.textContent = '';

    cfg.hubs.forEach((hub) => {
      const row = createEl('div', 'hub-setting');

      const item = createEl('div', 'setting-item');
      const info = createEl('div', 'setting-info');
      info.appendChild(createEl('span', 'setting-label', `${hub.icon || '🧰'} ${hub.name}`));
      const folder = hubFolder(hub);
      info.appendChild(createEl('span', 'setting-desc', folder
        ? decodeURIComponent(folder.replace(SHAREPOINT_ORIGIN, '')).replace(/\/$/, '')
        : 'Sin carpeta de SharePoint · solo herramientas propias'));
      const ctrl = createEl('div', 'setting-ctrl');
      const toggle = createEl('label', 'toggle-switch');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = Boolean(hub.enabled);
      toggle.append(input, createEl('span', 'slider'));
      ctrl.appendChild(toggle);
      item.append(info, ctrl);

      input.addEventListener('change', async () => {
        hub.enabled = input.checked;
        await saveConfig();
        renderHubs();
      });

      const details = createEl('details', 'hub-setting-details');
      details.appendChild(createEl('summary', null, 'Configurar'));
      const form = createEl('div', 'hub-setting-form');
      const nameIn = field(form, 'Nombre', hub.name || '', 60);
      const iconIn = field(form, 'Icono (emoji)', hub.icon || '', 4);
      const folderIn = field(form, 'Carpeta de SharePoint (URL)', hub.folder || '', 400);
      folderIn.placeholder = SHAREPOINT_ORIGIN + 'sites/…/Documentos compartidos/…';
      const msg = createEl('p', 'hub-setting-msg');
      msg.hidden = true;

      const btns = createEl('div', 'hub-setting-btns');
      const saveBtn = button('btn-secondary-action', 'Guardar');
      const resetBtn = button('btn-secondary-action', '↺ Restaurar mis cambios');
      resetBtn.title = 'Vuelve a mostrar las herramientas ocultas y borra tus cambios y herramientas propias de esta sección';
      btns.append(saveBtn, resetBtn);
      if (hub.custom) {
        const delBtn = button('btn-secondary-action danger', '🗑 Eliminar sección');
        delBtn.addEventListener('click', async () => {
          if (!confirm(`¿Eliminar la sección «${hub.name}» y sus herramientas propias?`)) return;
          await clearHubPrefs(hub.id);
          cfg.hubs = cfg.hubs.filter(h => h.id !== hub.id);
          hubState.delete(hub.id);
          await saveConfig();
          renderHubs();
          renderSettings();
        });
        btns.appendChild(delBtn);
      }
      form.append(msg, btns);
      details.appendChild(form);

      saveBtn.addEventListener('click', async () => {
        const url = folderIn.value.trim();
        if (url && !hubFolder({ folder: url })) {
          msg.textContent = 'La carpeta tiene que estar en ' + SHAREPOINT_ORIGIN;
          msg.hidden = false;
          return;
        }
        const folderChanged = (hub.folder || '') !== url;
        hub.name = nameIn.value.trim() || hub.name;
        hub.icon = iconIn.value.trim() || hub.icon;
        hub.folder = url;
        await saveConfig();
        if (folderChanged) {
          hubState.delete(hub.id);
          await storageRemove(catalogCacheKey(hub.id));
        }
        renderHubs();
        renderSettings();
        toast('✓ Sección actualizada.');
      });

      resetBtn.addEventListener('click', async () => {
        if (!confirm(`¿Restaurar «${hub.name}»? Se borran tus herramientas propias y tus cambios en esta sección.`)) return;
        await clearHubPrefs(hub.id);
        await saveConfig();
        renderHubs();
        toast('✓ Sección restaurada.');
      });

      row.append(item, details);
      box.appendChild(row);
    });

    const addBtn = button('btn-restore-widgets', '+ Añadir sección de herramientas');
    addBtn.addEventListener('click', async () => {
      const name = prompt('Nombre de la nueva sección:', 'Herramientas ');
      if (!name || !name.trim()) return;
      cfg.hubs.push({ id: 's-' + Date.now().toString(36), name: name.trim(), icon: '🧰', folder: '', enabled: true, custom: true });
      await saveConfig();
      renderHubs();
      renderSettings();
      toast('✓ Sección creada. Añade herramientas con «✎ Editar» o configura su carpeta.');
    });
    box.appendChild(addBtn);
  }

  async function clearHubPrefs(hubId) {
    const prefs = cfg.prefs[hubId];
    if (prefs) {
      const keys = new Set();
      (prefs.custom || []).forEach(t => keys.add(localHtmlKey(hubId, t.id)));
      Object.keys(prefs.overrides || {}).forEach(id => keys.add(localHtmlKey(hubId, id)));
      await storageRemove([...keys]);
    }
    delete cfg.prefs[hubId];
  }

  function field(parent, label, value, maxLength) {
    const wrap = createEl('label', 'hub-setting-field', label);
    const input = document.createElement('input');
    input.value = value;
    input.maxLength = maxLength;
    input.autocomplete = 'off';
    wrap.appendChild(input);
    parent.appendChild(wrap);
    return input;
  }

  // ------------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------------

  function toolPageUrl(hubId, id) {
    const page = 'tool.html?' + (hubId === DEFAULT_HUB ? '' : 'hub=' + encodeURIComponent(hubId) + '&') + 'id=' + encodeURIComponent(id);
    return typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL
      ? chrome.runtime.getURL('newtab/' + page)
      : page;
  }

  function openTab(url) {
    if (!url) return;
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank', 'noopener');
    }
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

  async function readCache(hubId) {
    const key = catalogCacheKey(hubId);
    const entry = (await storageGet(key))[key];
    return entry && entry.data && Array.isArray(entry.data.tools) ? entry : null;
  }

  function writeCache(hubId, entry) {
    return storageSet({ [catalogCacheKey(hubId)]: entry });
  }

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text) {
    const b = createEl('button', className, text);
    b.type = 'button';
    return b;
  }

  function toast(message) {
    if (typeof showToast === 'function') showToast(message);
  }

  function initials(name) {
    return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }
})();
