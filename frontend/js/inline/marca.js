// Script da página marca.html (movido do HTML para permitir CSP sem 'unsafe-inline').
const B = ConectBrand, $ = (id) => document.getElementById(id);
const big = (html, cls, px) => html.replace(`<i class="${cls}">`, `<i class="${cls}" style="font-size:${px}px">`);
$('v-h-l').innerHTML = big(B.lockup({ mode: 'light', detail: true }), 'cb-lock', 30);
$('v-h-d').innerHTML = big(B.lockup({ mode: 'dark', detail: true }), 'cb-lock', 30);
$('v-s-l').innerHTML = big(B.stacked({ mode: 'light', detail: true }), 'cb-stack', 26);
$('v-s-d').innerHTML = big(B.stacked({ mode: 'dark', detail: true }), 'cb-stack', 26);
const app = (px, small) => B.appIcon({ small }).replace('width="512" height="512"', `width="${px}" height="${px}"`);
$('v-app').innerHTML = app(150, false);
$('v-m-l').innerHTML = B.mark(120, 'x', { mode: 'light' });
$('v-m-d').innerHTML = B.mark(120, 'x', { mode: 'dark' });
$('v-m-m').innerHTML = B.mark(120, 'x', { mode: 'mono' });
const sizes = [96, 64, 40, 32, 24, 16];
const row = (mode) => sizes.map((s) => `<span class="mk-sz"><span>${B.mark(s, 'x', { mode, links: s >= 32 })}</span><small>${s}px</small></span>`).join('')
  + `<span class="mk-sz"><span>${app(32, true)}</span><small>favicon 32</small></span><span class="mk-sz"><span>${app(16, true)}</span><small>favicon 16</small></span>`;
$('sizes-l').innerHTML = row('light'); $('sizes-d').innerHTML = row('dark');
$('fav-d').innerHTML = app(16, true); $('fav-l').innerHTML = app(16, true);
