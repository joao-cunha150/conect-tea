-- ============================================================
-- Migração ADITIVA 2: amplia a Biblioteca com 13 materiais verificados (22/11/2026).
-- Segura: só INSERT, sem apagar nem alterar nada. Idempotente (cada item só entra se o link ainda não existir).
-- NÃO foi executada no banco real. Faça backup e rode primeiro em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/003-biblioteca-ampliada-2.sql
-- Para DESFAZER: backend/database/migracoes/003-biblioteca-ampliada-2-desfazer.sql
-- ============================================================
SET NAMES utf8mb4;

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Decreto nº 8.368/2014: regulamenta a Lei Berenice Piana', 'Texto oficial do decreto que regulamenta a política nacional de proteção da pessoa com autismo.', 'Fonte e autoria: Presidência da República (Planalto). Idioma: português. Texto oficial do Decreto nº 8.368/2014, que regulamenta a Lei nº 12.764/2012, a lei que institui a Política Nacional de Proteção dos Direitos da Pessoa com Transtorno do Espectro Autista. Útil para entender como a lei se aplica na prática.', 'artigo', 5, 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/decreto/d8368.htm', 12, 1, 0, NOW() - INTERVAL 2 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/decreto/d8368.htm');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Convenção sobre os Direitos das Pessoas com Deficiência (Decreto nº 6.949/2009)', 'Texto oficial que promulga no Brasil a convenção internacional sobre os direitos das pessoas com deficiência.', 'Fonte e autoria: Presidência da República (Planalto). Idioma: português. Texto oficial do Decreto nº 6.949/2009, que promulga a Convenção Internacional sobre os Direitos das Pessoas com Deficiência e seu Protocolo Facultativo, assinados em Nova York em 30 de março de 2007. Documento de referência para direitos como acessibilidade, educação e trabalho.', 'artigo', 5, 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6949.htm', 30, 1, 0, NOW() - INTERVAL 3 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6949.htm');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Cartilha OAB-RJ: autismo, garantia de direitos, inclusão e informação', 'Perguntas e respostas sobre o autismo, produzidas por comissões de direitos dos autistas da OAB.', 'Fonte e autoria: Comissão dos Direitos dos Autistas e seus Familiares da OAB/RJ e da Subseção de Niterói. Idioma: português. Cartilha em formato de perguntas e respostas sobre o autismo, com foco em garantia de direitos, inclusão e informação. Público: pessoas autistas, famílias e profissionais.', 'cartilha', 5, 'https://oabrj.org.br/sites/default/files/cartilha_autismo_2.pdf', 20, 1, 0, NOW() - INTERVAL 4 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://oabrj.org.br/sites/default/files/cartilha_autismo_2.pdf');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Cartilha para os familiares: As entrelinhas do autismo (MPSC)', 'Cartilha do Ministério Público de Santa Catarina dirigida a familiares de pessoas autistas.', 'Fonte e autoria: Ministério Público de Santa Catarina (MPSC), elaborada pelos Centros de Apoio Operacional dos Direitos Humanos e Terceiro Setor e da Infância, Juventude e Educação (Florianópolis, 2022). Idioma: português. Cartilha voltada a familiares.', 'cartilha', 9, 'https://www.mpsc.mp.br/documents/d/guest/2024-06-25_cartilha-familiares_entrelinhas-autismo_op2', 20, 1, 0, NOW() - INTERVAL 5 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.mpsc.mp.br/documents/d/guest/2024-06-25_cartilha-familiares_entrelinhas-autismo_op2');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Transtorno do Espectro Autista: guia de orientações para as Instituições de Ensino Superior', 'Guia da UNESP para universidades e faculdades acolherem estudantes autistas.', 'Fonte e autoria: UNESP, com realização do CAADI e apoio do Governo do Estado de São Paulo (Secretaria dos Direitos da Pessoa com Deficiência). 2ª edição, 2023. Idioma: português. Guia de orientações sobre TEA para instituições de ensino superior. Público: gestores, professores e estudantes universitários.', 'pdf', 6, 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/TEA-Guia-de-orientacoes-para-as-IES.pdf', 30, 1, 0, NOW() - INTERVAL 6 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/TEA-Guia-de-orientacoes-para-as-IES.pdf');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'E-book: Formação do docente universitário para a inclusão de pessoas com TEA (UEPG)', 'E-book gratuito da UEPG sobre a formação de professores universitários para incluir estudantes autistas.', 'Fonte e autoria: Universidade Estadual de Ponta Grossa (UEPG), Pró-Reitoria de Graduação, 2025. Autoria: Danielle Cristina Martins, Graciete Tozetto Goes e Renata Lopes. Idioma: português. Material voltado à formação de docentes do ensino superior.', 'livro', 6, 'https://www2.uepg.br/proex/wp-content/uploads/sites/8/2025/03/Ebook-Assessoria-Autismo.pdf', 45, 1, 0, NOW() - INTERVAL 7 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www2.uepg.br/proex/wp-content/uploads/sites/8/2025/03/Ebook-Assessoria-Autismo.pdf');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Manual para professores (CAUSP, Universidade de São Paulo)', 'Manual curto para professores, publicado no site do IFSC/USP.', 'Fonte e autoria: documento intitulado “Manual para professores CAUSP” (19 páginas), publicado no site do IFSC/USP, Universidade de São Paulo. Idioma: português. Público: professores. Complementa o guia “Tenho um aluno autista, e agora?”, também presente na Biblioteca.', 'pdf', 6, 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/Guia_CAUSP.pdf', 15, 1, 0, NOW() - INTERVAL 8 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/Guia_CAUSP.pdf');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Puberdade, sexo e sexualidade: uma introdução para adolescentes e adultos autistas', 'Guia do Vanderbilt Kennedy Center, em português, sobre puberdade e sexualidade para adolescentes e adultos autistas.', 'Fonte e autoria: Vanderbilt Kennedy Center (Vanderbilt University Medical Center, EUA). Idioma: português (versão traduzida), 16 páginas. Material de apoio dirigido a adolescentes e adultos autistas. Pode ser lido junto com um adulto de confiança.', 'pdf', 8, 'https://vkc.vumc.org/assets/files/resources/sexedtoolkit_port.pdf', 25, 1, 0, NOW() - INTERVAL 9 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://vkc.vumc.org/assets/files/resources/sexedtoolkit_port.pdf');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Jovens autistas e a transição para a vida adulta: revisão sistemática da literatura', 'Revisão científica de acesso aberto sobre a transição de jovens autistas para a vida adulta.', 'Fonte e autoria: Revista Ibero-Americana de Estudos em Educação (UNESP, campus de Araraquara). Idioma: português. Artigo científico que revisa a literatura nacional e internacional sobre a transição de jovens autistas para a vida adulta. Público: jovens, famílias, escolas e pesquisadores.', 'artigo', 7, 'https://periodicos.fclar.unesp.br/iberoamericana/article/view/20323', 30, 1, 0, NOW() - INTERVAL 10 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://periodicos.fclar.unesp.br/iberoamericana/article/view/20323');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'TEA na Atenção Especializada (Ministério da Saúde)', 'Página oficial do Ministério da Saúde sobre o cuidado de pessoas com TEA na atenção especializada do SUS.', 'Fonte e autoria: Ministério da Saúde (gov.br). Idioma: português. Página institucional sobre o cuidado de pessoas com TEA na atenção especializada do SUS. Útil para famílias e profissionais que buscam entender a rede de saúde.', 'artigo', 8, 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/autismo/atencao-especializada', 8, 1, 0, NOW() - INTERVAL 11 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/autismo/atencao-especializada');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'NHS: autismo — informações gerais (em inglês)', 'Página do serviço público de saúde do Reino Unido com informações gerais sobre autismo.', 'Fonte e autoria: NHS (serviço nacional de saúde do Reino Unido). Idioma: inglês. Página de informações gerais sobre autismo, mantida por um serviço público de saúde. Pode ser lida com a ajuda de um tradutor do navegador.', 'artigo', 1, 'https://www.nhs.uk/conditions/autism/', 8, 1, 0, NOW() - INTERVAL 12 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.nhs.uk/conditions/autism/');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'CDC: tratamento e intervenções no transtorno do espectro autista (em inglês)', 'Página dos Centros de Controle e Prevenção de Doenças dos EUA sobre intervenções e apoios no TEA.', 'Fonte e autoria: Centros de Controle e Prevenção de Doenças dos EUA (CDC). Idioma: inglês. Página sobre tratamento e intervenções no transtorno do espectro autista. As práticas variam de pessoa para pessoa; converse sempre com profissionais de confiança.', 'artigo', 8, 'https://www.cdc.gov/autism/treatment/index.html', 10, 1, 0, NOW() - INTERVAL 13 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.cdc.gov/autism/treatment/index.html');

INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)
SELECT 'Autism Central: puberdade e autismo (em inglês)', 'Orientações, em inglês, sobre puberdade para jovens autistas e para quem os apoia.', 'Fonte e autoria: Autism Central (autismcentral.nhs.uk), Reino Unido. Idioma: inglês. Orientações sobre puberdade para jovens autistas e para as pessoas que os apoiam.', 'artigo', 8, 'https://www.autismcentral.nhs.uk/guidance/puberty', 10, 1, 0, NOW() - INTERVAL 14 DAY FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = 'https://www.autismcentral.nhs.uk/guidance/puberty');
