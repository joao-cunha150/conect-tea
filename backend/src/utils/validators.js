// Validação de entrada reutilizável. Cada função devolve { value } ou { error }.
const RESOURCE_TYPES = ['artigo', 'video', 'livro', 'pdf', 'cartilha', 'podcast', 'link'];

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (obj, key) => isPlainObject(obj) && Object.prototype.hasOwnProperty.call(obj, key);

// ID numérico positivo (aceita número ou texto com só dígitos).
function parseId(v) {
  const s = String(v);
  if (!/^[0-9]{1,10}$/.test(s)) return null;
  const n = Number(s);
  return n > 0 && n <= 4294967295 ? n : null;
}

// router.param('id', idParam): responde 400 se o :id da rota não for um inteiro positivo.
function idParam(req, res, next, value) {
  if (parseId(value) === null) return res.status(400).json({ error: 'Identificador inválido.' });
  next();
}

// Paginação segura: page >= 1, 1 <= limit <= maxLimit. Valores inválidos viram 400 (não 500).
function parsePaging(query, { defaultLimit = 12, maxLimit = 100 } = {}) {
  const read = (raw, def, name) => {
    if (raw === undefined || raw === '') return { value: def };
    if (typeof raw !== 'string' || !/^[0-9]{1,6}$/.test(raw)) return { error: `Parâmetro "${name}" inválido.` };
    return { value: Number(raw) };
  };
  const p = read(query.page, 1, 'page'); if (p.error) return p;
  const l = read(query.limit, defaultLimit, 'limit'); if (l.error) return l;
  if (p.value < 1) return { error: 'Parâmetro "page" inválido.' };
  if (l.value < 1) return { error: 'Parâmetro "limit" inválido.' };
  const limit = Math.min(l.value, maxLimit);
  return { page: p.value, limit, offset: (p.value - 1) * limit };
}

// Parâmetro de query opcional que precisa ser texto simples (evita ?x[]=a&x[]=b virar array).
function queryText(raw, { max = 100 } = {}) {
  if (raw === undefined || raw === '') return { value: undefined };
  if (typeof raw !== 'string') return { error: 'Parâmetro de busca inválido.' };
  return { value: raw.trim().slice(0, max) || undefined };
}

// Texto: trim, limite de tamanho; opcional ou obrigatório.
function text(v, label, { max, required = false } = {}) {
  if (v === undefined || v === null || v === '') {
    return required ? { error: `${label} é obrigatório.` } : { value: null };
  }
  if (typeof v !== 'string') return { error: `${label} deve ser um texto.` };
  const t = v.trim();
  if (!t) return required ? { error: `${label} é obrigatório.` } : { value: null };
  if (t.length > max) return { error: `${label} deve ter no máximo ${max} caracteres.` };
  return { value: t };
}

// Link: http(s) ou caminho relativo do projeto (ex.: assets/materiais/guia.pdf).
// Bloqueia javascript:, data:, vbscript: etc. e URLs "//host" sem protocolo.
function link(v, label, { max = 600 } = {}) {
  const t = text(v, label, { max });
  if (t.error || t.value === null) return t;
  const s = t.value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) {
    if (!/^https?:\/\/[^\s]+$/i.test(s)) return { error: `${label} deve começar com http:// ou https://.` };
  } else if (s.startsWith('//') || /\s/.test(s) || s.includes(String.fromCharCode(92)) || s.includes('..')) {
    return { error: `${label} inválido.` };
  }
  return { value: s };
}

function integer(v, label, { min = 1, max = 4294967295 } = {}) {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (!Number.isInteger(n) || n < min || n > max) return { error: `${label} deve ser um número inteiro entre ${min} e ${max}.` };
  return { value: n };
}

function oneOf(v, label, allowed) {
  if (!allowed.includes(v)) return { error: `${label} inválido.` };
  return { value: v };
}

function flag(v, label) {
  if (v === true || v === 1 || v === '1' || v === 'true') return { value: 1 };
  if (v === false || v === 0 || v === '0' || v === 'false') return { value: 0 };
  return { error: `${label} deve ser verdadeiro ou falso.` };
}

