// Endereços antigos que deixaram de existir (Situações do cotidiano, Comunicador visual) continuam funcionando:
// esta página só redireciona. Arquivo externo porque a política de segurança (CSP) não permite <script> embutido.
// O <meta http-equiv="refresh"> da página é a reserva se o JavaScript estiver desligado.
(function () {
  var s = document.currentScript, destino = (s && s.getAttribute('data-destino')) || 'index.html';
  if (s && s.hasAttribute('data-guia')) {
    var id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (/^[a-z0-9-]{2,60}$/.test(id)) destino = 'conhecimento.html#guia/' + id;
  }
  location.replace(destino);
})();
