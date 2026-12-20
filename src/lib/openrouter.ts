// OpenRouter chat completions, called from the device.
import { config } from './config'
import { mockModel } from './mock'

export type Message = { role: 'system' | 'user'; content: string }

export class ModelError extends Error {}

export async function chat(
  messages: Message[],
  { json = false, mock = false, purpose }: { json?: boolean; mock?: boolean; purpose: string }
): Promise<{ text: string; costUsd: number }> {
  if (mock) return mockModel(purpose, messages.map((m) => m.content).join('\n'))
  if (!config.openRouterKey) throw new ModelError('Missing OpenRouter key.')
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.openRouterKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Recipe Grabber'
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: 0.2,
      usage: { include: true },
      ...(json ? { response_format: { type: 'json_object' } } : {})
    })
  })
  const body = await response.json().catch(() => null)
  if (response.status === 401) {
    throw new ModelError('OpenRouter rejected the API key (401). Put a valid key in EXPO_PUBLIC_OPENROUTER_API_KEY and rebuild.')
  }
  if (response.status === 402) {
    throw new ModelError('OpenRouter account is out of credits (402).')
  }
  if (!response.ok) {
    throw new ModelError(body?.error?.message || `OpenRouter HTTP ${response.status}`)
  }
  const text: string = body?.choices?.[0]?.message?.content ?? ''
  if (!text.trim()) throw new ModelError('The model returned nothing.')
  return { text, costUsd: Number(body?.usage?.cost || 0) }
}
