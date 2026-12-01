// Script da página index.html (movido do HTML para permitir CSP sem 'unsafe-inline').
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const $ = (id) => document.getElementById(id);
document.querySelectorAll('[data-toggle-theme]').forEach((b) => b.addEventListener('click', () => toggleTheme()));
const brandHtml = () => ConectBrand.lockup();
$('landing-brand').innerHTML = brandHtml();
$('foot-brand').innerHTML = brandHtml();
const themeIco = document.documentElement.getAttribute('data-theme') === 'light' ? ICONS.moon : ICONS.sun;
$('theme-icon').innerHTML = themeIco; $('theme-icon-foot').innerHTML = themeIco;
$('cta-conversa').innerHTML = ICONS.messageCircle + ' Iniciar conversa';
$('cta-biblioteca').innerHTML = ICONS.bookOpen + ' Biblioteca';
$('cta-ia').innerHTML = 'Conversar com a IA ' + ICONS.arrowRight;
$('year').textContent = new Date().getFullYear();
['comfort-nav', 'comfort-main', 'comfort-foot'].forEach((i) => ConectComfort.mount($(i)));
$('tr1').innerHTML = ICONS.checkCircle; $('tr2').innerHTML = ICONS.messageCircle; $('tr3').innerHTML = ICONS.volume;
$('co-mark').innerHTML = ConectBrand.mark(26, 'lp-mini-mark');
$('final-mark').innerHTML = ConectBrand.mark(96, 'lp-big-mark', { mode: 'dark' });
$('orb-win').innerHTML = ConectBrand.mark(34, 'lp-mini-mark');
$('ic-foco').innerHTML = ICONS.timer; $('ic-check').innerHTML = ICONS.listChecks; $('ic-agenda').innerHTML = ICONS.calendarClock; $('ic-sons').innerHTML = ICONS.volume;

// Números: tudo calculado a partir do catálogo real e dos cenários do simulador
const R = CATALOG_RESOURCES, T = CATALOG_THEMES;
const TYPES = [['artigo', 'Artigos', '#5A93E0'], ['video', 'Vídeos', '#F0806B'], ['podcast', 'Podcasts', '#54B27A'], ['livro', 'Livros', '#8B6FD6'], ['cartilha', 'Cartilhas', '#3BB3C4'], ['pdf', 'PDFs', '#F2B84B']];
const byTheme = T.map((t) => ({ ...t, n: R.filter((r) => r.theme === t.slug).length }));
const byType = TYPES.map(([k, n, c]) => ({ k, n, c, v: R.filter((r) => r.type === k).length })).filter((x) => x.v);
const nSim = typeof SIM_SCENARIOS !== 'undefined' ? SIM_SCENARIOS.length : 0;
$('hero-stats').innerHTML = [[R.length, 'materiais na Biblioteca'], [T.length, 'temas'], [byType.length, 'formatos'], [nSim, 'cenários no simulador']].filter((x) => x[0])
  .map(([v, l]) => `<li><b>${v}</b><span>${l}</span></li>`).join('');
$('sim-meta').textContent = nSim ? `${nSim} cenários · ${nSim * 12} respostas para explorar` : '';
$('big-total').textContent = R.length;
$('num-text').textContent = 'Artigos, vídeos, livros, podcasts, cartilhas e PDFs, sempre com a fonte original.';
const max = Math.max(...byTheme.map((t) => t.n));
$('bars-theme').innerHTML = byTheme.map((t) => `<div class="lp-bar" style="--c:${t.color}"><span>${esc(t.name)}</span><span class="lp-track"><i style="width:${(t.n / max * 100).toFixed(1)}%"></i></span><em>${t.n}</em></div>`).join('');
$('legend-type').innerHTML = byType.map((x) => `<span style="--c:${x.c}"><i></i>${x.n} <em>${x.v}</em></span>`).join('');

