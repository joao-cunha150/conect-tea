// ============================================================
// Utilitários gerais
// ============================================================
// Regra de senha (a mesma do servidor: backend/src/utils/validators.js). Devolve a mensagem do problema ou null.
const PASSWORD_MIN = 8;
const COMMON_PASSWORDS = /^(12345678|123456789|1234567890|password1?|senha123|senha1234|qwerty123|abc12345|conecttea1?|11111111|00000000)$/i;
function passwordProblem(pw, label = 'A senha') {
  const v = String(pw || '');
  if (v.length < PASSWORD_MIN) return label + ' deve ter pelo menos ' + PASSWORD_MIN + ' caracteres.';
  if (new TextEncoder().encode(v).length > 72) return label + ' deve ter no máximo 72 caracteres.';
  if (!/[A-Za-zÀ-ÿ]/.test(v) || !/[0-9]/.test(v)) return label + ' deve misturar letras e números.';
  if (COMMON_PASSWORDS.test(v)) return label + ' é muito comum. Escolha outra.';
  return null;
}

// Dados do Conect TEA guardados NESTE navegador (localStorage), separados em:
//  - preferências do aparelho (tema, conforto, texto, movimento, contraste...): não são dados pessoais e ficam;
//  - dados pessoais (ferramentas, contato de apoio, progresso, sessão...): entram na exportação e saem na exclusão da conta.
const ConectLocalData = (() => {
  const PREFIX = 'conectTea:';
  const PREFERENCIAS = ['theme', 'comfort', 'fontScale', 'highContrast', 'reduceMotion', 'lineSpacing', 'letterSpacing', 'simpleReading',
    'dailyTips', 'internalNotifications', 'sidebar', 'mode'];
  const ehPreferencia = (k) => PREFERENCIAS.includes(k.slice(PREFIX.length)) || k.startsWith(PREFIX + 'demo:');
  function chavesPessoais() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX) && !ehPreferencia(k)) out.push(k); } } catch (_) { /* sem armazenamento */ }
    return out;
  }
  // Para a exportação: nunca inclui o token de acesso.
  function coletar() {
    const dados = {};
    for (const k of chavesPessoais()) {
      if (k === PREFIX + 'token') continue;
      const v = localStorage.getItem(k);
      try { dados[k] = JSON.parse(v); } catch (_) { dados[k] = v; }
    }
    return dados;
  }
  function apagarPessoais() { for (const k of chavesPessoais()) { try { localStorage.removeItem(k); } catch (_) { /* ignora */ } } }
  return { chavesPessoais, coletar, apagarPessoais, PREFERENCIAS };
})();

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
    // Só imagens em base64 ou https (o servidor valida o mesmo); o valor é escapado antes de ir para o atributo.
    const src = String(user.avatarUrl);
    if (!/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src) && !/^https:\/\/[^\s"'<>]+$/.test(src)) return initials(user?.name);
    return `<img src="${escapeHtml(src)}" alt="Foto de perfil" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" />`;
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
// Teclado em janelas sobrepostas (modais): o Tab circula só dentro da janela, Esc fecha e, ao fechar,
// o foco volta para o botão que abriu a janela (quem usa teclado ou leitor de tela não "se perde" na página).
const ConectModal = (() => {
  const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const pilha = [];   // janelas abertas, uma sobre a outra: só a do topo responde ao teclado
  function ativar(janela, { onEscape, foco } = {}) {
    const anterior = document.activeElement;
    pilha.push(janela);
    const focaveis = () => [...janela.querySelectorAll(FOCAVEIS)].filter((el) => el.getClientRects().length > 0);
    const onKey = (e) => {
      if (!document.body.contains(janela)) { document.removeEventListener('keydown', onKey, true); const i = pilha.indexOf(janela); if (i >= 0) pilha.splice(i, 1); return; }
      if (pilha[pilha.length - 1] !== janela) return;
      if (e.key === 'Escape' && onEscape) { e.preventDefault(); e.stopPropagation(); onEscape(); return; }
      if (e.key !== 'Tab') return;
      const els = focaveis();
      if (!els.length) { e.preventDefault(); return; }
      const primeiro = els[0], ultimo = els[els.length - 1], atual = document.activeElement;
      if (e.shiftKey && (atual === primeiro || !janela.contains(atual))) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && (atual === ultimo || !janela.contains(atual))) { e.preventDefault(); primeiro.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => {
      const alvo = typeof foco === 'string' ? janela.querySelector(foco) : foco;
      (alvo || focaveis()[0] || janela).focus();
    });
    return function liberar() {
      document.removeEventListener('keydown', onKey, true);
      const i = pilha.indexOf(janela); if (i >= 0) pilha.splice(i, 1);
      if (anterior && typeof anterior.focus === 'function' && document.body.contains(anterior)) anterior.focus();
    };
  }
  return { ativar };
})();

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
        <button class="confirm-modal-close" type="button" aria-label="Fechar">${ICONS.x || '×'}</button>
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
    // Enter aciona o botão que está com o foco (comportamento padrão do navegador). Antes, Enter SEMPRE confirmava,
    // mesmo com o foco em "Cancelar" — perigoso em ações como excluir. Por isso o foco inicial é:
    // "Cancelar" em ações perigosas (Enter = desistir) e "Confirmar" nas demais (Enter continua sendo o atalho rápido).
    let liberar = () => {};
    const fechar = (valor) => { liberar(); root.remove(); resolve(valor); };
    const cancel = () => fechar(false);
    const confirm = () => fechar(true);
    root.querySelector('.cancel').onclick = cancel;
    root.querySelector('.confirm').onclick = confirm;
    root.querySelector('.confirm-modal-close').onclick = cancel;
    root.addEventListener('click', (e) => { if (e.target === root) cancel(); });
    liberar = ConectModal.ativar(root.querySelector('.confirm-modal'), { onEscape: cancel, foco: danger ? '.cancel' : '.confirm' });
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
    document.body.appendChild(root); const input = root.querySelector('#conect-rename-input');
    input.setAttribute('aria-labelledby', 'rename-title');
    let liberar = () => {};
    const finish = (result) => { liberar(); root.remove(); resolve(result); };
    root.querySelector('.cancel').onclick = () => finish(null);
    root.querySelector('.confirm').onclick = () => finish(input.value.trim().slice(0, maxLength) || null);
    root.querySelector('.confirm-modal-close').onclick = () => finish(null);
    root.addEventListener('click', (e) => { if (e.target === root) finish(null); });
    // Enter no campo salva; nos botões, cada um faz a própria ação (Enter em "Cancelar" cancela).
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); root.querySelector('.confirm').click(); } });
    liberar = ConectModal.ativar(root.querySelector('.confirm-modal'), { onEscape: () => finish(null), foco: input });
    requestAnimationFrame(() => input.select());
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
