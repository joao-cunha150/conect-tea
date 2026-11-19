// ============================================================
// auth3d.js — casca visual das páginas de acesso (entrar, cadastro, recuperar e redefinir senha)
// Só apresentação: monta o logotipo, a cena 3D, o tema e o seletor de conforto sensorial.
// Não toca em autenticação, API nem nos formulários.
// ============================================================
(function () {
  const $ = (id) => document.getElementById(id);

  function init(o = {}) {
    const brand = $('panel-brand');
    if (brand) brand.innerHTML = ICONS.logoPuzzle + '<span>CONECT <b>TEA</b></span>';

    const scene = $('a3-scene');
    if (scene && window.Scene3D) {
      scene.innerHTML = Scene3D.scene({ lifts: o.lifts, amberLift: o.amberLift, nodes: o.nodes });
      Scene3D.watch(scene);
    }

    const ico = document.documentElement.getAttribute('data-theme') === 'light' ? ICONS.moon : ICONS.sun;
    const t = $('theme-icon'); if (t) t.innerHTML = ico;
    const tb = $('theme-btn'); if (tb) tb.addEventListener('click', () => toggleTheme());

    const comfort = $('a3-comfort');
    if (comfort && window.ConectComfort) ConectComfort.mount(comfort);

    // Ícones dos campos (mesmos ícones de antes)
    const put = (id, svg) => { const el = $(id); if (el) el.innerHTML = svg; };
    put('icon-mail', ICONS.mail); put('icon-lock', ICONS.lock); put('icon-lock1', ICONS.lock);
    put('icon-lock2', ICONS.lock); put('icon-user', ICONS.user); put('toggle-password', ICONS.eye);
    put('pill-icon', ICONS.bookOpen);
    document.querySelectorAll('[data-ico]').forEach((el) => { const s = ICONS[el.dataset.ico]; if (s) el.insertAdjacentHTML('afterbegin', s); });
  }

  window.Auth3D = { init };
})();