// Propósito: as seis frentes, como um índice (uma frase cada)
const cards = [
  { c: '#5A93E0', title: 'Biblioteca de materiais', text: 'Artigos, vídeos, livros, podcasts e cartilhas organizados por tema, sempre com a fonte original.' },
  { c: '#3CC8E4', title: 'Conect IA', text: 'Tira dúvidas sobre comunicação, rotina e direitos e indica materiais. Não substitui um profissional.' },
  { c: '#54B27A', title: 'Rotina e Organização', text: 'Checklist, agenda com lembretes e um plano pessoal para ter mais previsibilidade e autonomia.' },
  { c: '#F2B84B', title: 'Percepções Sensoriais', text: 'Conteúdos sobre estímulos sensoriais e uma ferramenta de respiração guiada.' },
  { c: '#EE6F5A', title: 'Modo crise', text: 'Interface de baixo estímulo, com passos simples para situações de sobrecarga.' },
  { c: '#8B6FD6', title: 'Seu espaço', text: 'Favoritos, histórico de leitura, tema e tamanho do texto para uma leitura confortável.' },
];
$('landing-cards').innerHTML = cards.map((c, i) => `<li class="rv" style="--c:${c.c}"><span class="n">${String(i + 1).padStart(2, '0')}</span><div><h3>${c.title}</h3><p>${c.text}</p></div></li>`).join('');

// Materiais reais do catálogo
const kinds = { video: ['Vídeo', ICONS.play, '#F0806B'], artigo: ['Artigo', ICONS.fileText, '#5A93E0'], cartilha: ['Cartilha', ICONS.bookOpen, '#3BB3C4'], podcast: ['Podcast', ICONS.volume, '#54B27A'] };
const themeOf = (r) => T.find((t) => t.slug === r.theme) || T[0];
const pick = (t) => R.find((x) => x.type === t);
$('land-rel-list').innerHTML = ['video', 'artigo', 'cartilha'].map((t) => { const r = pick(t);
  return r ? `<div class="lp-rel-i" style="--c:${kinds[t][2]}"><span class="g">${kinds[t][1]}</span><strong>${esc(r.title)}</strong><small>${kinds[t][0]} · ${r.min} min</small></div>` : ''; }).join('');
{ const r = pick('video'); if (r) { const th = themeOf(r); $('co-mat').style.setProperty('--c', th.color);
  $('co-mat').innerHTML = `<span class="lp-co-tag">${esc(th.name)} · ${kinds.video[0]}</span><b>${esc(r.title)}</b><small>${r.min} min · fonte original</small><span class="lp-co-play">${ICONS.play}</span>`; } }
const usedThemes = new Set();
$('mats').innerHTML = ['artigo', 'video', 'podcast', 'cartilha'].map((t) => { const r = R.find((x) => x.type === t && !usedThemes.has(x.theme)); if (r) usedThemes.add(r.theme); return r; }).filter(Boolean).map((r) => {
  const th = themeOf(r), k = kinds[r.type] || [r.type, ICONS.fileText, th.color];
  return `<li class="rv"><a class="lp-mat" href="entrar.html" style="--c:${th.color}" aria-label="${esc(r.title)} — entre para abrir">
    <span class="g" aria-hidden="true">${k[1]}</span>
    <span class="b"><small><i></i>${esc(th.name)} · ${k[0]} · ${r.min} min</small><strong>${esc(r.title)}</strong><span>${esc(r.summary)}</span></span><span class="go" aria-hidden="true">${ICONS.arrowRight}</span></a></li>`;
}).join('');

// Ferramentas: sons reais e respiração (mesma sequência e ritmo da ferramenta: 2 s por etapa)
$('sounds').innerHTML = ['Chuva', 'Ondas do mar', 'Floresta', 'Ruído branco', 'Vento suave', 'Silêncio guiado'].map((s) => `<i>${s}</i>`).join('');
(function breathing() {
  const el = $('breath'), label = el.querySelector('span'), seq = [['Inspire', 'in'], ['Segure', 'hold'], ['Expire', 'out'], ['Segure', 'rest']];
  let i = 0, timer = null;
  const show = () => { label.textContent = seq[i][0]; el.dataset.s = seq[i][1]; };
  const tick = () => { i = (i + 1) % seq.length; show(); };
  const start = () => { if (!timer) { show(); timer = setInterval(tick, 2000); } };
  const stop = () => { clearInterval(timer); timer = null; };
  show();
  if ('IntersectionObserver' in window) new IntersectionObserver((l) => l.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: .3 }).observe(el);
  else start();
})();

