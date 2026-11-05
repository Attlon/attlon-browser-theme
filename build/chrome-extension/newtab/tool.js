/**
 * newtab/tool.js
 * Página que abre una herramienta (tool.html?hub=<sección>&id=<id>; sin hub = Ingeniería).
 *
 * SharePoint Online descarga los .html en vez de mostrarlos, así que:
 * 1. Busca la herramienta en la sección (catálogo guardado por tools-launcher.js o tools.json).
 * 2. Si el usuario la ha sustituido por un archivo propio, usa ese HTML guardado en el navegador.
 * 3. Si no, descarga su HTML de SharePoint con la sesión del usuario y lo guarda para uso sin conexión.
 * 4. Lo pinta dentro de tool-sandbox.html (página sandbox: admite scripts en línea y CDN,
 *    pero no tiene acceso a las APIs de la extensión).
 */

(function () {
  const T = window.CottesTools;

  const els = {
    bar: document.getElementById('toolBar'),
    barText: document.getElementById('toolBarText'),
    loginBtn: document.getElementById('toolLoginBtn'),
    message: document.getElementById('toolMessage'),
    frame: document.getElementById('toolFrame')
  };

  init();

  async function init() {
    const params = new URLSearchParams(location.search);
    const hubId = params.get('hub') || T.DEFAULT_HUB;
    const id = params.get('id');

    const found = await T.resolveTool(hubId, id);
    if (!found) {
      return showMessage('No se encuentra la herramienta. Abre una pestaña nueva para actualizar la lista de herramientas.');
    }
    const { hub, tool } = found;
    document.title = (tool.name || tool.id) + ' · ' + (hub.name || 'Herramientas');
    T.markOpened(hubId, tool);

    // HTML propio del usuario guardado en este navegador
    if (found.local) {
      const key = T.localHtmlKey(hubId, tool.id);
      const saved = (await T.storageGet(key))[key];
      if (saved && saved.html) return render(saved.html);
      return showMessage('No se encuentra el archivo HTML guardado para esta herramienta. Vuelve a elegirlo con «✎ Editar».');
    }

    if (!found.url) {
      return showMessage('La herramienta no tiene una ruta válida en la carpeta de SharePoint de la sección.');
    }

    const folder = T.hubFolder(hub);
    els.loginBtn.addEventListener('click', () => chrome.tabs.create({ url: folder }));

    let result;
    try {
      result = await T.fetchText(found.url);
    } catch (err) {
      result = { state: 'offline' };
    }

    const cacheKey = T.htmlCacheKey(hubId, tool.id);
    if (result.state === 'ok') {
      await T.storageSet({ [cacheKey]: { html: result.text, fetchedAt: Date.now() } });
      return render(result.text);
    }

    const cached = (await T.storageGet(cacheKey))[cacheKey];
    const isAuth = result.state === 'auth';
    els.loginBtn.hidden = !isAuth;

    if (cached && cached.html) {
      showBar(isAuth
        ? 'No has iniciado sesión en SharePoint. Se muestra la versión guardada el ' + formatDate(cached.fetchedAt) + '.'
        : 'Sin conexión con SharePoint. Se muestra la versión guardada el ' + formatDate(cached.fetchedAt) + '.', 'warn');
      return render(cached.html);
    }

    showBar(isAuth
      ? 'Inicia sesión en SharePoint con tu cuenta corporativa y vuelve a esta pestaña.'
      : result.state === 'missing'
        ? 'El archivo de la herramienta no está en la carpeta de SharePoint.'
        : 'No se pudo descargar la herramienta de SharePoint.', 'error');
    showMessage('');

    if (isAuth) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') location.reload();
      });
    }
  }

  function render(html) {
    els.message.hidden = true;
    els.frame.hidden = false;
    els.frame.addEventListener('load', () => {
      els.frame.contentWindow.postMessage({ type: 'cottes-tool-render', html }, '*');
    }, { once: true });
    els.frame.src = 'tool-sandbox.html';
  }

  function showMessage(text) {
    els.message.textContent = text;
    els.message.hidden = !text;
  }

  function showBar(text, level) {
    els.barText.textContent = text;
    els.bar.dataset.level = level;
    els.bar.hidden = false;
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
  }
})();
