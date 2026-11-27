import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt, buildTurns, normalizeTutorJson, parseJsonLoose, TUTOR_SCHEMA } from './prompt'
import { TutorError, type TutorRequest, type TutorResponse } from './types'

/** Models that accept server-side refusal fallbacks with `fallbacks: "default"`. */
const SERVER_FALLBACK_MODELS = new Set(['claude-sonnet-5-5', 'claude-opus-5-5', 'claude-opus-5', 'claude-fable-5-2', 'claude-fable-5-1'])

function client(apiKey: string) {
  // `dangerouslyAllowBrowser` sends the `anthropic-dangerous-direct-browser-access` header.
  // This is a BYOK app: the key never leaves the user's browser except to api.anthropic.com.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 60_000 })
}

function toTutorError(err: unknown): TutorError {
  if (err instanceof TutorError) return err
  if (err instanceof Anthropic.AuthenticationError) return new TutorError('Invalid Claude API key.', 'Check the key in Settings → AI Provider.')
  if (err instanceof Anthropic.PermissionDeniedError) return new TutorError('This API key can’t access that model.', 'Pick a different model in Settings.')
  if (err instanceof Anthropic.NotFoundError) return new TutorError('Model not found.', 'Choose a supported model in Settings.')
  if (err instanceof Anthropic.RateLimitError) return new TutorError('Rate limited by the Claude API.', 'Wait a few seconds and try again.')
  if (err instanceof Anthropic.BadRequestError) return new TutorError('Claude rejected the request.', err.message)
  if (err instanceof Anthropic.APIConnectionError) return new TutorError('Couldn’t reach the Claude API.', 'Check your internet connection or ad-blocker.')
  if (err instanceof Anthropic.APIError) return new TutorError(`Claude API error ${err.status ?? ''}`.trim(), err.message)
  if (err instanceof DOMException && err.name === 'AbortError') return new TutorError('Request cancelled.')
  return new TutorError('Unexpected error talking to Claude.', err instanceof Error ? err.message : String(err))
}

export async function claudeRespond(
  req: TutorRequest,
  opts: { apiKey: string; model: string },
  signal?: AbortSignal,
): Promise<TutorResponse> {
  const useFallback = SERVER_FALLBACK_MODELS.has(opts.model)
  try {
    const response = await client(opts.apiKey).beta.messages.create(
      {
        model: opts.model,
        max_tokens: 16000,
        system: buildSystemPrompt(req),
        messages: buildTurns(req),
        // Conversational turns: low effort keeps voice latency snappy.
        output_config: { effort: 'low', format: { type: 'json_schema', schema: TUTOR_SCHEMA } },
        // If a safety classifier declines, the API re-runs the turn on a fallback model.
        ...(useFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal },
    )

    if (response.stop_reason === 'refusal') {
      throw new TutorError('The tutor declined to answer that message.', 'Try rephrasing, or switch topics.')
    }
    if (response.stop_reason === 'max_tokens') {
      throw new TutorError('The reply was cut off.', 'Please try again.')
    }
    const text = response.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .trim()
    if (!text) throw new TutorError('Claude returned an empty reply.')
    const parsed = normalizeTutorJson(parseJsonLoose(text), req.userMessage)
    if (!parsed.reply) throw new TutorError('Claude returned an empty reply.')
    return { ...parsed, provider: 'anthropic' }
  } catch (err) {
    throw toTutorError(err)
  }
}

export async function claudeTest(apiKey: string, model: string): Promise<string> {
  try {
    const info = await client(apiKey).models.retrieve(model)
    return `Connected · ${info.display_name}`
  } catch (err) {
    throw toTutorError(err)
  }
}
