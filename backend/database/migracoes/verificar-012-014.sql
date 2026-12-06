-- =====================================================================
-- Verificador das migrações 012 a 014 — SOMENTE LEITURA (só SELECT; não altera nada).
-- Rode ANTES (para saber o que falta) e DEPOIS de aplicar as migrações (para confirmar).
--   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/verificar-012-014.sql
-- Cada linha mostra a migração, se ela já está aplicada (SIM/NAO) e o que foi conferido.
-- =====================================================================
SET NAMES utf8mb4;

SELECT '012' AS migracao,
       IF((SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mundo_tea_progress') = 1, 'SIM', 'NAO') AS aplicada,
       'tabela mundo_tea_progress (Mundo TEA)' AS conferido
UNION ALL
SELECT '013',
       IF((SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('routines', 'routine_steps')) = 2, 'SIM', 'NAO'),
       'tabelas routines e routine_steps (Minha Rotina)'
UNION ALL
SELECT '014',
       IF((SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('user_content', 'communicator_cards', 'communicator_prefs')) = 3
          AND (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'meta_format') = 1, 'SIM', 'NAO'),
       'tabelas user_content, communicator_cards, communicator_prefs e coluna resources.meta_format';

-- Pré-requisitos (todos devem dar OK antes de aplicar):
--   1) as tabelas novas apontam para users.id, que precisa ser INT UNSIGNED;
--   2) a 014 cria resources.meta_format logo depois de resources.meta_free, coluna criada pela migração 010.
--      Sem a 010, a 014 criaria as três tabelas e pararia com erro na coluna: aplique a 010 antes.
SELECT 'users.id INT UNSIGNED' AS pre_requisito,
       IF((SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'id') = 'int unsigned', 'OK', 'ATENÇÃO: users.id não é int unsigned') AS situacao
UNION ALL
SELECT 'migração 010 (resources.meta_free) — exigida pela 014',
       IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'meta_free') = 1, 'OK', 'FALTA: aplique a 010 antes da 014');
