import { buildSystemPrompt, buildTurns, normalizeTutorJson, parseJsonLoose } from './prompt'
import { TutorError, type TutorRequest, type TutorResponse } from './types'

/**
 * OpenAI-compatible chat completions (OpenAI, Groq, Together, OpenRouter, local LM Studio/Ollama…).
 * JSON mode is requested and the schema is described in the system prompt.
 */
const JSON_INSTRUCTIONS = `
Respond with ONLY a JSON object of this exact shape (no prose, no code fences):
{"reply": string, "feedback": {"hasIssues": boolean, "corrected": string, "nativeVersion": string,
 "issues": [{"original": string, "fix": string, "explanation": string}], "indonesianTip": string,
 "newVocab": [{"word": string, "phonetic": string, "meaningId": string, "example": string}]}}`

function base(url: string) {
  return url.replace(/\/+$/, '')
}

async function request(url: string, apiKey: string, init: RequestInit): Promise<Response> {
  let res: Response
  try {
    res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}), ...init.headers },
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new TutorError('Request cancelled.')
    throw new TutorError('Couldn’t reach the endpoint.', 'Check the base URL and that the server allows browser (CORS) requests.')
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    if (res.status === 401) throw new TutorError('Invalid API key for this endpoint.')
    if (res.status === 404) throw new TutorError('Endpoint or model not found.', 'Check the base URL and model name.')
    if (res.status === 429) throw new TutorError('Rate limited.', 'Wait a moment and try again.')
    throw new TutorError(`Endpoint error ${res.status}`, body.slice(0, 200))
  }
  return res
}

export async function openaiRespond(
  req: TutorRequest,
  opts: { apiKey: string; baseUrl: string; model: string },
  signal?: AbortSignal,
): Promise<TutorResponse> {
  const res = await request(`${base(opts.baseUrl)}/chat/completions`, opts.apiKey, {
    method: 'POST',
    signal,
    body: JSON.stringify({
      model: opts.model,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: buildSystemPrompt(req) + '\n' + JSON_INSTRUCTIONS }, ...buildTurns(req)],
    }),
  })
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const content = data.choices?.[0]?.message?.content ?? ''
  let raw: unknown
  try {
    raw = parseJsonLoose(content)
  } catch {
    throw new TutorError('The model didn’t return valid JSON.', 'Try a model that supports JSON mode.')
  }
  const parsed = normalizeTutorJson(raw, req.userMessage)
  if (!parsed.reply) throw new TutorError('The model returned an empty reply.')
  return { ...parsed, provider: 'openai' }
}

export async function openaiTest(apiKey: string, baseUrl: string, model: string): Promise<string> {
  const res = await request(`${base(baseUrl)}/models`, apiKey, { method: 'GET' })
  const data = (await res.json()) as { data?: { id: string }[] }
  const ids = data.data?.map((m) => m.id) ?? []
  if (ids.length && !ids.includes(model)) return `Connected · model "${model}" not listed (${ids.length} available)`
  return `Connected · ${model}`
}
