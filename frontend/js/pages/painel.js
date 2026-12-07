// ============================================================
// Início (Painel) — resumo REAL da atividade da pessoa que está logada.
// Nada aqui é inventado: os dados vêm de GET /api/dashboard (banco de dados) e, só para o plano,
// dos objetivos que a própria pessoa salvou em "Meu plano" (ficam no navegador). Sem dados, cada
// bloco mostra um estado vazio que explica o que fazer.
//
// Composição (v2): saudação útil + duas ações → "Seu dia" num único painel (rotina, checklist e próxima
// etapa) → "Continue de onde parou" em lista → coluna lateral com Conect IA, plano e ferramentas rápidas.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'painel');
  // Catálogo (faixa "A Biblioteca em cores") carregado em paralelo com os dados do painel, sem bloquear a abertura da página.
  const catalogo = window.ConectCatalogo ? ConectCatalogo.carregar().catch(() => {}) : Promise.resolve();

  const $ = (id) => document.getElementById(id);
  const root = $('dash-root');
  const esc = escapeHtml;
  const ic = (n) => (typeof ICONS !== 'undefined' && ICONS[n]) || '';

  { const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); $('dash-date').textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1); }
  if ($('dash-av')) $('dash-av').innerHTML = avatarInnerHtml(user);
  if ($('p5-btn-ic')) $('p5-btn-ic').innerHTML = ic('arrowRight');

  // ---------- utilitários ----------
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const listaPt = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} e ${arr[arr.length - 1]}`);
  const parseDate = (s) => { if (!s) return null; const d = new Date(String(s).replace(' ', 'T')); return Number.isNaN(d.getTime()) ? null : d; };
  const hhmm = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const ddmm = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  function quando(s) {                       // "hoje", "ontem", "há 3 dias" ou a data
    const d = parseDate(s); if (!d) return '';
    const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const n = Math.round((dia(new Date()) - dia(d)) / 86400000);
    return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : n < 7 ? `há ${n} dias` : formatDate(d.toISOString());
  }
  function vencimento(dueAt) {               // compara com o relógio do navegador (a data foi digitada no horário local)
    const d = parseDate(dueAt);
    if (!d) return { texto: 'Sem data', cls: '' };
    const agora = new Date();
    if (d < agora) return { texto: `Atrasado · ${ddmm(d)} ${hhmm(d)}`, cls: 'overdue' };
    if (d.toDateString() === agora.toDateString()) return { texto: `Hoje · ${hhmm(d)}`, cls: 'today' };
    return { texto: `${ddmm(d)} ${hhmm(d)}`, cls: '' };
  }
  const limpaTexto = (s) => { const t = String(s || '').replace(/[*#_`>~]/g, '').replace(/\s+/g, ' ').trim(); return t.length > 90 ? t.slice(0, 90).trim() + '…' : t; };
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };

  // ---------- plano (objetivos salvos pelo usuário) ----------
  function planoReal() {
    // ConectExperience é uma "const" global (não é propriedade de window): lê-se pelo nome, como nas outras páginas.
    const exp = typeof ConectExperience !== 'undefined' ? ConectExperience : null;
    if (!exp || !exp.hasGoals()) return null;
    const goals = exp.getGoals();
    const estados = exp.getTasks();
    const etapas = exp.taskList();
    const p = { ...exp.progress(), ...exp.setup() };   // percent = plano configurado (temas escolhidos / disponíveis); done/total = etapas
    return { ...p, objetivos: exp.goalCatalog.filter((g) => goals.includes(g.id)).map((g) => g.label), etapas: etapas.map((t) => ({ ...t, feita: !!estados[t.id] })), pendentes: etapas.filter((t) => !estados[t.id]) };
  }

  const vazio = (icone, titulo, texto, href, rotulo) => `
    <div class="pn-empty">
      <span class="pn-empty-ic" aria-hidden="true">${ic(icone)}</span>
      <div><strong>${titulo}</strong><p>${texto}</p></div>
      ${href ? `<a class="pn-link-btn" href="${href}">${rotulo}</a>` : ''}
    </div>`;
  const vazioLinha = (texto, href, rotulo) => `<p class="pn-none">${texto} <a href="${href}">${rotulo}</a></p>`;
  const cabeca = (id, titulo, link) => `<div class="pn-sec-head"><h2 id="${id}" tabindex="-1">${titulo}</h2>${link || ''}</div>`;

  // ---------- "Seu dia": rotina + checklist + próxima etapa, num só painel ----------
  function listaLembretes(r) {
    if (!r.items.length) return vazioLinha('Nenhum lembrete pendente.', 'configuracoes-ferramentas.html?modo=agenda', 'Criar um lembrete');
    const itens = r.items.map((l) => {
      const v = vencimento(l.dueAt);
      return `<li><label class="pn-check"><input type="checkbox" data-toggle="reminders" data-id="${l.id}" aria-label="Concluir lembrete: ${esc(l.title)}">
        <span class="pn-check-box" aria-hidden="true"></span><span class="pn-check-t"><strong>${esc(l.title)}</strong><small class="pn-due ${v.cls}">${esc(v.texto)}</small></span></label></li>`;
    }).join('');
    const mais = r.pending > r.items.length ? `<p class="pn-more">e mais ${r.pending - r.items.length} na agenda</p>` : '';
    return `<ul class="pn-list">${itens}</ul>${mais}`;
  }
  function listaChecklist(c) {
    if (!c.total) return vazioLinha('Seu checklist está vazio.', 'configuracoes-ferramentas.html?modo=checklist', 'Adicionar itens');
    if (!c.pending) return `<p class="pn-none">Tudo concluído: ${c.done} de ${c.total} itens. <a href="configuracoes-ferramentas.html?modo=checklist">Abrir o checklist</a></p>`;
    const itens = c.items.map((i) => `<li><label class="pn-check"><input type="checkbox" data-toggle="checklist" data-id="${i.id}" aria-label="Concluir: ${esc(i.label)}">
        <span class="pn-check-box" aria-hidden="true"></span><span class="pn-check-t"><strong>${esc(i.label)}</strong></span></label></li>`).join('');
    const mais = c.pending > c.items.length ? `<p class="pn-more">e mais ${c.pending - c.items.length} no checklist</p>` : '';
    return `<ul class="pn-list">${itens}</ul>${mais}`;
  }
  function secaoDia(d, plano) {
    const r = d.reminders, c = d.checklist;
    const atualPlano = plano && plano.pendentes[0];
    if (!r.pending && !c.total && !atualPlano) {
      return `<section class="pn-panel pn-day pn-day--livre" data-card="hoje" aria-labelledby="dash-dia-h">
        ${cabeca('dash-dia-h', 'Seu dia', '<a class="pn-link" href="configuracoes-ferramentas.html?modo=agenda">Abrir agenda →</a>')}
        <div class="pn-livre">
          <span class="pn-livre-art" aria-hidden="true"></span>
          <div><strong>Seu dia está livre por enquanto</strong>
            <p>Organize o que vem pela frente do jeito que funciona para você: lembretes com horário, uma lista de passos ou uma rotina visual.</p>
            <div class="pn-livre-acoes">
              <a class="btn btn-sm" href="configuracoes-ferramentas.html?modo=agenda">${ic('bell')}<span>Criar um lembrete</span></a>
              <a class="btn btn-sm" href="configuracoes-ferramentas.html?modo=checklist">${ic('listChecks')}<span>Montar um checklist</span></a>
              <a class="btn btn-sm" href="minha-rotina.html">${ic('calendarClock')}<span>Abrir Minha Rotina</span></a>
            </div></div>
        </div>
      </section>`;
    }
    const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
    const atual = plano && plano.pendentes[0];
    return `<section class="pn-panel pn-day" data-card="hoje" aria-labelledby="dash-dia-h">
      ${cabeca('dash-dia-h', 'Seu dia', '<a class="pn-link" href="configuracoes-ferramentas.html?modo=agenda">Abrir agenda →</a>')}
      <div class="pn-day-cols">
        <div class="pn-day-col">
          <div class="pn-day-top"><b>${r.pending}</b><span>${r.pending === 1 ? 'lembrete pendente' : 'lembretes pendentes'}</span></div>
          ${listaLembretes(r)}
        </div>
        <div class="pn-day-col">
          <div class="pn-day-top"><b>${c.total ? `${c.done}<small>/${c.total}</small>` : '0'}</b><span>${c.total ? 'itens do checklist feitos' : 'itens no checklist'}</span></div>
          ${c.total ? `<span class="pn-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>` : ''}
          ${listaChecklist(c)}
        </div>
      </div>
      ${atual ? `<a class="pn-next" href="${atual.href}"><span class="pn-next-k">Próxima etapa do plano</span><strong>${esc(atual.label)}</strong><i aria-hidden="true">${ic('arrowRight')}</i></a>` : ''}
    </section>`;
  }

  // ---------- "Continue de onde parou" e favoritos: em lista, sem cartões ----------
  const minutos = (r) => { const meta = TYPE_META[r.type] || TYPE_META.artigo; return `${r.read_minutes} ${meta.unit}`; };
  function linhaMaterial(r, { fav = false } = {}) {
    const meta = TYPE_META[r.type] || TYPE_META.artigo, c = r.category_color || '#5A93E0', cta = resourceHref(r), src = sourceName(r.external_url);
    const heart = (r.is_favorite || fav) ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
    return `<li class="pn-row" data-resource-id="${r.id}" style="--c:${c}">
      <span class="pn-row-ic" aria-hidden="true">${meta.icon()}</span>
      <div class="pn-row-t"><a class="main" href="artigo.html?id=${r.id}">${esc(r.title)}</a>
        <small><i aria-hidden="true"></i>${esc(r.category_name || 'Geral')} · ${meta.label} · ${minutos(r)}${src ? ` · ${esc(src)}` : ''}</small></div>
      <button type="button" class="pn-heart" data-fav-toggle="${r.id}" aria-label="Favoritar: ${esc(r.title)}" title="Favoritar">${heart}</button>
      <a class="pn-open" href="${esc(cta.href)}" ${cta.external ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="${meta.cta}: ${esc(r.title)}${cta.external ? ' (abre em outra aba)' : ''}">${meta.cta}</a>
    </li>`;
  }
  function secaoHistorico(h) {
    return `<section class="pn-panel" data-card="historico" aria-labelledby="dash-hist-h">
      ${cabeca('dash-hist-h', 'Continue de onde parou', h.total ? '<a class="pn-link" href="historico.html">Ver histórico →</a>' : '')}
      ${h.items.length ? `<ul class="pn-rows" data-grid="historico">${h.items.map((r) => linhaMaterial(r)).join('')}</ul>`
        : vazio('history', 'Você ainda não abriu nenhum material', 'Os materiais que você abrir aparecem aqui para continuar depois.', 'biblioteca.html', 'Explorar a Biblioteca')}
    </section>`;
  }
  function secaoFavoritos(f) {
    return `<section class="pn-panel" data-card="favoritos" aria-labelledby="dash-fav-h">
      ${cabeca('dash-fav-h', 'Seus favoritos', f.total ? `<a class="pn-link" href="favoritos.html">Ver todos (${f.total}) →</a>` : '')}
      ${f.items.length ? `<ul class="pn-rows" data-grid="favoritos">${f.items.map((r) => linhaMaterial(r, { fav: true })).join('')}</ul>`
        : vazio('heart', 'Você ainda não favoritou nenhum material', 'Toque no coração de um material para guardá-lo aqui.', 'biblioteca.html', 'Ver a Biblioteca')}
    </section>`;
  }

  // ---------- coluna lateral ----------
  function cardIA(cv) {
    const prefixo = (c) => (c.lastRole === 'assistant' ? 'IA: ' : 'Você: ');
    const ultima = cv.items[0];
    const sug = ['Como criar uma rotina visual em casa?', 'Como reduzir estímulos durante uma sobrecarga?', 'Quais direitos da pessoa autista existem no Brasil?'];
    return `<section class="pn-panel pn-ia" data-card="ia" aria-labelledby="dash-ia-h">
      ${cabeca('dash-ia-h', 'Conect IA', cv.total ? `<a class="pn-link" href="chat.html">Conversas (${cv.total}) →</a>` : '')}
      <form class="pn-ask" action="chat.html" method="get" role="search" aria-label="Perguntar à Conect IA">
        <input type="hidden" name="novo" value="1">
        <input type="text" name="pergunta" placeholder="Pergunte à IA…" aria-label="Sua pergunta" autocomplete="off" maxlength="300">
        <button type="submit" aria-label="Enviar pergunta">${ic('arrowRight')}</button>
      </form>
      <ul class="pn-chips" aria-label="Sugestões">${sug.map((q) => `<li><a href="chat.html?novo=1&pergunta=${encodeURIComponent(q)}">${esc(q)}</a></li>`).join('')}</ul>
      ${ultima ? `<a class="pn-last" href="chat.html?conversa=${ultima.id}"><small>Última conversa · ${esc(quando(ultima.updatedAt))}</small><strong>${esc(ultima.title)}</strong><span>${esc(prefixo(ultima) + limpaTexto(ultima.lastPreview))}</span></a>` : ''}
    </section>`;
  }
  function anel(p) {
    const R = 28, C = 2 * Math.PI * R;
    return `<div class="pn-ring" role="progressbar" aria-label="Plano configurado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.percent}"><svg viewBox="0 0 72 72" aria-hidden="true" focusable="false"><circle cx="36" cy="36" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="7"/><circle cx="36" cy="36" r="${R}" fill="none" stroke="var(--pn-amber)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p.percent / 100)).toFixed(1)}" transform="rotate(-90 36 36)"/></svg><b>${p.percent}<small>%</small></b></div>`;
  }
  function cardPlano(plano) {
    if (!plano) return `<section class="pn-panel" data-card="plano" aria-labelledby="dash-plano-h">${cabeca('dash-plano-h', 'Meu plano')}
      ${vazio('target', 'Você ainda não escolheu objetivos', 'Escolha os temas que importam para você e o Conect TEA monta etapas na Biblioteca, no chat e nas ferramentas.', 'meu-plano.html', 'Montar meu plano')}
      <p class="pn-note">O plano fica salvo neste navegador.</p></section>`;
    return `<section class="pn-panel" data-card="plano" aria-labelledby="dash-plano-h">
      ${cabeca('dash-plano-h', 'Meu plano', '<a class="pn-link" href="meu-plano.html">Abrir →</a>')}
      <div class="pn-plan">${anel(plano)}<p><strong>${plano.selected} de ${plano.total}</strong> temas no plano · plano configurado</p></div>
      ${plano.objetivos.length ? `<p class="pn-goals">${plano.objetivos.map((o) => `<span>${esc(o)}</span>`).join('')}</p>` : ''}
      <p class="pn-note">O plano fica salvo neste navegador.</p>
    </section>`;
  }
  function cardFerramentas() {
    const t = [['configuracoes-ferramentas.html?modo=respiracao', 'wind', 'Respirar', 'Respiração guiada'], ['configuracoes-ferramentas.html?modo=foco', 'timer', 'Modo foco', 'Uma atividade por vez'], ['simulador.html', 'users', 'Simulador social', 'Pratique conversas'], ['configuracoes-ferramentas.html?modo=crise', 'lifebuoy', 'Modo crise', 'Baixo estímulo', true]];
    return `<section class="pn-panel" data-card="ferramentas" aria-labelledby="dash-ft-h">
      ${cabeca('dash-ft-h', 'Ferramentas', '<a class="pn-link" href="ferramentas.html">Central →</a>')}
      <ul class="pn-tools">${t.map(([href, icone, nome, sub, sos]) => `<li><a href="${href}"${sos ? ' class="sos"' : ''}><span class="pn-tool-ic" aria-hidden="true">${ic(icone)}</span><span><strong>${nome}</strong><small>${sub}</small></span></a></li>`).join('')}</ul>
    </section>`;
  }

  // ---------- "Seu Conect TEA": atalhos grandes para as áreas principais, cada um na cor do seu módulo ----------
  function atalhosModulos() {
    const A = [
      ['minha-rotina.html', 'rotina', 'calendarClock', 'Minha Rotina', 'Seu dia em etapas visuais'],
      ['comunicador.html', 'comunica', 'volumeUp', 'Comunicador', 'Monte e fale sua mensagem'],
      ['conhecimento.html', 'saber', 'lightbulb', 'Central de Conhecimento', '15 temas explicados'],
      ['situacoes.html', 'cotidiano', 'compass', 'Situações do cotidiano', 'Como agir com respeito'],
      ['mundo-tea.html', 'brincar', 'star', 'Mundo TEA', 'Desafios e histórias'],
      ['ferramentas.html', 'rotina', 'wind', 'Ferramentas', 'Respirar, focar, acalmar'],
    ];
    return `<section class="pn-mods" aria-labelledby="dash-mods-h">
      <h2 id="dash-mods-h" class="pn-mods-h">Seu Conect TEA</h2>
      <ul>${A.map(([href, mod, icone, nome, sub]) => `<li><a href="${href}" class="pn-mod" data-mod="${mod}">
        <span class="pn-mod-ic" aria-hidden="true">${ic(icone)}</span><strong>${nome}</strong><small>${sub}</small>
        <i class="pn-mod-go" aria-hidden="true">${ic('arrowRight')}</i></a></li>`).join('')}</ul>
    </section>`;
  }

  // ---------- "A Biblioteca em cores": uma faixa fina, cada trecho abre o tema ----------
  function faixaBiblioteca(lib) {
    const temas = typeof CATALOG_THEMES !== 'undefined' && typeof CATALOG_RESOURCES !== 'undefined'
      ? CATALOG_THEMES.map((t) => ({ t, n: CATALOG_RESOURCES.filter((r) => r.theme === t.slug).length })) : [];
    return `<section class="pn-lib" data-card="biblioteca" aria-labelledby="dash-lib-h">
      <div class="pn-lib-t"><b>${lib.total}</b><div><h2 id="dash-lib-h" tabindex="-1">materiais na Biblioteca</h2><p>Artigos, vídeos, livros, podcasts e cartilhas, sempre com a fonte original.</p></div></div>
      ${temas.length ? `<nav class="pn-spectrum" aria-label="Abrir a Biblioteca por tema">${temas.map(({ t, n }) => `<a href="biblioteca.html?categoria=${encodeURIComponent(t.slug)}" style="--c:${t.color};flex:${n}" title="${esc(t.name)} · ${n}"><i></i><span>${esc(t.short || t.name)}</span><em>${n}</em></a>`).join('')}</nav>` : ''}
      <a class="pn-link" href="biblioteca.html">Abrir a Biblioteca →</a>
    </section>`;
  }

  // ---------- texto de abertura (frases só com o que existe) ----------
  function resumoDoBanner(d, plano) {
    const partes = [];
    if (d.reminders.pending) partes.push(plural(d.reminders.pending, 'lembrete pendente', 'lembretes pendentes'));
    if (d.checklist.pending) partes.push(plural(d.checklist.pending, 'item do checklist por fazer', 'itens do checklist por fazer'));
    if (plano && plano.pendentes.length) partes.push(plural(plano.pendentes.length, 'etapa do plano a concluir', 'etapas do plano a concluir'));
    if (partes.length) return `Você tem ${listaPt(partes)}.`;
    if (d.history.total || d.favorites.total || d.conversations.total) return 'Nada pendente por aqui. Continue de onde parou ou explore a Biblioteca.';
    return 'Comece explorando a Biblioteca ou tirando uma dúvida com a IA. Seu resumo aparece aqui conforme você usa o Conect TEA.';
  }

  // ---------- carregamento ----------
  const status = document.createElement('p'); status.className = 'visually-hidden'; status.setAttribute('role', 'status'); document.querySelector('.pn').appendChild(status);
  const primeiroNome = (user.name || '').trim().split(/\s+/)[0] || '';
  $('dash-title').innerHTML = primeiroNome ? `${saudacao()}, <em>${esc(primeiroNome)}.</em>` : `${saudacao()}.`;

  function contadoresDoMenu(d) {
    const set = (k, n) => { const el = document.querySelector(`[data-count="${k}"]`); if (el) { el.textContent = n; el.hidden = !n; } };
    set('favoritos', d.favorites.total); set('chat', d.conversations.total);
  }

  async function carregar(foco) {
    root.setAttribute('aria-busy', 'true');
    let d;
    try { [d] = await Promise.all([api.get('/dashboard'), catalogo]); }
    catch (err) {
      root.innerHTML = `<div class="dash-error" role="alert"><strong>Não foi possível carregar o seu painel.</strong><p>${esc(err.message || 'Tente novamente em instantes.')}</p><button type="button" class="vx-btn" id="dash-retry">Tentar de novo</button></div>`;
      root.setAttribute('aria-busy', 'false'); $('dash-summary').textContent = 'Não foi possível carregar o resumo agora.';
      $('dash-retry').onclick = () => carregar();
      return;
    }
    const plano = planoReal();
    $('dash-summary').textContent = resumoDoBanner(d, plano);
    contadoresDoMenu(d);
    root.innerHTML = `${typeof CentralHub !== 'undefined' ? CentralHub.render({ id: 'central-de-ferramentas', compacto: true, subtitulo: 'Comunicação, rotina, aprendizagem e informação: escolha por onde começar.', link: { href: 'ferramentas.html', texto: 'Abrir a Central' } }) : atalhosModulos()}<div class="pn-grid">
        <div class="pn-main">${secaoDia(d, plano)}${secaoHistorico(d.history)}${secaoFavoritos(d.favorites)}</div>
        <aside class="pn-side" aria-label="Atalhos">${cardIA(d.conversations)}${cardPlano(plano)}${cardFerramentas()}</aside>
      </div>${faixaBiblioteca(d.library)}`;
    root.setAttribute('aria-busy', 'false');
    root.querySelectorAll('[data-grid]').forEach((g) => wireFavoriteButtons(g, () => carregar(`[data-card="${g.getAttribute('data-grid')}"] h2`)));
    if (foco) { const alvo = root.querySelector(foco); if (alvo) alvo.focus(); }
  }

  // marcar lembrete/checklist como concluído: grava no banco e atualiza o painel inteiro
  root.addEventListener('change', async (e) => {
    const cb = e.target.closest('input[data-toggle]');
    if (!cb) return;
    const tipo = cb.dataset.toggle, id = cb.dataset.id;
    cb.disabled = true;
    try {
      await api.put(`/tools/${tipo}/${id}/toggle`);
      status.textContent = tipo === 'reminders' ? 'Lembrete concluído.' : 'Item do checklist concluído.';
      await carregar('[data-card="hoje"] h2');
    } catch (err) {
      cb.checked = false; cb.disabled = false;
      status.textContent = 'Não foi possível salvar. Tente de novo.';
      if (typeof showDemoToast === 'function') showDemoToast(err.message || 'Não foi possível salvar.', 'error');
    }
  });

  await carregar();
})();
