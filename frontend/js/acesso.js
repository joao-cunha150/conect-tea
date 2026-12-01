// ============================================================
// acesso.js — casca visual das páginas de acesso (entrar, cadastro, recuperar e redefinir senha)
// Só apresentação: logotipo, tema, conforto sensorial, ícones dos campos, mostrar/ocultar senha e
// o retorno visual ao digitar (força da senha e confirmação). Não toca em autenticação, API nem validações:
// as páginas continuam validando e enviando os formulários como antes.
// ============================================================
(function () {
  const $ = (id) => document.getElementById(id);

  function init() {
    const brand = $('panel-brand');
    if (brand) brand.innerHTML = ConectBrand.lockup();

    const setThemeIcon = () => { const t = $('theme-icon'); if (t) t.innerHTML = document.documentElement.getAttribute('data-theme') === 'light' ? ICONS.moon : ICONS.sun; };
    setThemeIcon();
    const tb = $('theme-btn'); if (tb) tb.addEventListener('click', () => { toggleTheme(); setThemeIcon(); });
    const comfort = $('a3-comfort'); if (comfort && window.ConectComfort) ConectComfort.mount(comfort);

    const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; };
    put('icon-mail', ICONS.mail); put('icon-lock', ICONS.lock); put('icon-lock1', ICONS.lock); put('icon-lock2', ICONS.lock); put('icon-user', ICONS.user);
    document.querySelectorAll('[data-ico]').forEach((el) => { const s = ICONS[el.dataset.ico]; if (s) el.insertAdjacentHTML('afterbegin', s); });

    // mostrar/ocultar senha (na senha e, quando existe, na confirmação)
    const tg = $('toggle-password');
    if (tg) {
      let shown = false;
      const paint = () => { tg.innerHTML = shown ? ICONS.eyeOff : ICONS.eye; tg.setAttribute('aria-label', shown ? 'Ocultar senha' : 'Mostrar senha'); tg.setAttribute('aria-pressed', String(shown)); };
      paint();
      tg.addEventListener('click', () => { shown = !shown; ['password', 'confirm'].forEach((id) => { const i = $(id); if (i) i.type = shown ? 'text' : 'password'; }); paint(); });
    }

    // retorno visual: força da senha e confirmação (só orienta; quem valida é a página, como antes)
    const pw = $('password'), cf = $('confirm'), meter = $('ac-meter'), rules = $('ac-rules');
    const score = (v) => { let s = 0; if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++; return s; };
    const labels = ['Digite uma senha', 'Fraca', 'Razoável', 'Boa', 'Forte'];
    function refresh() {
      const v = pw ? pw.value : '', c = cf ? cf.value : '';
      if (meter) { const s = v ? Math.max(1, score(v)) : 0; meter.dataset.s = s; const t = meter.querySelector('b'); if (t) t.textContent = labels[s]; }
      if (rules) {
        const set = (k, ok) => { const li = rules.querySelector(`[data-r="${k}"]`); if (li) li.classList.toggle('ok', ok); };
        set('len', v.length >= 8); set('mix', /[A-Za-zÀ-ÿ]/.test(v) && /[0-9]/.test(v)); set('match', !!c && v === c);
      }
      const m = $('ac-match');
      if (m) { m.textContent = !c ? '' : v === c ? 'As senhas coincidem.' : 'As senhas ainda não coincidem.'; m.dataset.ok = c && v === c ? '1' : '0'; }
    }
    if (pw) pw.addEventListener('input', refresh); if (cf) cf.addEventListener('input', refresh); refresh();
  }

  window.Acesso = { init };
})();
