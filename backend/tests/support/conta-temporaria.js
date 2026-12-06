// =====================================================================
// Conta TEMPORÁRIA para os testes automatizados.
// Usada no lugar da conta demo nas suítes que gastam limites POR CONTA (mensagens à IA por minuto, exportações
// de dados por hora, alterações por minuto). Assim a conta demo não é alterada e o `npm test` pode ser repetido
// sem esbarrar nesses limites, que continuam valendo como sempre.
// No final, `excluir()` apaga a conta pela própria API (DELETE /users/me): a exclusão remove tudo em cascata.
// =====================================================================
const SENHA = 'senhaForte9';

// Exclui pela própria API uma conta criada por um teste (qualquer senha). Devolve o status HTTP (200 = excluída).
function excluirConta(api, token, senha) {
  return fetch(api + '/users/me', {
    method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ password: senha, confirm: 'EXCLUIR MINHA CONTA' }),
  }).then((r) => r.status);
}

async function criarContaTemporaria(api, prefixo = 'teste') {
  const email = `${prefixo}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@teste.local`;
  const res = await fetch(api + '/auth/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Teste ' + prefixo, email, password: SENHA }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status !== 201) throw new Error(`não foi possível criar a conta temporária (${res.status}): ${JSON.stringify(data)}`);
  return {
    ...data, email, senha: SENHA,
    excluir: () => excluirConta(api, data.token, SENHA),
  };
}

module.exports = { criarContaTemporaria, excluirConta };