// Senhas: mínimo de 8 caracteres, com letras e números, e fora da lista das mais comuns.
// bcrypt só considera os primeiros 72 bytes; recusamos acima disso para não truncar em silêncio.
// (A mesma regra está no frontend em frontend/js/utils.js -> passwordProblem.)
const PASSWORD_MIN = 8;
const COMMON_PASSWORDS = /^(12345678|123456789|1234567890|password1?|senha123|senha1234|qwerty123|abc12345|conecttea1?|11111111|00000000)$/i;
function password(v, label = 'Senha', { min = PASSWORD_MIN } = {}) {
  if (typeof v !== 'string') return { error: `${label} deve ser um texto.` };
  if (v.length < min) return { error: `${label} deve ter pelo menos ${min} caracteres.` };
  if (Buffer.byteLength(v) > 72) return { error: `${label} deve ter no máximo 72 caracteres.` };
  if (!/\p{L}/u.test(v) || !/[0-9]/.test(v)) return { error: `${label} deve misturar letras e números.` };
  if (COMMON_PASSWORDS.test(v)) return { error: `${label} é muito comum. Escolha outra.` };
  return { value: v };
}

// Foto de perfil: imagem em base64 (png, jpeg, webp ou gif) gerada pelo próprio site, ou um endereço https.
// Recusa qualquer outra coisa (javascript:, aspas, HTML...), que poderia virar XSS ao ser exibida.
const AVATAR_MAX = 500000;
function avatar(v) {
  if (v === undefined || v === null || v === '') return { value: null };
  if (typeof v !== 'string') return { error: 'A foto deve ser uma imagem.' };
  const s = v.trim();
  if (s.length > AVATAR_MAX) return { error: 'A foto é grande demais. Escolha uma imagem menor.' };
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s)) return { value: s };
  if (s.length <= 600 && /^https:\/\/[^\s"'<>\\]+$/.test(s)) return { value: s };
  return { error: 'Formato de foto inválido. Envie uma imagem PNG, JPEG, WEBP ou GIF.' };
}

function email(v) {
  const t = text(v, 'Email', { max: 180, required: true });
  if (t.error) return t;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.value)) return { error: 'Informe um email válido.' };
  return { value: t.value.toLowerCase() };
}

// Valida uma lista de verificações e devolve o primeiro erro (ou os valores).
function collect(checks) {
  const out = {};
  for (const [key, result] of Object.entries(checks)) {
    if (result.error) return { error: result.error };
    out[key] = result.value;
  }
  return { value: out };
}

// ---------- Metadados da Biblioteca (migração 010) ----------
// Mesmas listas de scripts/gerar-metadados-sql.js e dos filtros de frontend/js/pages/biblioteca.js.
const META_AUDIENCES = ['autista', 'suspeita', 'familia', 'jovem', 'adulto', 'professor', 'saude', 'cuidador', 'aprender', 'convive', 'inclusao'];
const META_AGES = ['todas', 'infancia', 'adolescencia', 'adulto'];
const META_STAGES = ['todas', 'infantil', 'fundamental', 'medio', 'superior'];
const META_LANGS = ['pt', 'en', 'es'];
const vazio = (x) => x === undefined || x === null || x === '';
function metaAudiences(x) {
  if (vazio(x) || (Array.isArray(x) && !x.length)) return { value: null };
  const lista = Array.isArray(x) ? x : (typeof x === 'string' ? x.split(',') : null);
  if (!lista || !lista.every((a) => typeof a === 'string' && META_AUDIENCES.includes(a.trim()))) return { error: 'Público inválido.' };
  return { value: [...new Set(lista.map((a) => a.trim()))].join(',') };
}
const metaOneOf = (lista, label) => (x) => (vazio(x) ? { value: null } : (lista.includes(x) ? { value: x } : { error: `${label} inválido.` }));
function metaFree(x) {
  if (vazio(x) || x === false || x === 0 || x === '0' || x === 'false') return { value: null };   // NULL = não informado
  if (x === true || x === 1 || x === '1' || x === 'true') return { value: 1 };
  return { error: 'Acesso gratuito deve ser verdadeiro ou falso.' };
}

module.exports = { META_AUDIENCES, META_AGES, META_STAGES, META_LANGS, metaAudiences, metaOneOf, metaFree, avatar, PASSWORD_MIN, RESOURCE_TYPES, isPlainObject, has, parseId, idParam, parsePaging, queryText, text, link, integer, oneOf, flag, password, email, collect };
