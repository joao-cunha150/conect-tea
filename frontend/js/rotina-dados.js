// ============================================================
// Minha Rotina — ícones, modelos prontos e VALIDAÇÃO (arquivo único, usado no navegador E no servidor).
//   · No navegador vira a variável global MinhaRotina (minha-rotina.html e o modo demonstração de api.js).
//   · No servidor é carregado com require() (backend/src/controllers/rotinaController.js), então as regras
//     de validação são exatamente as mesmas nos dois lados. O servidor sempre valida de novo.
// Os desenhos dos ícones ficam em js/pages/minha-rotina.js; aqui só a lista fechada de ids permitidos.
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.MinhaRotina = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LIMITES = { rotinas: 30, atividades: 30, titulo: 80, tituloAtividade: 80, descricao: 300, imagem: 150000 };

  const PERIODOS = [
    { id: 'manha', nome: 'Manhã' }, { id: 'escola', nome: 'Escola' }, { id: 'tarde', nome: 'Tarde' },
    { id: 'noite', nome: 'Noite' }, { id: 'outro', nome: 'Outro momento' },
  ];

  const ICONES = [
    ['sol', 'Acordar'], ['banho', 'Banho'], ['dentes', 'Escovar os dentes'], ['roupa', 'Roupa'], ['comer', 'Refeição'],
    ['copo', 'Beber água'], ['mochila', 'Mochila'], ['escola', 'Escola'], ['livro', 'Estudar ou ler'], ['lapis', 'Tarefa'],
    ['brincar', 'Brincar'], ['musica', 'Música'], ['tela', 'Tela ou TV'], ['passeio', 'Passeio'], ['onibus', 'Transporte'],
    ['remedio', 'Remédio'], ['pausa', 'Pausa'], ['casa', 'Casa'], ['lua', 'Dormir'], ['estrela', 'Outra atividade'],
  ].map(([id, nome]) => ({ id, nome }));
  const ICONE_IDS = new Set(ICONES.map((i) => i.id));

  // Modelos prontos. Servem só de ponto de partida: viram uma rotina da pessoa, que pode mudar tudo.
  const MODELOS = [
    { id: 'manha', titulo: 'Rotina da manhã', periodo: 'manha', atividades: [
      ['07:00', 'sol', 'Acordar', 'Abrir a janela e se espreguiçar.'],
      ['07:10', 'banho', 'Ir ao banheiro e lavar o rosto', ''],
      ['07:20', 'roupa', 'Vestir a roupa', 'A roupa pode ser separada na noite anterior.'],
      ['07:30', 'comer', 'Tomar café da manhã', ''],
      ['07:50', 'dentes', 'Escovar os dentes', ''],
      ['08:00', 'mochila', 'Conferir a mochila ou a bolsa', 'Chaves, garrafa de água e o que for usar no dia.'],
    ] },
    { id: 'escola', titulo: 'Dia na escola', periodo: 'escola', atividades: [
      ['07:15', 'onibus', 'Ir para a escola', ''],
      ['07:30', 'escola', 'Chegar e guardar o material', ''],
      ['07:45', 'livro', 'Primeiras aulas', ''],
      ['09:30', 'comer', 'Intervalo e lanche', 'Se precisar, procurar um lugar mais calmo.'],
      ['10:00', 'lapis', 'Aulas depois do intervalo', ''],
      ['12:00', 'casa', 'Voltar para casa', ''],
    ] },
    { id: 'tarde', titulo: 'Rotina da tarde', periodo: 'tarde', atividades: [
      ['12:30', 'comer', 'Almoçar', ''],
      ['13:30', 'pausa', 'Descansar um pouco', 'Um tempo sem tarefas.'],
      ['14:30', 'lapis', 'Fazer a lição ou uma tarefa', 'Uma tarefa de cada vez.'],
      ['15:30', 'copo', 'Lanche e água', ''],
      ['16:00', 'brincar', 'Tempo livre', 'Brincar, desenhar ou fazer algo de que gosta.'],
      ['17:30', 'passeio', 'Sair um pouco ou se movimentar', ''],
    ] },
    { id: 'noite', titulo: 'Rotina da noite', periodo: 'noite', atividades: [
      ['19:00', 'comer', 'Jantar', ''],
      ['19:45', 'tela', 'Tempo de tela', 'Combinar antes quanto tempo vai durar.'],
      ['20:30', 'banho', 'Tomar banho', ''],
      ['20:50', 'mochila', 'Separar as coisas de amanhã', ''],
      ['21:00', 'dentes', 'Escovar os dentes', ''],
      ['21:15', 'lua', 'Deitar e descansar', 'Luz baixa e silêncio.'],
    ] },
  ].map((m) => ({ ...m, atividades: m.atividades.map(([horario, icone, titulo, descricao]) => ({ horario, icone, titulo, descricao })) }));
  const modelo = (id) => MODELOS.find((m) => m.id === id) || null;

  // ---------- validação ----------
  const vazio = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
  function texto(v, rotulo, max, obrigatorio) {
    if (vazio(v)) return obrigatorio ? { erro: `${rotulo} é obrigatório.` } : { valor: null };
    if (typeof v !== 'string') return { erro: `${rotulo} deve ser um texto.` };
    const t = v.trim().replace(/\s+/g, ' ');
    if (t.length > max) return { erro: `${rotulo} deve ter no máximo ${max} caracteres.` };
    if (/[<>]/.test(t)) return { erro: `${rotulo} não pode ter os caracteres < ou >.` };
    return { valor: t };
  }

  // Rotina: { titulo, periodo }. parcial=true aceita só os campos enviados (edição).
  function validarRotina(b, { parcial = false } = {}) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return { erro: 'Dados inválidos.' };
    const out = {};
    if (!parcial || b.titulo !== undefined) { const t = texto(b.titulo, 'O nome da rotina', LIMITES.titulo, true); if (t.erro) return t; out.titulo = t.valor; }
    if (!parcial || b.periodo !== undefined) {
      const p = vazio(b.periodo) ? 'outro' : b.periodo;
      if (!PERIODOS.some((x) => x.id === p)) return { erro: 'Momento do dia inválido.' };
      out.periodo = p;
    }
    if (parcial && !Object.keys(out).length) return { erro: 'Nada para alterar.' };
    return { valor: out };
  }

  // Atividade: { titulo, descricao, horario 'HH:MM', icone, imagem (data:image/...;base64) }.
  function validarAtividade(b, { parcial = false } = {}) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return { erro: 'Dados inválidos.' };
    const out = {};
    if (!parcial || b.titulo !== undefined) { const t = texto(b.titulo, 'O nome da atividade', LIMITES.tituloAtividade, true); if (t.erro) return t; out.titulo = t.valor; }
    if (!parcial || b.descricao !== undefined) { const t = texto(b.descricao, 'A descrição', LIMITES.descricao, false); if (t.erro) return t; out.descricao = t.valor; }
    if (!parcial || b.horario !== undefined) {
      if (vazio(b.horario)) out.horario = null;
      else if (typeof b.horario !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.horario.trim())) return { erro: 'Horário inválido. Use o formato 08:30.' };
      else out.horario = b.horario.trim();
    }
    if (!parcial || b.icone !== undefined) {
      if (vazio(b.icone)) out.icone = null;
      else if (!ICONE_IDS.has(b.icone)) return { erro: 'Ícone inválido.' };
      else out.icone = b.icone;
    }
    if (!parcial || b.imagem !== undefined) {
      if (vazio(b.imagem)) out.imagem = null;
      else if (typeof b.imagem !== 'string' || b.imagem.length > LIMITES.imagem) return { erro: 'A imagem é grande demais. Escolha uma imagem menor.' };
      else if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(b.imagem)) return { erro: 'Formato de imagem inválido. Use PNG, JPEG ou WEBP.' };
      else out.imagem = b.imagem;
    }
    if (parcial && !Object.keys(out).length) return { erro: 'Nada para alterar.' };
    return { valor: out };
  }

  // Nova ordem: lista com TODOS os ids das atividades da rotina, cada um uma vez.
  function validarOrdem(ids, atuais) {
    if (!Array.isArray(ids) || ids.length !== atuais.length) return { erro: 'A nova ordem precisa ter todas as atividades.' };
    const nums = ids.map(Number);
    const set = new Set(nums);
    if (set.size !== nums.length || !atuais.every((id) => set.has(Number(id)))) return { erro: 'A nova ordem precisa ter todas as atividades, uma vez cada.' };
    return { valor: nums };
  }

  // Resumo de progresso (o mesmo cálculo na lista, na rotina e no servidor).
  function progresso(atividades) {
    const total = atividades.length, feitas = atividades.filter((a) => a.concluida).length;
    return { total, feitas, percentual: total ? Math.round((feitas / total) * 100) : 0 };
  }

  return { LIMITES, PERIODOS, ICONES, MODELOS, modelo, validarRotina, validarAtividade, validarOrdem, progresso };
});
