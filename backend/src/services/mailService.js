// ============================================================================
// mailService.js — envio de e-mail de recuperação de senha (sem dependências novas).
// Usa a API HTTP do Resend (https://resend.com). Para ativar, defina nas variáveis de ambiente:
//   RESEND_API_KEY=...            (chave do provedor — NUNCA no código)
//   MAIL_FROM="Conect TEA <nao-responder@seu-dominio.com>"   (remetente verificado no provedor)
//   APP_URL=https://seu-site.vercel.app   (endereço público do site, usado no link)
// Sem essas variáveis o e-mail NÃO é enviado (e o servidor registra um aviso, sem expor o token).
// ============================================================================
const { isProduction } = require('../config/security');   // NODE_ENV=production OU Vercel
const mailStatus =() => ({ configured: Boolean(String(process.env.RESEND_API_KEY || '').trim() && String(process.env.MAIL_FROM || '').trim()) });

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function sendPasswordReset({ to, name, token }) {
  if (!mailStatus().configured) return { sent: false, reason: 'not_configured' };
  const base = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(base)) return { sent: false, reason: 'app_url_missing' };
  const link = `${base}/redefinir-senha.html?token=${encodeURIComponent(token)}`;
  const first = escapeHtml(String(name || '').split(' ')[0] || 'olá');
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#10192e">
    <h2 style="margin:0 0 12px">Redefinir sua senha</h2>
    <p>Oi, ${first}. Recebemos um pedido para redefinir a senha da sua conta no Conect TEA.</p>
    <p><a href="${link}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#2b5ce0;color:#fff;text-decoration:none;font-weight:600">Escolher nova senha</a></p>
    <p style="font-size:14px;color:#44506a">O link vale por 30 minutos e só pode ser usado uma vez. Se você não pediu isso, ignore este e-mail: sua senha continua a mesma.</p></div>`;
  const text = `Redefinir sua senha no Conect TEA\n\nAcesse: ${link}\n\nO link vale por 30 minutos. Se você não pediu isso, ignore este e-mail.`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${String(process.env.RESEND_API_KEY).trim()}` },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject: 'Redefinir sua senha — Conect TEA', html, text }),
      signal: controller.signal,
    });
    if (!r.ok) { const d = await r.json().catch(() => ({})); return { sent: false, reason: 'provider_error', status: r.status, detail: String(d.message || d.name || '').slice(0, 160) }; }
    return { sent: true };
  } catch (e) { return { sent: false, reason: e.name === 'AbortError' ? 'timeout' : 'network' }; }
  finally { clearTimeout(timer); }
}

// ---------------------------------------------------------------------------
// Aviso do Modo crise para a pessoa de confiança. Só o nome e um pedido de contato: nenhum detalhe de saúde, conversa ou localização.
// Remetente: CRISIS_MAIL_FROM (se existir) ou MAIL_FROM, ex.: "Conect TEA <avisos@seu-dominio.com>" (domínio verificado no Resend).
// RESEND_API_URL existe só para testes automatizados contra um servidor LOCAL (http://localhost ou 127.0.0.1).
// Em produção (NODE_ENV=production ou Vercel) ela é IGNORADA, assim como qualquer endereço que não seja local:
// os avisos só podem ir para o Resend oficial — uma variável esquecida ou maliciosa não consegue desviá-los.
// ---------------------------------------------------------------------------
const RESEND_OFICIAL = 'https://api.resend.com/emails';
function resendUrl() {
  const custom = String(process.env.RESEND_API_URL || '').trim();
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(custom);
  return custom && local && !isProduction() ? custom : RESEND_OFICIAL;
}
const crisisFrom = () => String(process.env.CRISIS_MAIL_FROM || process.env.MAIL_FROM || '').trim();
const crisisMailStatus = () => ({ configured: Boolean(String(process.env.RESEND_API_KEY || '').trim() && crisisFrom()) });

function crisisAlertContent({ senderName, contactName }) {
  const who = String(senderName).trim(), to = String(contactName).trim();
  const subject = `${who} gostaria de receber seu apoio — Conect TEA`;
  const text = `Olá, ${to}!\n\nEsta é uma mensagem enviada pelo Conect TEA. ${who} não está se sentindo bem neste momento e gostaria de receber seu apoio. Se possível, entre em contato com essa pessoa.\n\n` +
    `Por que você recebeu isto: ${who} cadastrou você como pessoa de confiança no Conect TEA e escolheu enviar este aviso agora. O aviso não traz nenhum outro detalhe. ` +
    `Se não quiser mais receber, avise ${who}.\n\nEm caso de emergência (risco imediato), ligue 192 (SAMU) ou procure o serviço de emergência da sua região. Apoio emocional: CVV, 188, 24 horas.\n\nConect TEA`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:540px;margin:auto;color:#10192e;background:#ffffff">
    <div style="padding:18px 24px;background:#050f2e;border-radius:14px 14px 0 0"><span style="font-size:18px;font-weight:700;letter-spacing:.12em;color:#ffffff">CONECT <span style="color:#35c2ea">TEA</span></span></div>
    <div style="padding:24px;border:1px solid #d9e3f5;border-top:0;border-radius:0 0 14px 14px">
      <p style="margin:0 0 14px;font-size:16px">Olá, ${escapeHtml(to)}!</p>
      <p style="margin:0 0 14px;font-size:16px;line-height:1.55">Esta é uma mensagem enviada pelo Conect TEA. <strong>${escapeHtml(who)}</strong> não está se sentindo bem neste momento e gostaria de receber seu apoio. Se possível, entre em contato com essa pessoa.</p>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.55;color:#44506a">Você recebeu este aviso porque ${escapeHtml(who)} cadastrou você como pessoa de confiança no Conect TEA e escolheu enviá-lo agora. O aviso não traz nenhum outro detalhe. Se não quiser mais receber, avise ${escapeHtml(who)}.</p>
      <p style="margin:0;font-size:13px;line-height:1.55;color:#44506a">Em caso de emergência (risco imediato), ligue 192 (SAMU) ou procure o serviço de emergência da sua região. Apoio emocional: CVV, 188, 24 horas.</p>
    </div></div>`;
  return { subject, text, html };
}

// Resultado: { accepted:true, id } quando o Resend ACEITOU o envio; caso contrário { accepted:false, reason }. Nunca devolve sucesso sem confirmação do provedor.
async function sendCrisisAlert({ to, contactName, senderName }) {
  if (!crisisMailStatus().configured) return { accepted: false, reason: 'not_configured' };
  const { subject, text, html } = crisisAlertContent({ senderName, contactName });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const r = await fetch(resendUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${String(process.env.RESEND_API_KEY).trim()}` },
      body: JSON.stringify({ from: crisisFrom(), to: [to], subject, html, text }),
      signal: controller.signal,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return { accepted: false, reason: r.status === 429 ? 'provider_limit' : (r.status === 401 || r.status === 403 ? 'provider_credentials' : 'provider_error'), status: r.status, detail: String(d.message || d.name || '').slice(0, 160) };
    if (!d.id) return { accepted: false, reason: 'provider_no_confirmation' };
    return { accepted: true, id: String(d.id).slice(0, 80) };
  } catch (e) { return { accepted: false, reason: e.name === 'AbortError' ? 'timeout' : 'network' }; }
  finally { clearTimeout(timer); }
}

module.exports = { sendPasswordReset, mailStatus, sendCrisisAlert, crisisMailStatus, crisisAlertContent, resendUrl };
