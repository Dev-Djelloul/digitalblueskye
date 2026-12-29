import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('l’onglet Paramètres annonce l’état réel des outils, sans Obsidian ni interrupteur', () => {
  const page = readFileSync(new URL('../admin/index.html', import.meta.url), 'utf8');
  const source = page.slice(page.indexOf('const TOOL_STATES'), page.indexOf('const PROPOSED_TOOLS'));
  const tools = new Function('plannerCount', 'measuredPositive', `${source}; return settingsTools;`)(() => 0, (value) => Number(value) > 0);
  const local = Object.fromEntries(tools({ rag_usage: { searches_performed: 2 } }).map((tool) => [tool.title, tool.state]));
  assert.equal(local['Recherche dans les documents (RAG)'], 'ok');
  assert.equal(local['Orchestrateur de connaissances'], 'unknown');
  const online = Object.fromEntries(tools({ configuration: { tavily_api_key_configured: false } }).map((tool) => [tool.title, tool.state]));
  assert.equal(online['Recherche web (Tavily)'], 'off');
  assert.doesNotMatch(page, /tool-toggle|Source documentaire native Obsidian/);
});
