-- SÓ LEITURA. Mostra se a migração 015 (capas da Biblioteca) foi aplicada.
SELECT COUNT(*) AS materiais,
       SUM(cover_url LIKE 'assets/capas/%') AS com_capa_da_015,
       SUM(cover_url IS NOT NULL AND cover_url <> '' AND cover_url NOT LIKE 'assets/capas/%') AS com_outra_capa,
       CASE WHEN SUM(cover_url LIKE 'assets/capas/%') >= 195 THEN 'SIM' ELSE 'NAO' END AS migracao_015_aplicada
FROM resources;
