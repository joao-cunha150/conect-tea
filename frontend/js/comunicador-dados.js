// ============================================================
// Comunicador visual — categorias, cartões prontos e regras de validação (arquivo único: navegador E servidor).
//   · Navegador: variável global ConectComunicador (comunicador.html e modo demonstração em api.js).
//   · Servidor: require() — a API valida os cartões próprios e as preferências com as MESMAS regras.
// Os cartões prontos são sugestões: cada pessoa pode esconder os que não usa e criar os seus.
// Nenhum cartão parte do princípio de que todas as pessoas autistas se comunicam do mesmo jeito.
// ============================================================
(function (root, factory) {
  const M = factory(typeof module === 'object' && module.exports ? require('./simbolos.js') : root.ConectSimbolos);
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.ConectComunicador = M;
})(typeof self !== 'undefined' ? self : this, function (Simbolos) {
  'use strict';

  const LIMITES = { cartoes: 80, texto: 80, imagem: 150000, frases: 12, cartoesPorFrase: 12, escondidos: 100 };
  const CATEGORIAS = [
    { id: 'necessidades', nome: 'Necessidades', cor: '#4C8DF6' },
    { id: 'sentimentos', nome: 'Sentimentos', cor: '#E58BD0' },
    { id: 'alimentacao', nome: 'Alimentação', cor: '#F0A43A' },
    { id: 'descanso', nome: 'Descanso', cor: '#7C8CF8' },
    { id: 'atividades', nome: 'Atividades', cor: '#3FB58A' },
    { id: 'preferencias', nome: 'Preferências', cor: '#D9A400' },
    { id: 'ajuda', nome: 'Pedidos de ajuda', cor: '#F07167' },
    { id: 'social', nome: 'Comunicação social', cor: '#2FA9B8' },
  ];
  // [id, categoria, texto, símbolo]. Os ids dos prontos começam com "p-" (os da pessoa são números).
  const PRONTOS = [
    ['p-ajuda', 'necessidades', 'Preciso de ajuda', 'ajuda'],
    ['p-banheiro', 'necessidades', 'Quero ir ao banheiro', 'banheiro'],
    ['p-silencio', 'necessidades', 'Preciso de silêncio', 'silencio'],
    ['p-sair', 'necessidades', 'Quero sair', 'sair'],
    ['p-dor', 'necessidades', 'Estou com dor', 'dor'],
    ['p-frio', 'necessidades', 'Estou com frio', 'frio'],
    ['p-calor', 'necessidades', 'Estou com calor', 'calor'],
    ['p-luz', 'necessidades', 'A luz está forte', 'luz'],
    ['p-confortavel', 'sentimentos', 'Estou confortável', 'confortavel'],
    ['p-feliz', 'sentimentos', 'Estou feliz', 'feliz'],
    ['p-triste', 'sentimentos', 'Estou triste', 'triste'],
    ['p-irritado', 'sentimentos', 'Estou irritado', 'bravo'],
    ['p-cansado', 'sentimentos', 'Estou cansado', 'cansado'],
    ['p-preocupado', 'sentimentos', 'Estou preocupado', 'preocupado'],
    ['p-confuso', 'sentimentos', 'Não entendi', 'confuso'],
    ['p-assustado', 'sentimentos', 'Estou com medo', 'assustado'],
    ['p-agua', 'alimentacao', 'Quero água', 'copo'],
    ['p-comer', 'alimentacao', 'Estou com fome', 'comer'],
    ['p-mais', 'alimentacao', 'Quero mais', 'mais'],
    ['p-acabou', 'alimentacao', 'Terminei', 'acabou'],
    ['p-nao-quero', 'alimentacao', 'Não quero isso', 'nao'],
    ['p-descansar', 'descanso', 'Quero descansar', 'pausa'],
    ['p-dormir', 'descanso', 'Quero dormir', 'lua'],
    ['p-pausa', 'descanso', 'Preciso de uma pausa', 'esperar'],
    ['p-sozinho', 'descanso', 'Quero ficar sozinho', 'sozinho'],
    ['p-casa', 'descanso', 'Quero ir para casa', 'casa'],
    ['p-brincar', 'atividades', 'Quero brincar', 'brincar'],
    ['p-musica', 'atividades', 'Quero ouvir música', 'musica'],
    ['p-tela', 'atividades', 'Quero usar o celular ou a TV', 'tela'],
    ['p-ler', 'atividades', 'Quero ler', 'livro'],
    ['p-passear', 'atividades', 'Quero passear', 'passeio'],
    ['p-desenhar', 'atividades', 'Quero desenhar ou escrever', 'lapis'],
    ['p-gostei', 'preferencias', 'Gostei', 'sim'],
    ['p-nao-gostei', 'preferencias', 'Não gostei', 'nao'],
    ['p-outra', 'preferencias', 'Quero outra coisa', 'estrela'],
    ['p-parar', 'preferencias', 'Quero parar', 'parar'],
    ['p-depois', 'preferencias', 'Agora não, depois', 'esperar'],
    ['p-me-ajuda', 'ajuda', 'Pode me ajudar?', 'ajuda'],
    ['p-explica', 'ajuda', 'Pode explicar de outro jeito?', 'confuso'],
    ['p-tempo', 'ajuda', 'Preciso de mais tempo', 'esperar'],
    ['p-mostra', 'ajuda', 'Pode me mostrar?', 'livro'],
    ['p-nao-toque', 'ajuda', 'Por favor, não me toque', 'parar'],
    ['p-chamar', 'ajuda', 'Chame alguém de confiança', 'pessoa'],
    ['p-conversar', 'social', 'Quero conversar', 'conversar'],
    ['p-sim', 'social', 'Sim', 'sim'],
    ['p-nao', 'social', 'Não', 'nao'],
    ['p-oi', 'social', 'Oi', 'feliz'],
    ['p-tchau', 'social', 'Tchau', 'sair'],
    ['p-obrigado', 'social', 'Obrigado', 'acabou'],
    ['p-companhia', 'social', 'Quero companhia', 'abraco'],
    ['p-escrever', 'social', 'Prefiro responder escrevendo', 'lapis'],
  ].map(([id, categoria, texto, simbolo]) => ({ id, categoria, texto, simbolo, pronto: true }));

  const IDS_CATEGORIAS = CATEGORIAS.map((c) => c.id);
  const IDS_PRONTOS = new Set(PRONTOS.map((c) => c.id));
  const IMAGEM_OK = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
  const limpar = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();

  // Cartão próprio: { texto, categoria, simbolo?, imagem? }. Devolve { erro } ou { valor }.
  function validarCartao(b, { parcial = false } = {}) {
    b = b || {};
    const valor = {};
    if (!parcial || b.texto !== undefined) {
      const t = limpar(b.texto);
      if (!t) return { erro: 'Escreva o texto do cartão.' };
      if (t.length > LIMITES.texto) return { erro: `O texto pode ter até ${LIMITES.texto} caracteres.` };
      if (/[<>]/.test(t)) return { erro: 'O texto não pode ter os sinais < ou >.' };
      valor.texto = t;
    }
    if (!parcial || b.categoria !== undefined) {
      if (!IDS_CATEGORIAS.includes(b.categoria)) return { erro: 'Escolha uma categoria válida.' };
      valor.categoria = b.categoria;
    }
    if (b.simbolo !== undefined) {
      if (b.simbolo === null || b.simbolo === '') valor.simbolo = null;
      else if (!Simbolos || !Simbolos.existe(b.simbolo)) return { erro: 'Escolha um símbolo da lista.' };
      else valor.simbolo = b.simbolo;
    }
    if (b.imagem !== undefined) {
      if (b.imagem === null || b.imagem === '') valor.imagem = null;
      else if (typeof b.imagem !== 'string' || !IMAGEM_OK.test(b.imagem)) return { erro: 'A imagem precisa ser PNG, JPEG ou WEBP.' };
      else if (b.imagem.length > LIMITES.imagem) return { erro: 'A imagem é grande demais. Escolha uma menor.' };
      else valor.imagem = b.imagem;
    }
    return { valor };
  }

  // Preferências: { escondidos?: ['p-...'], frases?: [['p-sim', '12'], ...], velocidade?: 0.5–1.5 }.
  // idsProprios: ids (texto) dos cartões da pessoa, para aceitar frases com cartões próprios.
  function validarPreferencias(b, idsProprios = []) {
    b = b || {};
    const valor = {};
    const proprios = new Set(idsProprios.map(String));
    if (b.escondidos !== undefined) {
      if (!Array.isArray(b.escondidos) || b.escondidos.length > LIMITES.escondidos) return { erro: 'Lista de cartões escondidos inválida.' };
      const lista = [...new Set(b.escondidos.map(String))];
      if (lista.some((id) => !IDS_PRONTOS.has(id))) return { erro: 'Só os cartões prontos podem ser escondidos.' };
      valor.escondidos = lista;
    }
    if (b.frases !== undefined) {
      if (!Array.isArray(b.frases) || b.frases.length > LIMITES.frases) return { erro: `Dá para guardar até ${LIMITES.frases} frases.` };
      const frases = [];
      for (const f of b.frases) {
        if (!Array.isArray(f) || !f.length || f.length > LIMITES.cartoesPorFrase) return { erro: `Cada frase pode ter de 1 a ${LIMITES.cartoesPorFrase} cartões.` };
        const ids = f.map(String);
        if (ids.some((id) => !IDS_PRONTOS.has(id) && !proprios.has(id))) return { erro: 'A frase tem um cartão que não existe.' };
        frases.push(ids);
      }
      valor.frases = frases;
    }
    if (b.velocidade !== undefined) {
      const v = Number(b.velocidade);
      if (!Number.isFinite(v) || v < 0.5 || v > 1.5) return { erro: 'A velocidade da voz vai de 0,5 a 1,5.' };
      valor.velocidade = Math.round(v * 100) / 100;
    }
    return { valor };
  }

  // Monta o texto falado/mostrado a partir de cartões, sem repetir pontuação.
  const frase = (cartoes) => cartoes.map((c) => limpar(c.texto)).filter(Boolean).map((t) => (/[.!?]$/.test(t) ? t : t + '.')).join(' ');

  return { LIMITES, CATEGORIAS, PRONTOS, IDS_PRONTOS, validarCartao, validarPreferencias, frase, categoria: (id) => CATEGORIAS.find((c) => c.id === id) || null };
});
