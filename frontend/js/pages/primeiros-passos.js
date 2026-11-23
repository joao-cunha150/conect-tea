// Primeiros passos: boas-vindas curtas + 2 perguntas opcionais. Dá para pular em qualquer etapa. Nada aqui presume diagnóstico.
(async function () {
  const user = await requireAuth();
  if (!user) return;
  const edit = new URLSearchParams(location.search).get('editar') === '1';
  const root = document.getElementById('ob-root');
  document.getElementById('ob-brand').innerHTML = ConectBrand.lockup();
  const first = String(user.name || '').split(' ')[0];

  const p = await ConectMe.profile();
  let role = p.role || null;
  const interests = new Set(p.interests || []);
  let step = edit ? 1 : 0;           // 0 boas-vindas · 1 uso · 2 interesses · 3 pronto
  const TOTAL = 3;

  const goHome = () => { location.href = edit ? 'configuracoes-notificacoes.html' : 'painel.html'; };
  const dots = () => `<div class="ob-dots" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i <= Math.min(step, 2) ? 'on' : ''}"></i>`).join('')}</div>`;
  const stepLabel = () => `<p class="sr-only" role="status">Etapa ${Math.min(step + 1, TOTAL)} de ${TOTAL}</p>`;

  async function skip() {
    if (edit) return goHome();                        // editando: pular = cancelar, nada muda
    try { await ConectMe.saveProfile({ skip: true }); } catch (_) { /* mesmo que falhe, não prende a pessoa aqui */ }
    location.href = 'painel.html';
  }
  async function finish() {
    const btn = document.getElementById('ob-next');
    if (btn) { btn.disabled = true; btn.textContent = 'Salvando…'; }
    try { await ConectMe.saveProfile({ role, interests: [...interests] }); step = 3; render(); }
    catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = edit ? 'Salvar' : 'Concluir'; }
      const m = document.getElementById('ob-msg'); if (m) { m.className = 'ob-note'; m.setAttribute('role', 'alert'); m.textContent = (e && e.message) || 'Não foi possível salvar agora. Tente de novo.'; }
    }
  }

  function render() {
    let html = '';
    if (step === 0) {
      html = `${dots()}${stepLabel()}<h1 id="ob-h">Que bom ter você <em>aqui</em>${first ? ', ' + escapeHtml(first) : ''}.</h1>
        <p class="ob-lead">O Conect TEA reúne informação confiável, apoio no dia a dia e uma assistente de conversa sobre o espectro autista. Duas perguntas rápidas ajudam a mostrar primeiro o que importa para você.</p>
        <ul class="ob-points">
          <li><span>${ICONS.bookOpen}</span><div><b>Biblioteca</b><small>Materiais de fontes públicas, universidades e vozes autistas.</small></div></li>
          <li><span>${ICONS.messageCircle}</span><div><b>Conect IA</b><small>Uma assistente para tirar dúvidas, com linguagem simples.</small></div></li>
          <li><span>${ICONS.timer}</span><div><b>Ferramentas e plano</b><small>Respiração, checklist, cartões de comunicação e seu plano pessoal.</small></div></li>
        </ul>
        <p class="ob-note" style="margin-top:0">Responder é opcional. As respostas só servem para sugerir conteúdos: não são diagnóstico nem rótulo, e você muda quando quiser.</p>
        <div class="ob-actions"><button type="button" class="btn btn-primary" id="ob-next">Vamos começar</button><button type="button" class="ob-ghost" id="ob-skip">Pular por agora</button></div>`;
    } else if (step === 1) {
      html = `${dots()}${stepLabel()}<h1 id="ob-h">Como você pretende <em>usar</em> o Conect TEA?</h1>
        <p class="ob-lead">Escolha a opção que mais combina com você, se quiser. Dá para deixar em branco.</p>
        <div class="ob-choices" role="group" aria-label="Como você pretende usar">${ConectMe.ROLES.map(([id, label]) => `<button type="button" class="ob-choice" data-role="${id}" aria-pressed="${role === id}"><span class="ob-mark" aria-hidden="true">✓</span><span>${label}</span></button>`).join('')}</div>
        <p class="ob-note">Se nenhuma opção servir ou você preferir não dizer, siga em frente.</p>
        <div class="ob-actions">${edit ? '' : '<button type="button" class="ob-ghost" id="ob-back">Voltar</button>'}<span class="ob-spacer"></span><button type="button" class="ob-ghost" id="ob-skip">${edit ? 'Cancelar' : 'Pular'}</button><button type="button" class="btn btn-primary" id="ob-next">Continuar</button></div>`;
    } else if (step === 2) {
      html = `${dots()}${stepLabel()}<h1 id="ob-h">O que você quer <em>explorar</em>?</h1>
        <p class="ob-lead">Marque quantos quiser, ou nenhum.</p>
        <div class="ob-chips" role="group" aria-label="Interesses">${ConectMe.INTERESTS.map(([id, label]) => `<button type="button" class="ob-choice" data-int="${id}" aria-pressed="${interests.has(id)}"><span class="ob-mark" aria-hidden="true">✓</span><span>${label}</span></button>`).join('')}</div>
        <p id="ob-msg" class="ob-note"></p>
        <div class="ob-actions"><button type="button" class="ob-ghost" id="ob-back">Voltar</button><span class="ob-spacer"></span><button type="button" class="ob-ghost" id="ob-skip">${edit ? 'Cancelar' : 'Pular'}</button><button type="button" class="btn btn-primary" id="ob-next">${edit ? 'Salvar' : 'Concluir'}</button></div>`;
    } else {
      const roleLabel = (ConectMe.ROLES.find((r) => r[0] === role) || [])[1];
      const ints = ConectMe.INTERESTS.filter((i) => interests.has(i[0])).map((i) => i[1]);
      const any = roleLabel || ints.length;
      html = `<div class="ob-dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i></div><h1 id="ob-h">${edit ? 'Preferências <em>salvas</em>.' : 'Tudo <em>pronto</em>.'}</h1>
        ${any ? `<div class="ob-summary">${roleLabel ? `<span>${escapeHtml(roleLabel)}</span>` : ''}${ints.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</div>
        <p class="ob-lead">Vamos usar isso para sugerir materiais na Biblioteca, temas no Meu plano e dicas nas notificações do dia.</p>` : '<p class="ob-lead">Tudo bem não ter marcado nada. Você pode explorar do seu jeito e voltar aqui quando quiser.</p>'}
        <p class="ob-note" style="margin-top:0">Para mudar depois: Configurações &gt; Preferências &gt; Meus primeiros passos.</p>
        <div class="ob-actions"><button type="button" class="btn btn-primary" id="ob-done">${edit ? 'Voltar às preferências' : 'Ir para o início'}</button></div>`;
    }
    root.innerHTML = html;
    root.querySelectorAll('[data-role]').forEach((b) => { b.onclick = () => { role = role === b.dataset.role ? null : b.dataset.role; root.querySelectorAll('[data-role]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.role === role))); }; });
    root.querySelectorAll('[data-int]').forEach((b) => { b.onclick = () => { const id = b.dataset.int; interests.has(id) ? interests.delete(id) : interests.add(id); b.setAttribute('aria-pressed', String(interests.has(id))); }; });
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on('ob-skip', skip);
    on('ob-back', () => { step = Math.max(edit ? 1 : 0, step - 1); render(); });
    on('ob-next', () => { if (step === 2) finish(); else { step++; render(); } });
    on('ob-done', goHome);
    const h = document.getElementById('ob-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  render();
})();
