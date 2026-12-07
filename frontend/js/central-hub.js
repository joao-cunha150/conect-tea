/* =====================================================================
   CENTRAL DE FERRAMENTAS — componente compartilhado (Início e página Ferramentas)
   Organiza os recursos do Conect TEA pelos objetivos da plataforma, em 4 grupos:
   Comunicação · Rotina e autonomia · Aprendizagem e inclusão · Informação e orientação.
   Só usa endereços que já existem (nenhuma funcionalidade nova ou duplicada).
   Uso: CentralHub.render({ titulo, nivel: 'h2', compacto: false })  → HTML
   ===================================================================== */
(function () {
  const ic = (n) => (typeof ICONS !== 'undefined' && (ICONS[n] || ICONS.star)) || '';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const GRUPOS = [
    {
      id: 'comunicacao', mod: 'comunica', icone: 'messageCircle', nome: 'Comunicação',
      proposito: 'Dizer o que precisa, do jeito que funciona para você.',
      principal: { href: 'configuracoes-ferramentas.html?modo=comunicacao', icone: 'messageCircle', nome: 'Cartões de comunicação', desc: 'Frases prontas para mostrar ou ouvir em voz alta quando falar é difícil.' },
      itens: [
        { href: 'simulador.html', icone: 'users', nome: 'Simulador social', desc: 'Pratique conversas do dia a dia' },
        { href: 'chat.html', icone: 'sparkles', nome: 'Conect IA', desc: 'Tire dúvidas com linguagem simples' },
      ],
    },
    {
      id: 'rotina', mod: 'rotina', icone: 'calendarClock', nome: 'Rotina e autonomia',
      proposito: 'Antecipar o dia e fazer uma coisa de cada vez.',
      principal: { href: 'minha-rotina.html', icone: 'listChecks', nome: 'Minha Rotina', desc: 'Organize o dia em etapas visuais, com "agora", "depois" e progresso.' },
      itens: [
        { href: 'configuracoes-ferramentas.html?modo=respiracao', icone: 'wind', nome: 'Respiração guiada', desc: 'Um minuto para acalmar' },
        { href: 'ferramentas.html#ferramentas-rapidas', icone: 'timer', nome: 'Ferramentas do dia a dia', desc: 'Foco, tempo, checklist e mais' },
      ],
    },
    {
      id: 'aprendizagem', mod: 'brincar', icone: 'puzzlePiece', nome: 'Aprendizagem e inclusão',
      proposito: 'Entender outros pontos de vista, sem certo nem errado.',
      principal: { href: 'mundo-tea.html', icone: 'globe', nome: 'Mundo TEA', desc: 'Histórias interativas com personagens e situações do dia a dia.' },
      itens: [
        { href: 'mundo-tea.html#historias', icone: 'bookOpen', nome: 'Histórias', desc: '11 histórias para ler e escolher' },
        { href: 'mundo-tea.html#personagens', icone: 'users', nome: 'Personagens', desc: 'Quem aparece nas histórias' },
      ],
    },
    {
      id: 'informacao', mod: 'saber', icone: 'lightbulb', nome: 'Informação e orientação',
      proposito: 'Conhecimento confiável, com fonte, para todas as pessoas.',
      principal: { href: 'conhecimento.html', icone: 'lightbulb', nome: 'Central de Conhecimento', desc: '15 temas sobre o autismo e 12 guias de como agir no dia a dia, em linguagem clara.' },
      itens: [
        { href: 'conhecimento.html?grupo=guias', icone: 'compass', nome: 'Como agir no dia a dia', desc: '12 guias práticos na Central de Conhecimento' },
        { href: 'familias-educadores.html', icone: 'users', nome: 'Famílias e Educadores', desc: 'Orientações para quem apoia' },
        { href: 'biblioteca.html', icone: 'bookMarked', nome: 'Biblioteca', desc: 'Materiais com a fonte original' },
      ],
    },
  ];

  function grupo(g, nivel, compacto) {
    const hn = nivel === 'h2' ? 'h3' : 'h4';
    const p = g.principal;
    return `<section class="hub-group" data-mod="${g.mod}" aria-labelledby="hub-${g.id}">
      <header class="hub-group-h">
        <span class="hub-group-ic" aria-hidden="true">${ic(g.icone)}</span>
        <div><${hn} id="hub-${g.id}">${esc(g.nome)}</${hn}>${compacto ? '' : `<p>${esc(g.proposito)}</p>`}</div>
      </header>
      <a class="hub-main" href="${p.href}">
        <span class="hub-main-ic" aria-hidden="true">${ic(p.icone)}</span>
        <span class="hub-main-t"><strong>${esc(p.nome)}</strong><small>${esc(p.desc)}</small></span>
        <span class="hub-main-go" aria-hidden="true">Abrir ${ic('arrowRight')}</span>
      </a>
      <ul class="hub-items" role="list">${g.itens.map((i) => `<li><a href="${i.href}"><span class="hub-item-ic" aria-hidden="true">${ic(i.icone)}</span><span><strong>${esc(i.nome)}</strong><small>${esc(i.desc)}</small></span><i aria-hidden="true">${ic('chevronRight')}</i></a></li>`).join('')}</ul>
    </section>`;
  }

  function render(opts = {}) {
    const nivel = opts.nivel || 'h2';
    const titulo = opts.titulo || 'Central de Ferramentas';
    const sub = opts.subtitulo || 'Tudo o que o Conect TEA oferece, organizado pelo que você quer fazer agora.';
    return `<section class="hub${opts.compacto ? ' hub--compacto' : ''}" id="${opts.id || 'central-de-ferramentas'}" aria-labelledby="hub-h">
      <div class="hub-head">
        <div><${nivel} id="hub-h" class="hub-title">${esc(titulo)}</${nivel}><p class="hub-sub">${esc(sub)}</p></div>
        ${opts.link ? `<a class="hub-all" href="${opts.link.href}">${esc(opts.link.texto)} ${ic('arrowRight')}</a>` : ''}
      </div>
      <div class="hub-grid">${GRUPOS.map((g) => grupo(g, nivel, opts.compacto)).join('')}</div>
    </section>`;
  }

  window.CentralHub = { GRUPOS, render };
})();
