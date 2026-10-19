(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('sobre');
  const setIcon = (id, icon, size = 22) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = String(icon || '').replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`);
  };
  setIcon('logo-mark', ICONS.logoPuzzle, 56);
  setIcon('about-goal-icon', ICONS.heart, 19);
  setIcon('about-library-icon', ICONS.bookOpen, 20);
  setIcon('about-ai-icon', ICONS.messageCircle, 20);
  setIcon('about-tools-icon', ICONS.listChecks, 20);
  setIcon('about-access-icon', ICONS.eye, 20);
  let rating = Number(localStorage.getItem('conectTea:siteRating') || 0);
  const stars = document.getElementById('rating-stars');
  const message = document.getElementById('rating-message');
  function renderRating() {
    stars.innerHTML = [1,2,3,4,5].map(n => `<button type="button" class="about-rating-star ${n <= rating ? 'selected' : ''}" data-rating="${n}" aria-label="${n} de 5">${n <= rating ? ICONS.starFilled : ICONS.star}</button>`).join('');
    message.textContent = rating ? `Obrigado! Você deu ${rating} de 5.` : 'Selecione de 1 a 5.';
    stars.querySelectorAll('[data-rating]').forEach(btn => btn.onclick = () => {
      rating = Number(btn.dataset.rating); localStorage.setItem('conectTea:siteRating', String(rating)); renderRating();
      if (typeof showDemoToast === 'function') showDemoToast('Avaliação registrada. Obrigado pelo feedback!');
    });
  }
  renderRating();
})();
