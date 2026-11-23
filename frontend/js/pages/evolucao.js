// Minha evolução: mostra o caminho percorrido, só com registros reais da conta. Sem pontuação, sem sequência, sem comparação.
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'evolucao');
  const $ = (id) => document.getElementById(id);
  const when = (iso) => { if (!iso) return ''; const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); };
  const TYPE = { artigo: 'Artigo', video: 'Vídeo', livro: 'Livro', podcast: 'Podcast', cartilha: 'Cartilha', pdf: 'PDF', link: 'Material' };
  const GOAL = Object.fromEntries((typeof ConectExperience !== 'undefined' ? ConectExperience.goalCatalog : []).map((g) => [g.id, g.label]));
  let showHidden = false, data = null;

  async function load() {
    try { data = await ConectMe.evolution(); } catch (e) { $('ev-root').innerHTML = `<p class="ev-empty" role="alert">Não foi possível carregar sua evolução agora. ${escapeHtml((e && e.message) || '')}</p>`; return; }
    const prof = await ConectMe.profile();
    paint(prof);
  }

  function paint(prof) {
    const d = data, toolCount = d.tools.length, total = Object.keys(ConectMe.TOOL_NAMES).length;
    const plan = typeof ConectExperience !== 'undefined' ? ConectExperience.progress() : { done: d.plan.tasksDone.length, total: 0 };
    const unused = Object.keys(ConectMe.TOOL_NAMES).filter((id) => !d.tools.some((t) => t.id === id));
    const roleLabel = (ConectMe.ROLES.find((r) => r[0] === prof.role) || [])[1];
    const ints = ConectMe.INTERESTS.filter((i) => (prof.interests || []).includes(i[0])).map((i) => i[1]);
    const autoShown = d.auto.filter((a) => showHidden || !a.hidden);
    const row = (title, href, extra) => `<li><a href="${href}">${escapeHtml(title)}</a>${extra ? `<small>${escapeHtml(extra)}</small>` : ''}</li>`;

    $('ev-root').innerHTML = `
      <div class="ev-stats">
        <div class="ev-stat"><b>${toolCount}</b><span>${toolCount === 1 ? 'ferramenta usada' : 'ferramentas usadas'}</span><small>de ${total} disponíveis</small></div>
        <div class="ev-stat"><b>${d.resources.distinct}</b><span>${d.resources.distinct === 1 ? 'material aberto' : 'materiais abertos'}</span><small>na Biblioteca</small></div>
        <div class="ev-stat"><b>${d.favorites.total}</b><span>${d.favorites.total === 1 ? 'favorito' : 'favoritos'}</span><small>materiais guardados</small></div>
        <div class="ev-stat"><b>${d.plan.tasksDone.length}</b><span>${d.plan.tasksDone.length === 1 ? 'etapa do plano feita' : 'etapas do plano feitas'}</span><small>${plan.total ? `de ${plan.total} no plano atual` : 'escolha temas no Meu plano'}</small></div>
      </div>

      <div class="ev-cols">
        <section class="ev-card" aria-labelledby="ev-h-tools"><h2 id="ev-h-tools">Ferramentas que usei</h2><p class="ev-sub">Registradas quando você abre cada ferramenta.</p>
          ${toolCount ? `<ul class="ev-list">${d.tools.map((t) => row(ConectMe.TOOL_NAMES[t.id] || t.id, ConectMe.TOOL_HREF(t.id), `${t.times} ${t.times === 1 ? 'vez' : 'vezes'} · última em ${when(t.last)}`)).join('')}</ul>` : '<p class="ev-empty">Você ainda não abriu nenhuma ferramenta. Quando abrir, ela aparece aqui.</p>'}
          ${unused.length ? `<p class="ev-sub" style="margin-top:14px">Para conhecer quando quiser: ${unused.slice(0, 4).map((id) => `<a href="${ConectMe.TOOL_HREF(id)}">${escapeHtml(ConectMe.TOOL_NAMES[id])}</a>`).join(', ')}.</p>` : ''}
        </section>

        <section class="ev-card" aria-labelledby="ev-h-lib"><h2 id="ev-h-lib">Materiais que explorei</h2><p class="ev-sub">Os mais recentes que você abriu e os que guardou.</p>
          ${d.resources.recent.length ? `<ul class="ev-list">${d.resources.recent.map((r) => row(r.title, `artigo.html?id=${r.id}`, `${TYPE[r.type] || 'Material'}${r.at ? ' · ' + when(r.at) : ''}`)).join('')}</ul>` : '<p class="ev-empty">Nenhum material aberto ainda. <a href="biblioteca.html">Abrir a Biblioteca</a>.</p>'}
          ${d.favorites.recent.length ? `<p class="ev-sub" style="margin-top:14px">Favoritos recentes</p><ul class="ev-list">${d.favorites.recent.map((r) => row(r.title, `artigo.html?id=${r.id}`, TYPE[r.type] || 'Material')).join('')}</ul>` : ''}
        </section>

        <section class="ev-card" aria-labelledby="ev-h-plan"><h2 id="ev-h-plan">Meu plano</h2><p class="ev-sub">Os temas que você escolheu e as etapas que concluiu.</p>
          ${d.plan.goals.length ? `<div class="ev-tags">${d.plan.goals.map((g) => `<span>${escapeHtml(GOAL[g] || g)}</span>`).join('')}</div>` : '<p class="ev-empty">Você ainda não escolheu temas. <a href="meu-plano.html">Montar meu plano</a>.</p>'}
          ${d.plan.tasksDone.length ? `<ul class="ev-list" style="margin-top:12px">${d.plan.tasksDone.map((t) => `<li><span>${escapeHtml(taskLabel(t.id))}</span><small>${when(t.at)}</small></li>`).join('')}</ul>` : (d.plan.goals.length ? '<p class="ev-empty" style="margin-top:12px">Nenhuma etapa concluída ainda, e tudo bem. Elas esperam por você no <a href="meu-plano.html">Meu plano</a>.</p>' : '')}
        </section>

        <section class="ev-card" aria-labelledby="ev-h-int"><h2 id="ev-h-int">Meus interesses</h2><p class="ev-sub">Vêm dos Primeiros passos e ajudam a sugerir conteúdos.</p>
          ${roleLabel || ints.length ? `<div class="ev-tags">${roleLabel ? `<span>${escapeHtml(roleLabel)}</span>` : ''}${ints.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</div>` : '<p class="ev-empty">Você não marcou nada, e tudo bem.</p>'}
          <p class="ev-sub" style="margin-top:14px"><a href="primeiros-passos.html?editar=1">${roleLabel || ints.length ? 'Editar' : 'Escolher'} meus primeiros passos</a></p>
        </section>
      </div>

      <section class="ev-card" aria-labelledby="ev-h-wins" style="margin-bottom:28px"><h2 id="ev-h-wins">Pequenas conquistas</h2>
        <p class="ev-sub">Algumas aparecem sozinhas quando você faz algo no Conect TEA. Você pode ocultá-las, e também escrever as suas.</p>
        ${autoShown.length || d.own.length ? `<ul class="ev-wins">
          ${autoShown.map((a) => `<li class="${a.hidden ? 'is-hidden' : ''}"><i aria-hidden="true">${ICONS.check}</i><div><b>${escapeHtml(a.title)}</b><small>${a.hidden ? 'Oculta · ' : ''}${when(a.when)}</small></div><button type="button" class="ev-mini" data-${a.hidden ? 'show' : 'hide'}="${a.key}" aria-label="${a.hidden ? 'Mostrar' : 'Ocultar'} a conquista: ${escapeHtml(a.title)}">${a.hidden ? 'Mostrar' : 'Ocultar'}</button></li>`).join('')}
          ${d.own.map((m) => `<li class="own"><i aria-hidden="true">${ICONS.star}</i><div><b>${escapeHtml(m.text)}</b><small>Escrita por mim · ${when(m.at)}</small></div><button type="button" class="ev-mini" data-del="${m.id}" aria-label="Apagar a conquista: ${escapeHtml(m.text)}">Apagar</button></li>`).join('')}
        </ul>` : '<p class="ev-empty" style="margin-bottom:16px">Nenhuma conquista por enquanto. Elas aparecem conforme você usa o Conect TEA, e você pode escrever a sua abaixo.</p>'}
        ${d.hiddenCount ? `<p class="ev-sub"><button type="button" class="ev-mini" id="ev-toggle-hidden">${showHidden ? 'Esconder' : 'Ver'} conquistas ocultas (${d.hiddenCount})</button></p>` : ''}
        <form class="ev-add" id="ev-add" novalidate><input class="input" id="ev-text" maxlength="140" autocomplete="off" placeholder="Algo que consegui, do tamanho que for" aria-label="Escrever uma conquista"><button type="submit" class="btn btn-primary">Registrar</button></form>
        <p class="ev-msg" id="ev-msg" role="status"></p>
      </section>
      <p class="ev-note">Estes registros são só seus: não são comparados com ninguém, não viram pontos e não cobram nada. Mostram apenas o caminho que você já percorreu.</p>`;

    $('ev-add').onsubmit = async (e) => {
      e.preventDefault(); const t = $('ev-text').value.trim(); const msg = $('ev-msg'); msg.className = 'ev-msg';
      if (!t) { msg.className = 'ev-msg err'; msg.textContent = 'Escreva a conquista antes de registrar.'; return; }
      try { await ConectMe.addMilestone(t); await load(); $('ev-msg').textContent = 'Conquista registrada.'; } catch (err) { msg.className = 'ev-msg err'; msg.textContent = (err && err.message) || 'Não foi possível salvar agora.'; }
    };
    const act = (sel, fn) => $('ev-root').querySelectorAll(sel).forEach((b) => { b.onclick = async () => { try { await fn(b); await load(); } catch (err) { const m = $('ev-msg'); if (m) { m.className = 'ev-msg err'; m.textContent = (err && err.message) || 'Não foi possível concluir.'; } } }; });
    act('[data-hide]', (b) => ConectMe.hideAuto(b.dataset.hide)); act('[data-show]', (b) => ConectMe.showAuto(b.dataset.show)); act('[data-del]', (b) => ConectMe.removeMilestone(Number(b.dataset.del)));
    const tg = $('ev-toggle-hidden'); if (tg) tg.onclick = () => { showHidden = !showHidden; paint(prof); };
  }
  function taskLabel(id) {
    const t = typeof ConectExperience !== 'undefined' ? ConectExperience.taskList().find((x) => x.id === id) : null;
    if (t) return t.label;
    const [goal, kind] = String(id).split(':'); const g = GOAL[goal] || goal;
    return kind === 'resource' ? `Explorar um conteúdo sobre ${String(g).toLowerCase()}` : kind === 'tool' ? `Experimentar uma ferramenta de ${String(g).toLowerCase()}` : `Etapa de ${String(g).toLowerCase()}`;
  }
  await load();
})();
