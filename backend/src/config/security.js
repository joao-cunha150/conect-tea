// ============================================================================
// security.js — política de segurança do navegador (CSP) e de origens (CORS).
//
// CSP do SITE (páginas HTML, CSS, JS):
//   - scripts só do próprio site (nenhum <script> inline nem onclick="..." — todos foram movidos para arquivos .js);
//   - estilos do próprio site + estilos inline (o visual usa atributos style="...");
//   - imagens do site, base64 (foto de perfil) e https (capas de materiais);
//   - iframes https (vídeos do YouTube/Vimeo e pré-visualização de PDFs da Biblioteca);
//   - conexões (fetch) só com a própria origem (a API fica em /api no mesmo domínio).
// O MESMO texto precisa estar em vercel.json (o teste tests/seguranca.test.js confere que são iguais).
// ============================================================================

const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self' https:",
  "frame-src 'self' https:",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

// A API só devolve JSON: não precisa carregar nada.
const API_CSP = "default-src 'none'; frame-ancestors 'none'";

const COMMON_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

function isProduction() {
  return process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
}

// Lista de origens permitidas a chamar a API pelo navegador.
//   - ALLOWED_ORIGINS definido -> só essas (separadas por vírgula);
//   - produção/Vercel sem ALLOWED_ORIGINS -> nenhuma outra origem (o site e a API estão no MESMO domínio, não precisam de CORS);
//   - desenvolvimento -> qualquer localhost/127.0.0.1 (Live Server, teste-local.js etc.).
function corsOptions() {
  const allowed = String(process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean);
  if (allowed.length) return { origin: allowed };
  if (isProduction()) return { origin: false };
  return { origin: (origin, cb) => cb(null, !origin || LOCAL_ORIGIN.test(origin)) };
}

module.exports = { SITE_CSP, API_CSP, COMMON_HEADERS, corsOptions, isProduction };
