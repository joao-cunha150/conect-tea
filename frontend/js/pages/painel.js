// Início — layout com menu lateral, banner, 10 temas e destaques.
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'painel');
  const $ = (id) => document.getElementById(id);
  const count = (fn) => CATALOG_RESOURCES.filter(fn).length;

  $('hero-logo').innerHTML = window.conectPuzzleSvg('hm2-puzzle');

  const R = CATALOG_RESOURCES;
  $('home-stats').innerHTML = [
    ['bookOpen', R.length, 'materiais selecionados'], ['compass', CATALOG_THEMES.length, 'temas organizados'],
    ['play', count((r) => r.type === 'video'), 'vídeos'], ['bookMarked', count((r) => r.type === 'livro' || r.type === 'pdf' || r.type === 'cartilha'), 'livros, PDFs e cartilhas'],
  ].map(([ic, n, l]) => `<div class="hm2-stat"><span>${ICONS[ic]}</span><div><b>${n}</b><small>${l}</small></div></div>`).join('');

  const themes = [
    ['bookOpen', 'Entendendo o TEA', 'Conceitos, sinais, níveis e legislação.', 'entendendo'],
    ['messageCircle', 'Comunicação', 'Estratégias e recursos para se conectar.', 'comunicacao'],
    ['volume', 'Sensorial', 'Estímulos, sobrecarga e apoio.', 'sensorial'],
    ['calendar', 'Rotina', 'Organização, previsibilidade e autonomia.', 'rotina'],
    ['shield', 'Direitos', 'Informações sobre inclusão e leis.', 'direitos'],
    ['bookMarked', 'Educação', 'Recursos para a escola, professores e famílias.', 'educacao'],
    ['target', 'Vida Adulta', 'Trabalho, independência e projetos de vida.', 'vida-adulta'],
    ['heart', 'Saúde e Bem-estar', 'Apoio emocional e qualidade de vida.', 'bem-estar'],
    ['users', 'Família', 'Orientação, acolhimento e suporte.', 'familia'],
    ['starFilled', 'Recursos Extras', 'Livros, vídeos, podcasts e muito mais.', ''],
  ];
  $('home-themes').innerHTML = themes.map(([ic, t, d, slug]) => `
    <a class="hm2-theme" href="biblioteca.html${slug ? '?categoria=' + slug : ''}">
      <span class="hm2-ic">${ICONS[ic]}</span>
      <strong>${t}</strong><p>${d}</p>
      <span class="hm2-go">${ICONS.arrowLeft}</span>
      <small>${slug ? count((r) => r.theme === slug) : CATALOG_RESOURCES.length} materiais</small>
    </a>`).join('');

  const feats = [
    ['Vídeo', 'play', 'Comunicação e TEA', 'Vídeos selecionados para entender diferentes formas de comunicação.', '?tipo=video&categoria=comunicacao', '#2f7dff,#7a3df0'],
    ['Livro', 'bookMarked', 'Materiais para conhecer o TEA', 'Livros e cartilhas digitais para aprofundar o aprendizado.', '?tipo=livro', '#f2a53a,#e2555a'],
    ['Artigo', 'fileText', 'Informação confiável', 'Artigos e materiais educativos organizados por tema.', '?tipo=artigo&categoria=entendendo', '#25b79a,#2f7dff'],
    ['Vídeo', 'play', 'Rotina e autonomia', 'Conteúdos sobre previsibilidade, organização e apoio.', '?tipo=video&categoria=rotina', '#8b5cf6,#22a6e8'],
  ];
  $('home-feat').innerHTML = feats.map(([tag, ic, t, d, q, g]) => `
    <a class="hm2-card" href="biblioteca.html${q}">
      <div class="hm2-card-img" style="--g1:${g.split(',')[0]};--g2:${g.split(',')[1]}"><span class="hm2-pill">${ICONS[ic]} ${tag}</span><span class="hm2-card-big">${ICONS[ic]}</span></div>
      <div class="hm2-card-tx"><strong>${t}</strong><p>${d}</p></div>
    </a>`).join('');
})();
