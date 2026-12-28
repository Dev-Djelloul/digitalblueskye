/*
 * Adaptateur entre la boucle d'agent et un modèle OpenRouter (appels d'outils).
 */
import { samplingParams } from './modelRouter.js';

export const AGENT_MODEL = 'anthropic/claude-haiku-5.5';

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

export function createOpenRouterModel({ apiKey, model = AGENT_MODEL, maxTokens = 3000, timeoutMs = 30000, fetchImpl = fetch }) {
  return async function callModel({ messages, tools, allowTools = true, signal }) {
    const timeout = AbortSignal.timeout(timeoutMs);
    const response = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: JSON.stringify({
        model,
        messages: messages.map(toApiMessage),
        // Les outils restent déclarés même interdits : l'historique les mentionne.
        tools: tools.map((tool) => ({ type: 'function', function: tool })),
        tool_choice: allowTools ? 'auto' : 'none',
        max_tokens: maxTokens,
        ...samplingParams(model, 0.2)
      })
    });
    const data = await response.json().catch(() => null);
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
      usage: {
        inputTokens: Number(data.usage?.prompt_tokens) || 0,
        outputTokens: Number(data.usage?.completion_tokens) || 0,
        costUsd: Number(data.usage?.cost) || 0
      }
    };
  };
}
