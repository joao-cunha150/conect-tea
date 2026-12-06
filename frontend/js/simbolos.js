// ============================================================
// Símbolos visuais do Conect TEA — desenhos simples, de uma cor (a do texto), traço de 1,8 px, grade 24 × 24.
// Usados pela Minha Rotina (ícones das atividades) e pelo Comunicador visual (símbolos dos cartões).
// Arquivo único para não duplicar desenhos. Funciona no navegador (variável ConectSimbolos) e no servidor (require),
// onde só a lista de ids é usada para validar o que a pessoa escolheu.
// Os símbolos são genéricos e neutros (sem rostos realistas, sem gênero ou idade), para servir a qualquer pessoa.
// ============================================================
(function (root, factory) {
  const S = factory();
  if (typeof module === 'object' && module.exports) module.exports = S;
  else root.ConectSimbolos = S;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // rosto: base comum dos sentimentos (círculo + olhos); só a boca/sobrancelhas mudam.
  const rosto = (boca, extra = '') => `<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/>${boca}${extra}`;
  const D = {
    // atividades do dia a dia
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    banho: '<path d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-2Z"/><path d="M6 12V6a2 2 0 0 1 3.5-1.3"/><path d="m7 20-1 2M17 20l1 2"/>',
    dentes: '<path d="M7 3C5 3 3.5 4.6 3.5 7c0 3 1.5 5 2 8s1 6 2.5 6 1.5-4 4-4 2.5 4 4 4 2-3 2.5-6 2-5 2-8c0-2.4-1.5-4-3.5-4s-3 1-5 1-3-1-5-1Z"/>',
    roupa: '<path d="M8 3 4 5.5 2.5 10 6 11v10h12V11l3.5-1L20 5.5 16 3a4 4 0 0 1-8 0Z"/>',
    comer: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    copo: '<path d="M6 3h12l-1.5 17a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1L6 3Z"/><path d="M6.6 9h10.8"/>',
    mochila: '<path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9Z"/><path d="M9 3.5h6"/><path d="M9 14h6v4H9z"/>',
    escola: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/><circle cx="12" cy="10.5" r="1.5"/>',
    livro: '<path d="M3 5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H3V5Z"/><path d="M21 5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h7V5Z"/>',
    lapis: '<path d="M16 3l5 5L8 21H3v-5L16 3Z"/><path d="M13.5 5.5l5 5"/>',
    brincar: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3.5 9.5c5 1.5 12 1.5 17 0M3.5 14.5c5-1.5 12-1.5 17 0"/>',
    musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    tela: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    passeio: '<path d="M12 2 6.5 10H9l-4 6h14l-4-6h2.5L12 2Z"/><path d="M12 16v6"/>',
    onibus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 18v3M17 18v3"/><path d="M8 14.5h.01M16 14.5h.01"/>',
    remedio: '<path d="m10.5 20.5-7-7a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7Z"/><path d="m7 10 7 7"/>',
    pausa: '<path d="M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"/><path d="M2.5 18h19M5 18v2M19 18v2"/><path d="M7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/>',
    casa: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
    // necessidades e pedidos
    ajuda: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M10 9.5V4a1.5 1.5 0 0 1 3 0v6"/><path d="M13 10V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 11a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7h-1a6 6 0 0 1-5.2-3l-2.3-4a1.5 1.5 0 0 1 2.6-1.5L7 14"/>',
    silencio: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
    banheiro: '<path d="M5 3h4v7H5zM5 10h14v2a7 7 0 0 1-7 7h-1"/><path d="M9 19h6v2H9z"/>',
    dor: '<path d="M12 21s-7.5-4.6-9-9.5A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 5.5c-1.5 4.9-9 9.5-9 9.5Z"/><path d="m13 8-2.5 4h3L11 16"/>',
    frio: '<path d="M12 2v20M4 6.5l16 11M20 6.5 4 17.5"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/>',
    calor: '<path d="M10 14.5V4a2 2 0 0 1 4 0v10.5a4 4 0 1 1-4 0Z"/><path d="M12 17.5v-6"/>',
    sair: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h8"/><path d="M10 12h11M18 9l3 3-3 3"/>',
    parar: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Z"/><path d="M8 12h8"/>',
    esperar: '<path d="M6 3h12M6 21h12"/><path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9"/>',
    mais: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    acabou: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    sim: '<path d="M7 10v11H4V10h3Z"/><path d="M7 10 11 3a2 2 0 0 1 3 2l-1 5h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 21H7"/>',
    nao: '<path d="M17 14V3h3v11h-3Z"/><path d="m17 14-4 7a2 2 0 0 1-3-2l1-5H5.5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.7 3H17"/>',
    conversar: '<path d="M4 5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3.5V15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M18 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3.5-3"/>',
    pessoa: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    sozinho: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="M2.5 3.5l19 17"/>',
    luz: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
    abraco: '<circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="6" r="2.5"/><path d="M3 21v-5a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v5"/><path d="M8 15h8"/>',
    // sentimentos (rostos simples, sem traços realistas)
    feliz: rosto('<path d="M8 14.5a4.5 4.5 0 0 0 8 0"/>'),
    triste: rosto('<path d="M8 16.5a4.5 4.5 0 0 1 8 0"/>'),
    bravo: rosto('<path d="M8.5 16h7"/>', '<path d="m7.5 7.5 3 1.5M16.5 7.5l-3 1.5"/>'),
    cansado: '<circle cx="12" cy="12" r="9"/><path d="M8 10.5h2.5M13.5 10.5H16"/><path d="M9.5 15.5h5"/>',
    preocupado: rosto('<path d="M9 16c1-1 2-1 3 0s2 1 3 0"/>', '<path d="m8 7 2.5-1M16 7l-2.5-1"/>'),
    confortavel: '<circle cx="12" cy="12" r="9"/><path d="M8 10c.7-.8 1.8-.8 2.5 0M13.5 10c.7-.8 1.8-.8 2.5 0"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/>',
    confuso: rosto('<path d="M8.5 15.5 10.5 14l2 1.5 2-1.5 1 1"/>'),
    assustado: rosto('<circle cx="12" cy="15.5" r="1.8"/>', '<path d="M8 6.5h2.5M13.5 6.5H16"/>'),
  };
  const NOMES = {
    sol: 'Acordar', banho: 'Banho', dentes: 'Escovar os dentes', roupa: 'Roupa', comer: 'Comer', copo: 'Beber água',
    mochila: 'Mochila', escola: 'Escola', livro: 'Estudar ou ler', lapis: 'Tarefa', brincar: 'Brincar', musica: 'Música',
    tela: 'Tela ou TV', passeio: 'Passeio', onibus: 'Transporte', remedio: 'Remédio', pausa: 'Descansar', casa: 'Casa',
    lua: 'Dormir', estrela: 'Outra coisa', ajuda: 'Ajuda', silencio: 'Silêncio', banheiro: 'Banheiro', dor: 'Dor',
    frio: 'Frio', calor: 'Calor', sair: 'Sair', parar: 'Parar', esperar: 'Esperar', mais: 'Mais', acabou: 'Acabou',
    sim: 'Sim', nao: 'Não', conversar: 'Conversar', pessoa: 'Pessoa', sozinho: 'Ficar sozinho', luz: 'Luz', abraco: 'Companhia',
    feliz: 'Feliz', triste: 'Triste', bravo: 'Irritado', cansado: 'Cansado', preocupado: 'Preocupado', confortavel: 'Confortável',
    confuso: 'Confuso', assustado: 'Assustado',
  };
  const IDS = Object.keys(D);
  const svg = (id, size = 24) => (D[id]
    ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${D[id]}</svg>`
    : '');
  return { IDS, NOMES, existe: (id) => Object.prototype.hasOwnProperty.call(D, id), svg };
});
