// Testes das imagens da Biblioteca (migração 015 + frontend/assets/capas). Só leem arquivos: não precisam de servidor nem banco.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const FRONT = path.join(__dirname, '..', '..', 'frontend');
const CAPAS = path.join(FRONT, 'assets', 'capas');
const MIG = path.join(__dirname, '..', 'database', 'migracoes');
const manifesto = JSON.parse(fs.readFileSync(path.join(CAPAS, 'fontes.json'), 'utf8'));
const entradas = Object.entries(manifesto.materiais);
const comImagem = entradas.filter(([, m]) => m.arquivo);
const sql = fs.readFileSync(path.join(MIG, '015-capas-biblioteca.sql'), 'utf8');
const ORIGENS = ['pdf-pagina', 'podcast-arte', 'imagem-da-pagina', 'youtube-miniatura', 'ilustracao'];

describe('Biblioteca — imagens representativas (migração 015)', () => {
  it('o levantamento cobre os 393 materiais, cada um com uma origem conhecida', () => {
    assert.equal(entradas.length, 393);
    for (const [, m] of entradas) assert.ok(ORIGENS.includes(m.origem), `${m.id}: origem ${m.origem}`);
  });

  it('cada imagem existe, é WebP de verdade, tem nome <hash>-<formato>.webp e é leve', () => {
    for (const [, m] of comImagem) {
      assert.match(m.arquivo, /^assets\/capas\/[0-9a-f]{14}-[dqf]\.webp$/, `${m.id}: nome ${m.arquivo}`);
      const buf = fs.readFileSync(path.join(FRONT, m.arquivo));
      assert.equal(buf.subarray(0, 4).toString('latin1'), 'RIFF', `${m.id}: não é RIFF`);
      assert.equal(buf.subarray(8, 12).toString('latin1'), 'WEBP', `${m.id}: não é WebP`);
      assert.ok(buf.length < 150 * 1024, `${m.id}: ${Math.round(buf.length / 1024)} KB`);
      assert.match(m.fonte || '', /^https?:\/\//, `${m.id}: sem fonte registrada`);
    }
  });

  it('não sobra imagem sem material (arquivo órfão) e o formato no nome bate com as dimensões', () => {
    const usados = new Set(comImagem.map(([, m]) => path.basename(m.arquivo)));
    for (const f of fs.readdirSync(CAPAS)) if (f !== 'fontes.json') assert.ok(usados.has(f), `órfão: ${f}`);
    for (const [, m] of comImagem) {
      const r = m.altura / m.largura, letra = m.arquivo.slice(-6, -5);
      assert.equal(letra, r > 1.15 ? 'd' : r >= 0.85 ? 'q' : 'f', `${m.id}: formato ${letra} para ${m.largura}x${m.altura}`);
    }
  });

  it('quem ficou com a ilustração própria tem o motivo registrado', () => {
    for (const [, m] of entradas.filter(([, x]) => x.origem === 'ilustracao')) assert.ok(m.motivo && m.motivo.length > 10, `${m.id}: sem motivo`);
  });

  it('logotipos, imagens repetidas e fotos de banco de imagens nunca viram capa', () => {
    for (const [, m] of comImagem.filter(([, x]) => x.origem !== 'pdf-pagina')) {   // (no PDF, a fonte é o próprio documento)
      assert.doesNotMatch(m.fonte, /logo|default-social|shutterstock|istock|gettyimages|chorus-mk\.thirdlight/i, `${m.id}: ${m.fonte}`);
    }
    const porFonte = {};
    for (const [, m] of comImagem.filter(([, x]) => x.origem === 'imagem-da-pagina')) (porFonte[m.fonte] ||= []).push(m.id);
    for (const [fonte, ids] of Object.entries(porFonte)) assert.equal(ids.length, 1, `imagem repetida em ${ids}: ${fonte}`);
  });

  it('a migração só PREENCHE capas vazias, achando o material pelo link — sem apagar nem sobrescrever nada', () => {
    const comandos = sql.split('\n').filter((l) => l.trim() && !l.startsWith('--'));
    assert.equal(comandos[0], 'SET NAMES utf8mb4;');
    const updates = comandos.slice(1);
    assert.equal(updates.length, comImagem.length);
    for (const l of updates) assert.match(l, /^UPDATE resources SET cover_url = 'assets\/capas\/[0-9a-f]{14}-[dqf]\.webp' WHERE external_url = '.+' AND \(cover_url IS NULL OR cover_url = ''\);$/);
    assert.doesNotMatch(sql, /\b(DELETE|DROP|TRUNCATE|ALTER|INSERT)\b/i);
    for (const [url, m] of comImagem) assert.ok(sql.includes(`'${m.arquivo}' WHERE external_url = '${url.replace(/'/g, "''")}'`), `${m.id} fora da migração`);
    const desfazer = fs.readFileSync(path.join(MIG, '015-capas-biblioteca-desfazer.sql'), 'utf8');
    assert.match(desfazer, /UPDATE resources SET cover_url = NULL WHERE cover_url LIKE 'assets\/capas\/%';/);
    assert.doesNotMatch(desfazer, /\b(DELETE|DROP|TRUNCATE)\b/i);
  });

  it('o instalador (banco completo, local e nuvem) já nasce com as capas', () => {
    for (const f of ['banco-completo.sql', 'banco-completo-nuvem.sql']) {
      const s = fs.readFileSync(path.join(__dirname, '..', 'database', f), 'utf8');
      assert.ok(s.includes('migracoes/015-capas-biblioteca.sql'), f);
      assert.equal((s.match(/SET cover_url = 'assets\/capas\//g) || []).length, comImagem.length, f);
    }
  });

  it('o cartão compacto só aceita imagens seguras (capa do site, https ou miniatura do YouTube)', () => {
    const codigo = fs.readFileSync(path.join(FRONT, 'js', 'resource-card.js'), 'utf8').replace(/\r\n/g, '\n');
    const inicio = codigo.indexOf('function resourceThumb'); const fim = codigo.indexOf('\n}\n', inicio) + 2;
    const resourceThumb = new Function(`${codigo.slice(inicio, fim)}; return resourceThumb;`)();
    assert.equal(resourceThumb({ cover_url: comImagem[0][1].arquivo }), comImagem[0][1].arquivo);
    assert.equal(resourceThumb({ external_url: 'https://www.youtube.com/watch?v=abcdefghijk' }), 'https://i.ytimg.com/vi/abcdefghijk/mqdefault.jpg');
    for (const ruim of ['javascript:alert(1)', 'assets/capas/../../x-d.webp', 'http://exemplo.com/a.png', 'https://x.com/"onerror=alert(1)', 'data:image/png;base64,AAAA'])
      assert.equal(resourceThumb({ cover_url: ruim }), '', ruim);
  });
});
