// ============================================================
// Tamanho da fonte (acessibilidade) — aplicado em toda página.
//
// Por que "zoom" e não "font-size": quase todo o CSS do site usa
// tamanhos fixos em pixel (não em rem/em), então mudar o font-size do
// elemento raiz não tinha efeito nenhum — o body e os componentes
// ignoravam completamente essa mudança. O "zoom" escala a página
// inteira (texto, espaçamento, ícones) de um jeito que sempre funciona,
// não importa como o CSS foi escrito.
// ============================================================
const FONT_SCALE_ZOOM = { normal: 1, large: 1.15, xlarge: 1.3 };

(function initFontScale() {
  const scale = localStorage.getItem('conectTea:fontScale') || 'normal';
  applyFontScaleValue(scale);
})();

function applyFontScaleValue(scale) {
  document.documentElement.style.zoom = FONT_SCALE_ZOOM[scale] || 1;
  // Com "zoom" na raiz, unidades vh/vw crescem junto: o CSS usa --ui-zoom para compensar (ex.: modais com max-height em vh).
  document.documentElement.style.setProperty('--ui-zoom', String(FONT_SCALE_ZOOM[scale] || 1));
}

// Chamado pela tela Configurações > Preferências quando o usuário troca
// o tamanho: aplica na hora, salva local (pra valer em toda página) e
// sincroniza com o servidor.
async function setFontScale(scale) {
  applyFontScaleValue(scale);
  localStorage.setItem('conectTea:fontScale', scale);
  try { await api.put('/users/settings', { fontScale: scale }); } catch (e) { /* sem internet: aplica só local mesmo */ }
}
