-- Desfaz a migração 013 (Minha Rotina): remove SÓ as duas tabelas criadas por ela (e as rotinas que guardam).
-- Não toca em users nem em nenhuma outra tabela. Faça BACKUP antes.
DROP TABLE IF EXISTS routine_steps;
DROP TABLE IF EXISTS routines;