// Modo crise: os cinco passos do próprio recurso
$('crisis-steps').innerHTML = [
  ['Reduza os estímulos', 'Se for possível, diminua luz, som, movimento e outras demandas do ambiente.'],
  ['Dê espaço', 'Evite tocar ou exigir contato visual sem consentimento.'],
  ['Use comunicação simples', 'Prefira frases curtas e tempo suficiente para resposta.'],
  ['Ofereça escolhas pequenas', 'Duas opções simples podem ser mais fáceis do que perguntas muito abertas.'],
  ['Respeite o tempo', 'A pessoa pode precisar de tempo e silêncio para se reorganizar.'],
].map(([t, d], i) => `<li class="rv"><b>${i + 1}</b><strong>${t}</strong><p>${d}</p></li>`).join('');

// Conforto sensorial: três modos, descritos sem depender do modo atual da página
const modes = [
  ['default', 'Padrão', 'Efeitos completos: as peças flutuam devagar, há vidro e brilho suaves e os blocos entram ao rolar.'],
  ['calm', 'Calmo', 'Nada se move sozinho. Sem vidro desfocado e com brilho reduzido; só mudanças curtas de estado.'],
  ['minimal', 'Mínimo', 'Zero animação, superfícies sólidas e peças chapadas, sem sombra nem profundidade.'],
];
$('modes').innerHTML = modes.map(([k, n, d]) => `<li class="lp-mode" data-for="${k}"><button type="button" data-set="${k}" aria-pressed="false"><b>${n}</b><span>${d}</span></button></li>`).join('');
$('modes').addEventListener('click', (e) => { const b = e.target.closest('[data-set]'); if (b) ConectComfort.set(b.dataset.set); });
const markMode = () => { const m = ConectComfort.get(); document.querySelectorAll('.lp-mode').forEach((e) => { const on = e.dataset.for === m; e.classList.toggle('on', on); e.firstChild.setAttribute('aria-pressed', String(on)); }); };
markMode(); document.addEventListener('conect:comfort', markMode);

// Perguntas frequentes (respostas tiradas dos textos do próprio sistema)
$('faq').innerHTML = [
  ['O que é o Conect TEA?', 'Uma plataforma digital criada para reunir informação, recursos educativos e ferramentas de apoio relacionadas ao Transtorno do Espectro Autista (TEA). É um projeto acadêmico de Técnico em Informática.'],
  ['A Conect IA substitui um profissional?', 'Não. É um assistente educativo para perguntas sobre comunicação, rotina, inclusão e acessibilidade. O conteúdo não substitui avaliação, diagnóstico ou atendimento profissional.'],
  ['De onde vêm os materiais?', 'São materiais de fontes públicas, organizados por tema e formato. Cada um leva à fonte original.'],
  ['Para que serve criar uma conta?', 'Para salvar favoritos, conversar com a IA, acompanhar o histórico de leitura e montar seu plano.'],
  ['Onde fica o contato de apoio do Modo crise?', 'Ele fica salvo no seu navegador, para aparecer rapidamente na tela do Modo crise.'],
  ['E se for uma emergência?', 'Se houver risco imediato de ferimento, dificuldade para respirar, perda de consciência ou outra emergência médica, procure o serviço de emergência da sua região.'],
].map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');

if (localStorage.getItem('conectTea:token')) {
  $('cta-conversa').href = 'painel.html';
  $('cta-biblioteca').href = 'painel.html';
  $('cta-ia').href = 'chat.html?novo=1';
}

// Barra do topo ganha fundo ao rolar
const nav = document.querySelector('.lp-nav');
const onScroll = () => nav.classList.toggle('on', window.scrollY > 12);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Entrada suave ao rolar (só quando há suporte e o movimento está permitido)
(function reveal() {
  const calm = document.documentElement.getAttribute('data-comfort') !== 'default' || document.documentElement.classList.contains('reduce-motion')
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  if (calm) return;
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
})();

// Volta da exclusão de conta (configuracoes-perfil): confirma, de forma clara e acessível, que deu certo.
(() => {
  if (new URLSearchParams(location.search).get('conta') !== 'excluida') return;
  const main = document.getElementById('conteudo');
  if (!main) return;
  const aviso = document.createElement('div');
  aviso.className = 'alert alert-success';
  aviso.setAttribute('role', 'status');
  aviso.style.cssText = 'max-width:960px;margin:16px auto;';
  aviso.textContent = 'Sua conta e os dados dela guardados no servidor foram excluídos. Obrigado por ter usado o Conect TEA.';
  main.prepend(aviso);
  history.replaceState(null, '', location.pathname);
})();
