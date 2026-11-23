// Opinião: avaliar uma ferramenta, a Biblioteca ou a experiência geral; informar um problema; enviar sugestão. Comentário é opcional e privado.
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'opiniao');
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const KINDS = [['tool', 'Avaliar uma ferramenta'], ['library', 'Avaliar a Biblioteca'], ['general', 'Avaliar a experiência geral'], ['problem', 'Informar um problema'], ['suggestion', 'Enviar uma sugestão']];
  const RATES = [[1, 'Ruim'], [2, 'Poderia melhorar'], [3, 'Mais ou menos'], [4, 'Bom'], [5, 'Ótimo']];
  const TARGETS = [...Object.entries(ConectMe.TOOL_NAMES), ['chat', 'Conect IA (chat)']];
  const STATUS = { new: 'Enviada', read: 'Lida pela equipe', done: 'Resolvida' };
  const KIND_LABEL = Object.fromEntries(KINDS);
  const validPage = (s) => (/^[a-z0-9_.\/?=&%-]{1,120}$/i.test(s || '') ? s : null);
  const page = validPage(q.get('de'));
  let kind = KINDS.some((k) => k[0] === q.get('tipo')) ? q.get('tipo') : 'general';
  let rating = null, target = q.get('alvo') && TARGETS.some((t) => t[0] === q.get('alvo')) ? q.get('alvo') : '';
  let sending = false;

  function paintForm() {
    const needsRating = !['problem', 'suggestion'].includes(kind);
    const commentLabel = { problem: 'O que aconteceu?', suggestion: 'Qual é a sua ideia?' }[kind] || 'Quer contar mais? (opcional)';
    $('fb-form').innerHTML = `
      <span class="fb-label" id="fb-l1" style="margin-top:0">Sobre o que você quer falar?</span>
      <div class="fb-kinds" role="group" aria-labelledby="fb-l1">${KINDS.map(([id, l]) => `<button type="button" class="fb-kind" data-kind="${id}" aria-pressed="${kind === id}">${l}</button>`).join('')}</div>
      ${kind === 'tool' ? `<label class="fb-label" for="fb-target">Qual ferramenta?</label><select class="input" id="fb-target"><option value="">Escolha…</option>${TARGETS.map(([id, l]) => `<option value="${id}" ${target === id ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>` : ''}
      ${needsRating ? `<span class="fb-label" id="fb-l2">Como foi para você? (opcional)</span><div class="fb-stars" role="group" aria-labelledby="fb-l2">${RATES.map(([n, l]) => `<button type="button" class="fb-star" data-rate="${n}" aria-pressed="${rating === n}"><b>${n}</b>${l}</button>`).join('')}</div>` : ''}
      <label class="fb-label" for="fb-comment">${commentLabel}</label>
      <textarea class="input" id="fb-comment" maxlength="1000" placeholder="${kind === 'problem' ? 'Conte o que você estava fazendo e o que deu errado.' : 'Escreva do seu jeito, com poucas palavras ou muitas.'}"></textarea>
      <span class="fb-count" id="fb-count" aria-hidden="true">0 / 1000</span>
      <p class="fb-private">Seu comentário é privado: só você e a equipe do Conect TEA conseguem ler. Não peça nem escreva dados pessoais, como telefone ou endereço.</p>
      <div class="ob-actions" style="margin-top:16px"><button type="submit" class="btn btn-primary" id="fb-send">Enviar opinião</button></div>
      <p class="fb-result" id="fb-result" role="status"></p>`;
    $('fb-form').querySelectorAll('[data-kind]').forEach((b) => { b.onclick = () => { kind = b.dataset.kind; if (['problem', 'suggestion'].includes(kind)) rating = null; const c = $('fb-comment') ? $('fb-comment').value : ''; paintForm(); $('fb-comment').value = c; countUp(); }; });
    $('fb-form').querySelectorAll('[data-rate]').forEach((b) => { b.onclick = () => { const n = Number(b.dataset.rate); rating = rating === n ? null : n; $('fb-form').querySelectorAll('[data-rate]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.rate) === rating))); }; });
    const t = $('fb-target'); if (t) t.onchange = () => { target = t.value; };
    $('fb-comment').oninput = countUp;
  }
  const countUp = () => { const c = $('fb-comment'), n = $('fb-count'); if (c && n) n.textContent = `${c.value.length} / 1000`; };

  $('fb-form').onsubmit = async (e) => {
    e.preventDefault(); if (sending) return;
    const res = $('fb-result'); const comment = $('fb-comment').value.trim();
    const fail = (m) => { res.className = 'fb-result err'; res.setAttribute('role', 'alert'); res.textContent = m; };
    if (kind === 'tool' && !target) return fail('Escolha a ferramenta sobre a qual você quer opinar.');
    if (['problem', 'suggestion'].includes(kind) && !comment) return fail(kind === 'problem' ? 'Conte um pouco do que aconteceu.' : 'Conte um pouco da sua ideia.');
    if (!comment && !rating) return fail('Escolha uma nota ou escreva um comentário.');
    sending = true; const btn = $('fb-send'); btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      const out = await ConectMe.sendFeedback({ kind, target: kind === 'tool' ? target : (kind === 'library' ? 'biblioteca' : null), page, rating, comment: comment || undefined });
      rating = null; paintForm();
      const r2 = $('fb-result'); r2.className = 'fb-result ok'; r2.setAttribute('role', 'status'); r2.textContent = (out && out.message) || 'Opinião registrada. Obrigado!';   // só aparece depois do servidor gravar
      loadMine();
    } catch (err) { btn.disabled = false; btn.textContent = 'Enviar opinião'; fail((err && err.message) || 'Não foi possível enviar agora. Tente de novo em instantes.'); }
    finally { sending = false; }
  };

  async function loadMine() {
    let list = []; try { list = await ConectMe.myFeedback(); } catch (_) { $('fb-mine').innerHTML = '<p class="ev-empty">Não foi possível carregar suas opiniões agora.</p>'; return; }
    $('fb-mine').innerHTML = list.length ? `<ul class="fb-mine">${list.slice(0, 20).map((f) => `<li><b>${escapeHtml(KIND_LABEL[f.kind] || f.kind)}${f.target ? ' · ' + escapeHtml(ConectMe.TOOL_NAMES[f.target] || (f.target === 'chat' ? 'Conect IA' : f.target === 'biblioteca' ? 'Biblioteca' : f.target)) : ''}</b>
      <small>${f.rating ? 'Nota ' + f.rating + ' · ' : ''}${new Date(f.at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })} · ${STATUS[f.status] || f.status}</small>${f.comment ? `<p>${escapeHtml(f.comment)}</p>` : ''}</li>`).join('')}</ul>` : '<p class="ev-empty">Você ainda não enviou nenhuma opinião. Só você vê esta lista.</p>';
  }
  if (typeof DEMO_MODE !== 'undefined' && DEMO_MODE) $('fb-demo').hidden = false;
  paintForm(); loadMine();
})();
