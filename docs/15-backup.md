# 15. Rotina segura de backup do banco

O banco do Conect TEA guarda contas, conversas, planos e dados sensíveis (bem-estar, pessoa de confiança). Um backup é uma **cópia completa** desses dados — por isso precisa ser feito com regularidade **e** guardado com o mesmo cuidado que o próprio banco.

> Esta rotina usa só ferramentas gratuitas: DBeaver (ou o `mysqldump` que vem com o MySQL) e 7-Zip para criptografar.

## 1. Quando fazer

| Momento | Por quê |
|---|---|
| **Antes de qualquer migração** (`database/migracoes/*.sql`) ou script SQL | Se algo der errado, dá para voltar ao estado anterior |
| **Antes de publicar uma versão nova** | Mudanças no código podem gravar dados de outro jeito |
| **Uma vez por mês**, mesmo sem mudanças | Planos gratuitos (Aiven, TiDB) não garantem os dados para sempre |
| Antes de trocar de provedor ou de plano | Para migrar com segurança |

## 2. Como fazer

### Opção A — DBeaver (sem linha de comando)
1. Conecte no banco (com SSL; no Aiven, com o `ca.pem` — veja `docs/13-deploy-vercel.md`).
2. Botão direito no banco → **Ferramentas → Dump do banco** (*Tools → Dump database*).
3. Marque **todas as tabelas**. Em opções: *Estrutura e dados*, *Usar uma única transação* (consistência) e *Incluir CREATE*.
4. Salve em uma pasta **fora do projeto**, com um nome como `conect-tea-backup-2026-12-01.sql`.

### Opção B — `mysqldump`
```bash
# Troque HOST, PORTA, USUARIO e BANCO. A senha é pedida na tela (não fica no histórico do terminal).
mysqldump -h HOST -P PORTA -u USUARIO -p \
  --single-transaction --routines --triggers --no-tablespaces --set-gtid-purged=OFF \
  --ssl-ca=caminho/para/ca.pem \
  BANCO > conect-tea-backup-AAAA-MM-DD.sql
```
- `--single-transaction`: cópia consistente sem travar o site.
- `--set-gtid-purged=OFF`: evita erro ao restaurar em outro servidor (necessário no Aiven).
- `--ssl-ca`: só no Aiven (o TiDB usa certificado público e dispensa).

## 3. Como guardar (o mais importante)

1. **Nunca dentro da pasta do projeto** e nunca no GitHub. (O `.gitignore` bloqueia nomes como `backup*.sql` e `dump*.sql`, mas não conte só com isso.)
2. **Criptografe** antes de guardar: no 7-Zip, *Adicionar ao arquivo* → formato `7z` → **Criptografia AES-256** com uma senha forte e marque *Criptografar nomes de arquivos*. Apague o `.sql` sem criptografia depois de conferir o `.7z`.
3. **Guarde a senha do arquivo em outro lugar** (gerenciador de senhas). Sem ela, o backup não pode ser aberto — nem por você.
4. **Duas cópias em lugares diferentes**: por exemplo, um disco externo e uma pasta pessoal de nuvem (Google Drive/OneDrive). Só a versão **criptografada** vai para a nuvem.
5. **Rotação:** mantenha os **3 backups mensais mais recentes** e apague os mais antigos. Assim, dados de uma conta excluída deixam de existir nos backups em até 90 dias — exatamente o que a [Política de privacidade](../frontend/privacidade.html) promete.

## 4. Teste a restauração (a cada 3 meses)

Backup que nunca foi restaurado é só uma esperança. Teste **em um banco local de teste**, nunca no de produção:

```bash
# MySQL local, banco vazio só para o teste
mysql -u root -p -e "CREATE DATABASE conect_restauracao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root -p conect_restauracao < conect-tea-backup-AAAA-MM-DD.sql
mysql -u root -p conect_restauracao -e "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM resources;"
# confira os números com os do site e depois apague o banco de teste:
mysql -u root -p -e "DROP DATABASE conect_restauracao"
```

## 5. Como restaurar de verdade (emergência)

1. **Pare e respire.** Não rode nada no banco de produção sem saber exatamente o que vai acontecer.
2. Faça **um backup do estado atual** (mesmo quebrado): pode ter dados que o backup antigo não tem.
3. Restaure primeiro em um **banco novo** do provedor (ou local) e confira.
4. Só então aponte o Vercel para o banco restaurado (troque `DB_NAME`/`DB_HOST` e faça *Redeploy*) — assim o banco original fica intacto até você ter certeza.
5. Tudo o que foi gravado entre o backup e o problema é perdido: avise as pessoas, se for o caso.

## 6. Backups do provedor

Confira no painel do seu provedor se o **plano gratuito** inclui backups automáticos e por quantos dias. Eles ajudam, mas **não substituem** a sua cópia: se a conta do provedor for perdida ou o serviço gratuito for encerrado, os backups dele vão junto.

## 7. Checklist mensal

- [ ] Dump feito (DBeaver ou `mysqldump`) e salvo fora do projeto
- [ ] Arquivo criptografado com AES-256 e o `.sql` aberto apagado
- [ ] Duas cópias em lugares diferentes
- [ ] Backups com mais de 3 meses apagados
- [ ] (A cada 3 meses) restauração testada em banco local
