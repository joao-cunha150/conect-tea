// Gera os arquivos SVG da marca em frontend/assets/brand a partir de frontend/js/brand.js (fonte única do desenho).
//   node scripts/gerar-marca.js
// Os PNG (apple-touch-icon, icon-192, icon-512) são rasterizados a partir de icone-app.svg por outra etapa (navegador).
const fs = require('fs');
const path = require('path');
const B = require('../frontend/js/brand.js');
const out = path.join(__dirname, '..', 'frontend', 'assets', 'brand');
const w = (name, svg) => { fs.writeFileSync(path.join(out, name), svg.replace(/^\s+/, '') + '\n'); console.log('✔', name); };
const x = '<?xml version="1.0" encoding="UTF-8"?>\n';

w('simbolo.svg', x + B.standalone('mark', { mode: 'light' }));
w('simbolo-claro.svg', x + B.standalone('mark', { mode: 'dark' }));
w('simbolo-mono.svg', x + B.standalone('mark', { mode: 'mono' }).replace('<svg ', '<svg color="#0B1B3A" '));
w('logo-horizontal.svg', x + B.standalone('horizontal', { mode: 'light' }));
w('logo-horizontal-claro.svg', x + B.standalone('horizontal', { mode: 'dark' }));
w('logo-empilhada.svg', x + B.standalone('stacked', { mode: 'light' }));
w('logo-empilhada-claro.svg', x + B.standalone('stacked', { mode: 'dark' }));
w('icone-app.svg', x + B.appIcon({}));
w('favicon.svg', x + B.appIcon({ small: true }).replace('width="512" height="512"', 'width="64" height="64"'));
