// Gera, a partir desta lista única, os 13 materiais da 2ª ampliação da Biblioteca:
//   frontend/js/catalog-ampliado-2.js                         (catálogo do site / modo demonstração)
//   backend/database/migracoes/003-biblioteca-ampliada-2.sql       (INSERT idempotente para o MySQL)
//   backend/database/migracoes/003-biblioteca-ampliada-2-desfazer.sql
// Uso: node scripts/gerar-biblioteca-2.js
// Todos os links foram abertos em 22/11/2026; os PDFs foram conferidos pela capa/primeira página e as leis pelo texto oficial.
// Os resumos são originais do Conect TEA e só afirmam o que foi verificado (título, instituição, tipo e público).
const fs = require('fs');
const path = require('path');
const THEME_ID = { entendendo: 1, comunicacao: 2, sensorial: 3, rotina: 4, direitos: 5, educacao: 6, 'vida-adulta': 7, 'bem-estar': 8, familia: 9 };

const ITEMS = [
  { id: 402, theme: 'direitos', type: 'artigo', min: 12, days: 2, url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/decreto/d8368.htm',
    title: 'Decreto nº 8.368/2014: regulamenta a Lei Berenice Piana',
    summary: 'Texto oficial do decreto que regulamenta a política nacional de proteção da pessoa com autismo.',
    content: 'Fonte e autoria: Presidência da República (Planalto). Idioma: português. Texto oficial do Decreto nº 8.368/2014, que regulamenta a Lei nº 12.764/2012, a lei que institui a Política Nacional de Proteção dos Direitos da Pessoa com Transtorno do Espectro Autista. Útil para entender como a lei se aplica na prática.' },
  { id: 403, theme: 'direitos', type: 'artigo', min: 30, days: 3, url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6949.htm',
    title: 'Convenção sobre os Direitos das Pessoas com Deficiência (Decreto nº 6.949/2009)',
    summary: 'Texto oficial que promulga no Brasil a convenção internacional sobre os direitos das pessoas com deficiência.',
    content: 'Fonte e autoria: Presidência da República (Planalto). Idioma: português. Texto oficial do Decreto nº 6.949/2009, que promulga a Convenção Internacional sobre os Direitos das Pessoas com Deficiência e seu Protocolo Facultativo, assinados em Nova York em 30 de março de 2007. Documento de referência para direitos como acessibilidade, educação e trabalho.' },
  { id: 404, theme: 'direitos', type: 'cartilha', min: 20, days: 4, url: 'https://oabrj.org.br/sites/default/files/cartilha_autismo_2.pdf',
    title: 'Cartilha OAB-RJ: autismo, garantia de direitos, inclusão e informação',
    summary: 'Perguntas e respostas sobre o autismo, produzidas por comissões de direitos dos autistas da OAB.',
    content: 'Fonte e autoria: Comissão dos Direitos dos Autistas e seus Familiares da OAB/RJ e da Subseção de Niterói. Idioma: português. Cartilha em formato de perguntas e respostas sobre o autismo, com foco em garantia de direitos, inclusão e informação. Público: pessoas autistas, famílias e profissionais.' },
  { id: 405, theme: 'familia', type: 'cartilha', min: 20, days: 5, url: 'https://www.mpsc.mp.br/documents/d/guest/2024-06-25_cartilha-familiares_entrelinhas-autismo_op2',
    title: 'Cartilha para os familiares: As entrelinhas do autismo (MPSC)',
    summary: 'Cartilha do Ministério Público de Santa Catarina dirigida a familiares de pessoas autistas.',
    content: 'Fonte e autoria: Ministério Público de Santa Catarina (MPSC), elaborada pelos Centros de Apoio Operacional dos Direitos Humanos e Terceiro Setor e da Infância, Juventude e Educação (Florianópolis, 2022). Idioma: português. Cartilha voltada a familiares.' },
  { id: 406, theme: 'educacao', type: 'pdf', min: 30, days: 6, url: 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/TEA-Guia-de-orientacoes-para-as-IES.pdf',
    title: 'Transtorno do Espectro Autista: guia de orientações para as Instituições de Ensino Superior',
    summary: 'Guia da UNESP para universidades e faculdades acolherem estudantes autistas.',
    content: 'Fonte e autoria: UNESP, com realização do CAADI e apoio do Governo do Estado de São Paulo (Secretaria dos Direitos da Pessoa com Deficiência). 2ª edição, 2023. Idioma: português. Guia de orientações sobre TEA para instituições de ensino superior. Público: gestores, professores e estudantes universitários.' },
  { id: 407, theme: 'educacao', type: 'livro', min: 45, days: 7, url: 'https://www2.uepg.br/proex/wp-content/uploads/sites/8/2025/03/Ebook-Assessoria-Autismo.pdf',
    title: 'E-book: Formação do docente universitário para a inclusão de pessoas com TEA (UEPG)',
    summary: 'E-book gratuito da UEPG sobre a formação de professores universitários para incluir estudantes autistas.',
    content: 'Fonte e autoria: Universidade Estadual de Ponta Grossa (UEPG), Pró-Reitoria de Graduação, 2025. Autoria: Danielle Cristina Martins, Graciete Tozetto Goes e Renata Lopes. Idioma: português. Material voltado à formação de docentes do ensino superior.' },
  { id: 408, theme: 'educacao', type: 'pdf', min: 15, days: 8, url: 'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/Guia_CAUSP.pdf',
    title: 'Manual para professores (CAUSP, Universidade de São Paulo)',
    summary: 'Manual curto para professores, publicado no site do IFSC/USP.',
    content: 'Fonte e autoria: documento intitulado “Manual para professores CAUSP” (19 páginas), publicado no site do IFSC/USP, Universidade de São Paulo. Idioma: português. Público: professores. Complementa o guia “Tenho um aluno autista, e agora?”, também presente na Biblioteca.' },
  { id: 409, theme: 'bem-estar', type: 'pdf', min: 25, days: 9, url: 'https://vkc.vumc.org/assets/files/resources/sexedtoolkit_port.pdf',
    title: 'Puberdade, sexo e sexualidade: uma introdução para adolescentes e adultos autistas',
    summary: 'Guia do Vanderbilt Kennedy Center, em português, sobre puberdade e sexualidade para adolescentes e adultos autistas.',
    content: 'Fonte e autoria: Vanderbilt Kennedy Center (Vanderbilt University Medical Center, EUA). Idioma: português (versão traduzida), 16 páginas. Material de apoio dirigido a adolescentes e adultos autistas. Pode ser lido junto com um adulto de confiança.' },
  { id: 410, theme: 'vida-adulta', type: 'artigo', min: 30, days: 10, url: 'https://periodicos.fclar.unesp.br/iberoamericana/article/view/20323',
    title: 'Jovens autistas e a transição para a vida adulta: revisão sistemática da literatura',
    summary: 'Revisão científica de acesso aberto sobre a transição de jovens autistas para a vida adulta.',
    content: 'Fonte e autoria: Revista Ibero-Americana de Estudos em Educação (UNESP, campus de Araraquara). Idioma: português. Artigo científico que revisa a literatura nacional e internacional sobre a transição de jovens autistas para a vida adulta. Público: jovens, famílias, escolas e pesquisadores.' },
  { id: 411, theme: 'bem-estar', type: 'artigo', min: 8, days: 11, url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/autismo/atencao-especializada',
    title: 'TEA na Atenção Especializada (Ministério da Saúde)',
    summary: 'Página oficial do Ministério da Saúde sobre o cuidado de pessoas com TEA na atenção especializada do SUS.',
    content: 'Fonte e autoria: Ministério da Saúde (gov.br). Idioma: português. Página institucional sobre o cuidado de pessoas com TEA na atenção especializada do SUS. Útil para famílias e profissionais que buscam entender a rede de saúde.' },
  { id: 412, theme: 'entendendo', type: 'artigo', min: 8, days: 12, url: 'https://www.nhs.uk/conditions/autism/',
    title: 'NHS: autismo — informações gerais (em inglês)',
    summary: 'Página do serviço público de saúde do Reino Unido com informações gerais sobre autismo.',
    content: 'Fonte e autoria: NHS (serviço nacional de saúde do Reino Unido). Idioma: inglês. Página de informações gerais sobre autismo, mantida por um serviço público de saúde. Pode ser lida com a ajuda de um tradutor do navegador.' },
  { id: 413, theme: 'bem-estar', type: 'artigo', min: 10, days: 13, url: 'https://www.cdc.gov/autism/treatment/index.html',
    title: 'CDC: tratamento e intervenções no transtorno do espectro autista (em inglês)',
    summary: 'Página dos Centros de Controle e Prevenção de Doenças dos EUA sobre intervenções e apoios no TEA.',
    content: 'Fonte e autoria: Centros de Controle e Prevenção de Doenças dos EUA (CDC). Idioma: inglês. Página sobre tratamento e intervenções no transtorno do espectro autista. As práticas variam de pessoa para pessoa; converse sempre com profissionais de confiança.' },
  { id: 414, theme: 'bem-estar', type: 'artigo', min: 10, days: 14, url: 'https://www.autismcentral.nhs.uk/guidance/puberty',
    title: 'Autism Central: puberdade e autismo (em inglês)',
    summary: 'Orientações, em inglês, sobre puberdade para jovens autistas e para quem os apoia.',
    content: 'Fonte e autoria: Autism Central (autismcentral.nhs.uk), Reino Unido. Idioma: inglês. Orientações sobre puberdade para jovens autistas e para as pessoas que os apoiam.' },
];

