// ============================================================
// Utilitários gerais
// ============================================================
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR');
}

function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('pt-BR');
}

function initials(name) {
  return (name || '?').split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
}

// Mostra uma mensagem de alerta dentro de um contêiner (id do elemento).
function showAlert(containerId, type, message) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const icon = type === 'success' ? ICONS.checkCircle : ICONS.alertCircle;
  el.innerHTML = `<div class="alert alert-${type}">${icon}<span>${escapeHtml(message)}</span></div>`;
}

function clearAlert(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = '';
}

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

// Retorna o HTML interno de um avatar: a foto (se existir) ou as iniciais.
// Reaproveitado no menu superior e na tela de Perfil.
function avatarInnerHtml(user) {
  if (user && user.avatarUrl) {
    return `<img src="${user.avatarUrl}" alt="Foto de perfil" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" />`;
  }
  return initials(user?.name);
}

// Lê um arquivo de imagem escolhido pelo usuário, redimensiona no próprio
// navegador (canvas) para no máximo 320x320 e devolve um base64 JPEG
// comprimido — evita mandar fotos gigantes de celular pro banco de dados.
function resizeImageFile(file, maxSize = 320, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Selecione um arquivo de imagem.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================
// Confirmação visual premium (substitui confirm() nativo)
// ============================================================
window.confirmConectTea = function ({
  title = 'Confirmar ação',
  message = 'Deseja realmente continuar?',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  danger = false,
  icon = null,
} = {}) {
  return new Promise((resolve) => {
    document.querySelectorAll('[data-conect-confirm]').forEach((el) => el.remove());

    const fallbackIcon = danger ? ICONS.trash : ICONS.pencil;
    const root = document.createElement('div');
    root.className = 'confirm-modal-overlay';
    root.setAttribute('data-conect-confirm', 'true');
    root.innerHTML = `
      <div class="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <button class="confirm-modal-close" type="button" aria-label="Fechar">${ICONS.arrowLeft}</button>
        <div class="confirm-modal-content">
          <div class="confirm-modal-icon ${danger ? 'danger' : ''}">${icon || fallbackIcon}</div>
          <h3 id="confirm-title">${escapeHtml(title)}</h3>
          <p>${escapeHtml(message)}</p>
        </div>
        <div class="confirm-modal-actions">
          <button type="button" class="confirm-modal-btn cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="confirm-modal-btn confirm ${danger ? 'danger' : ''}">${escapeHtml(confirmText)}</button>
        </div>
      </div>`;

    document.body.appendChild(root);
    const cancel = () => { root.remove(); resolve(false); };
    const confirm = () => { root.remove(); resolve(true); };
    root.querySelector('.cancel').onclick = cancel;
    root.querySelector('.confirm').onclick = confirm;
    root.querySelector('.confirm-modal-close').onclick = cancel;
    root.addEventListener('click', (e) => { if (e.target === root) cancel(); });

    const onKey = (e) => {
      if (!document.body.contains(root)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Escape') { e.preventDefault(); cancel(); }
      if (e.key === 'Enter') { e.preventDefault(); confirm(); }
    };
    document.addEventListener('keydown', onKey);
    root.querySelector('.confirm-modal-close').focus();
  });
};



window.promptConectTea = function ({ title = 'Editar nome', message = 'Escolha um nome para esta conversa.', value = '', confirmText = 'Salvar', cancelText = 'Cancelar', maxLength = 60 } = {}) {
  return new Promise((resolve) => {
    document.querySelectorAll('[data-conect-prompt]').forEach((el) => el.remove());
    const root = document.createElement('div');
    root.className = 'confirm-modal-overlay'; root.setAttribute('data-conect-prompt', 'true');
    root.innerHTML = `
      <div class="confirm-modal rename-chat-modal" role="dialog" aria-modal="true" aria-labelledby="rename-title">
        <button class="confirm-modal-close" type="button" aria-label="Fechar">${ICONS.x || '×'}</button>
        <div class="confirm-modal-content rename-chat-content">
          <div class="confirm-modal-icon">${ICONS.pencil}</div>
          <h3 id="rename-title">${escapeHtml(title)}</h3><p>${escapeHtml(message)}</p>
          <input class="input rename-chat-input" id="conect-rename-input" maxlength="${maxLength}" value="${escapeHtml(value)}" autocomplete="off" />
        </div>
        <div class="rename-chat-actions"><button type="button" class="confirm-modal-btn cancel">${escapeHtml(cancelText)}</button><button type="button" class="confirm-modal-btn confirm">${escapeHtml(confirmText)}</button></div>
      </div>`;
    document.body.appendChild(root); const input=root.querySelector('#conect-rename-input');
    const finish=(result)=>{root.remove();resolve(result)};
    root.querySelector('.cancel').onclick=()=>finish(null); root.querySelector('.confirm').onclick=()=>finish(input.value.trim().slice(0,maxLength)||null); root.querySelector('.confirm-modal-close').onclick=()=>finish(null);
    root.addEventListener('click',e=>{if(e.target===root)finish(null)});
    const onKey=e=>{if(!document.body.contains(root)){document.removeEventListener('keydown',onKey);return} if(e.key==='Escape'){e.preventDefault();finish(null)} if(e.key==='Enter'){e.preventDefault();root.querySelector('.confirm').click()}};
    document.addEventListener('keydown',onKey); requestAnimationFrame(()=>{input.focus();input.select()});
  });
};

window.showDemoToast = function (message, type = 'success') {
  document.querySelectorAll('.demo-toast').forEach((el) => el.remove());
  const toast = document.createElement('div');
  toast.className = `demo-toast ${type}`;
  toast.innerHTML = `${type === 'success' ? ICONS.checkCircle : ICONS.alertCircle}<span>${escapeHtml(message)}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
};
