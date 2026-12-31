import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (ast) => {
  const window = {};
  new Function('window', readFileSync(new URL('../scripts/docx-export.js', import.meta.url), 'utf8'))(window);
  return window.DBSDocx({
    AI_MARKDOWN_AST_PHASE4_ENABLED: ast,
    applyCitationNumberingForExport: (text) => text,
    escapeXml: (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;'),
    formatExportMoment: () => '1er janvier',
    getExportCredit: () => 'Généré par l’assistant',
    isMarkdownTableLine: (line) => line.startsWith('|'),
    normalizeDocumentExportSource: (text) => text,
    normalizeMarkdownTableBlock: (lines) => lines,
    normalizeMarkdownTableRows: (rows) => rows,
    parseInlineRuns: (text) => [{ text }],
    parseMarkdownTableCells: (line) => line.split('|').filter(Boolean),
    parseMarkdownToBlocks: (text) => text.split('\n').map((line) => ({ type: 'paragraph', text: line }))
  });
};

test('le Word se construit à part, sans dépendance oubliée', async () => {
  for (const ast of [true, false]) {
    const docx = load(ast);
    const xml = docx.buildDocxDocumentXml('## Titre\n- puce\n| a | b |\n| --- | --- |\n> cite', null, 'Titre');
    assert.match(xml, /<w:body>/);
    const blob = docx.buildDocxBlob('Bonjour', null, null, 'Titre');
    assert.ok(blob.size > 500);
  }
});