const js = (v) => JSON.stringify(v, null, 1).replace(/\n/g, '\n ');
const out = ITEMS.map((i) => ({ id: i.id, theme: i.theme, type: i.type, title: i.title, summary: i.summary, content: i.content, min: i.min, url: i.url, days: i.days, isNew: true }));
const head = `// ============================================================
// catalog-ampliado-2.js — 2ª ampliação da Biblioteca: ${ITEMS.length} materiais (ids 402–${401 + ITEMS.length})
// Carrega DEPOIS de catalog.js e catalog-ampliado.js. Links abertos e conferidos em 22/11/2026
// (PDFs pela capa, leis pelo texto oficial). Resumos originais do Conect TEA. Gerado por scripts/gerar-biblioteca-2.js.
// ============================================================
`;
fs.writeFileSync(path.join(__dirname, '..', 'frontend', 'js', 'catalog-ampliado-2.js'), head + 'CATALOG_RESOURCES.push(...' + js(out) + ');\n');

const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
let sql = `-- ============================================================
-- Migração ADITIVA 2: amplia a Biblioteca com ${ITEMS.length} materiais verificados (22/11/2026).
-- Segura: só INSERT, sem apagar nem alterar nada. Idempotente (cada item só entra se o link ainda não existir).
-- NÃO foi executada no banco real. Faça backup e rode primeiro em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/003-biblioteca-ampliada-2.sql
-- Para DESFAZER: backend/database/migracoes/003-biblioteca-ampliada-2-desfazer.sql
-- ============================================================
SET NAMES utf8mb4;

`;
for (const i of ITEMS) {
  sql += `INSERT INTO resources (title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at)\nSELECT ${q(i.title)}, ${q(i.summary)}, ${q(i.content)}, ${q(i.type)}, ${THEME_ID[i.theme]}, ${q(i.url)}, ${i.min}, 1, 0, NOW() - INTERVAL ${i.days} DAY FROM DUAL\nWHERE NOT EXISTS (SELECT 1 FROM resources WHERE external_url = ${q(i.url)});\n\n`;
}
fs.writeFileSync(path.join(__dirname, '..', 'backend', 'database', 'migracoes', '003-biblioteca-ampliada-2.sql'), sql.trimEnd() + '\n');
fs.writeFileSync(path.join(__dirname, '..', 'backend', 'database', 'migracoes', '003-biblioteca-ampliada-2-desfazer.sql'),
  `-- Desfaz a 2ª migração da Biblioteca: remove SÓ os ${ITEMS.length} materiais inseridos por ela (identificados pelo link).\n-- Favoritos e histórico desses materiais são removidos junto (ON DELETE CASCADE).\nDELETE FROM resources WHERE external_url IN (\n${ITEMS.map((i) => '  ' + q(i.url)).join(',\n')}\n);\n`);
console.log('ok:', ITEMS.length, 'itens');
