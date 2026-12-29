/*
 * Adaptateur entre la boucle d'agent et un modèle OpenRouter (appels d'outils).
 */
import { samplingParams } from './modelRouter.js';

// Petit modèle pour le tri des demandes, modèle fort pour les missions.
export const AGENT_MODEL = 'anthropic/claude-haiku-5.5';
export const MISSION_MODEL = 'anthropic/claude-sonnet-5.6';

function toApiMessage(message) {
  if (message.role === 'tool') {
    return { role: 'tool', tool_call_id: message.toolCallId, content: message.content };
  }
  if (message.toolCalls) {
    return {
      role: 'assistant',
      content: message.content || null,
      tool_calls: message.toolCalls.map((call) => ({
        id: call.id,
        type: 'function',
        function: {
          name: call.name,
          arguments: typeof call.arguments === 'string' ? call.arguments : JSON.stringify(call.arguments || {})
        }
      }))
    };
  }
  return { role: message.role, content: message.content };
}

// Réponse en flux : le texte est transmis au fur et à mesure, les appels d'outils sont recollés.
async function readStream(response, onDelta) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const calls = [];
  let buffer = '';
  let content = '';
  let finish = '';
  let usage = null;
  let served = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
      let data;
      try { data = JSON.parse(line.slice(5)); } catch (_) { continue; }
      if (data.error) throw new Error(`openrouter_flux: ${data.error.message || 'erreur'}`);
      if (data.usage) usage = data.usage;
      if (data.model) served = data.model;
      const choice = data.choices?.[0];
      if (choice?.finish_reason) finish = choice.finish_reason;
      for (const part of choice?.delta?.tool_calls || []) {
        const call = calls[part.index || 0] ||= { id: '', function: { name: '', arguments: '' } };
        if (part.id) call.id = part.id;
        call.function.name += part.function?.name || '';
        call.function.arguments += part.function?.arguments || '';
      }
      if (choice?.delta?.content) {
        content += choice.delta.content;
        onDelta(choice.delta.content);
      }
    }
  }
  if (!finish && !content && !calls.length) throw new Error('openrouter_flux: réponse vide');
  return { model: served, choices: [{ finish_reason: finish, message: { content, tool_calls: calls.filter(Boolean) } }], usage };
}

export function createOpenRouterModel({ apiKey, model = AGENT_MODEL, maxTokens = 3000, timeoutMs = 30000, fetchImpl = fetch }) {
  return async function callModel({ messages, tools = [], allowTools = true, signal, onDelta }) {
    const timeout = AbortSignal.timeout(timeoutMs);
    const response = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: JSON.stringify({
        model,
        messages: messages.map(toApiMessage),
        // Les outils restent déclarés même interdits : l'historique les mentionne.
        ...(tools.length ? { tools: tools.map((tool) => ({ type: 'function', function: tool })), tool_choice: allowTools ? 'auto' : 'none' } : {}),
        ...(onDelta ? { stream: true } : {}),
        max_tokens: maxTokens,
        ...samplingParams(model, 0.2)
      })
    });
    const streamed = onDelta && response.ok && (response.headers?.get('Content-Type') || '').includes('text/event-stream');
    const data = streamed ? await readStream(response, onDelta) : await response.json().catch(() => null);
    const choice = data?.choices?.[0];
    if (!response.ok || !choice) {
      throw new Error(`openrouter_${response.status}: ${data?.error?.message || 'réponse inattendue'}`);
    }
    return {
      content: choice.message?.content || '',
      toolCalls: (choice.message?.tool_calls || []).map((call) => ({
        id: call.id,
        name: call.function?.name,
        arguments: call.function?.arguments
      })),
      truncated: choice.finish_reason === 'length',
      model: data.model || model,
      usage: {
        inputTokens: Number(data.usage?.prompt_tokens) || 0,
        outputTokens: Number(data.usage?.completion_tokens) || 0,
        costUsd: Number(data.usage?.cost) || 0
      }
    };
  };
}
