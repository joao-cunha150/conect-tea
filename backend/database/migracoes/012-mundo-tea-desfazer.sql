-- Desfaz a migração 012 (Mundo TEA): remove SÓ a tabela criada por ela (e o progresso do Mundo TEA que ela guarda).
-- Não toca em users nem em nenhuma outra tabela. Faça BACKUP antes.
DROP TABLE IF EXISTS mundo_tea_progress;
