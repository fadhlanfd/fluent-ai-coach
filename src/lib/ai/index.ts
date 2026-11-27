import type { Settings } from '../../types'
import { sandboxRespond } from './sandbox'
import { TutorError, type TutorRequest, type TutorResponse } from './types'

export { TutorError }
export type { TutorRequest, TutorResponse }

/** Which provider will actually answer, given the current settings. */
export function effectiveProvider(settings: Settings): Settings['provider'] {
  if (settings.provider === 'anthropic' && settings.anthropicKey.trim()) return 'anthropic'
  if (settings.provider === 'openai' && settings.openaiBaseUrl.trim() && settings.openaiModel.trim()) return 'openai'
  return 'sandbox'
}

export async function getTutorResponse(req: TutorRequest, settings: Settings, signal?: AbortSignal): Promise<TutorResponse> {
  switch (effectiveProvider(settings)) {
    case 'anthropic':
      return (await import('./claude')).claudeRespond(req, { apiKey: settings.anthropicKey.trim(), model: settings.anthropicModel }, signal)
    case 'openai':
      return (await import('./openai')).openaiRespond(
        req,
        { apiKey: settings.openaiKey.trim(), baseUrl: settings.openaiBaseUrl.trim(), model: settings.openaiModel.trim() },
        signal,
      )
    default:
      return sandboxRespond(req, signal)
  }
}

export async function testConnection(settings: Settings): Promise<string> {
  if (settings.provider === 'anthropic') {
    if (!settings.anthropicKey.trim()) throw new TutorError('Enter your Claude API key first.')
    return (await import('./claude')).claudeTest(settings.anthropicKey.trim(), settings.anthropicModel)
  }
  if (settings.provider === 'openai') {
    if (!settings.openaiBaseUrl.trim()) throw new TutorError('Enter a base URL first.')
    return (await import('./openai')).openaiTest(settings.openaiKey.trim(), settings.openaiBaseUrl.trim(), settings.openaiModel.trim())
  }
  return 'Sandbox mode is always available — no key needed.'
}
