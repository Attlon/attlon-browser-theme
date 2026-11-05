/**
 * newtab/tool-sandbox.js
 * Página sandbox (declarada en manifest "sandbox.pages"): recibe de tool.js el HTML de la
 * herramienta y lo escribe tal cual. Su CSP (manifest "content_security_policy.sandbox")
 * permite scripts en línea y los CDN que usan las herramientas.
 */

window.addEventListener('message', function onMessage(e) {
  if (e.source !== window.parent || !e.data || e.data.type !== 'cottes-tool-render') return;
  window.removeEventListener('message', onMessage);
  document.open();
  document.write(e.data.html);
  document.close();
});
