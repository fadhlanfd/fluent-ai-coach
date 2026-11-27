import { AlertTriangle, CheckCircle2, Eye, EyeOff, KeyRound, Laptop, Loader2, Moon, PlugZap, RotateCcw, ShieldCheck, Sun, Volume2, XCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useVoices } from '../../hooks/useVoices'
import { testConnection, TutorError } from '../../lib/ai'
import { CLAUDE_MODELS } from '../../lib/ai/models'
import { speak, sttSupported, ttsSupported } from '../../lib/speech'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import { CEFR_LEVELS, TIER_META, tierOf, type AIProviderId, type CEFR, type IndonesianMode, type Persona, type ThemeMode } from '../../types'
import { Sheet } from '../ui/Sheet'

function Section({ title, icon: Icon, children }: { title: string; icon: typeof Sun; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <Icon className="h-4 w-4 text-slate-400" /> {title}
      </h3>
      {children}
    </section>
  )
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="grid rounded-xl bg-slate-100 p-1 dark:bg-white/5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition',
            value === o.value ? 'bg-white text-slate-900 shadow-sm dark:bg-ink-700 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
      </span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-brand-500' : 'bg-slate-300 dark:bg-white/15')}
      >
        <span className={cn('absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition', checked && 'translate-x-5')} />
      </button>
    </label>
  )
}

export function SettingsDrawer() {
  const open = useAppStore((s) => s.settingsOpen)
  const openSettings = useAppStore((s) => s.openSettings)
  const settings = useAppStore((s) => s.settings)
  const update = useAppStore((s) => s.updateSettings)
  const level = useAppStore((s) => s.level) ?? 'A1'
  const setLevel = useAppStore((s) => s.setLevel)
  const retakePlacement = useAppStore((s) => s.retakePlacement)
  const resetAll = useAppStore((s) => s.resetAll)
  const voices = useVoices()
  const [showKey, setShowKey] = useState(false)
  const [test, setTest] = useState<{ state: 'idle' | 'loading' | 'ok' | 'error'; message?: string }>({ state: 'idle' })
  const [confirmReset, setConfirmReset] = useState(false)
  const isCustomModel = !CLAUDE_MODELS.some((m) => m.id === settings.anthropicModel)

  const runTest = async () => {
    setTest({ state: 'loading' })
    try {
      const msg = await testConnection(settings)
      setTest({ state: 'ok', message: msg })
      toast.success('Connection successful', msg)
    } catch (err) {
      const e = err instanceof TutorError ? err : new TutorError(String(err))
      setTest({ state: 'error', message: `${e.message}${e.hint ? ' — ' + e.hint : ''}` })
    }
  }

  const setProvider = (provider: AIProviderId) => {
    update({ provider })
    setTest({ state: 'idle' })
  }

  return (
    <Sheet open={open} onClose={() => openSettings(false)} title="Settings" subtitle="AI provider, tutor persona, voice & data" wide>
      <div className="space-y-8">
        {/* ---------- AI provider ---------- */}
        <Section title="AI Provider" icon={PlugZap}>
          <Segmented<AIProviderId>
            value={settings.provider}
            onChange={setProvider}
            options={[
              { value: 'sandbox', label: 'Sandbox' },
              { value: 'anthropic', label: 'Claude (BYOK)' },
              { value: 'openai', label: 'OpenAI-compatible' },
            ]}
          />

          {settings.provider === 'sandbox' && (
            <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600 dark:bg-white/5 dark:text-slate-300">
              The built-in tutor engine runs fully offline: context-aware roleplay replies, grammar fixes tuned for Indonesian speakers, native upgrades and Bahasa Indonesia tips. Perfect for demos — no key needed.
            </p>
          )}

          {settings.provider === 'anthropic' && (
            <div className="space-y-3">
              <div>
                <label className="label" htmlFor="ak">Claude API key</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="ak"
                    className="input pr-10 pl-9 font-mono"
                    type={showKey ? 'text' : 'password'}
                    value={settings.anthropicKey}
                    onChange={(e) => (update({ anthropicKey: e.target.value }), setTest({ state: 'idle' }))}
                    placeholder="sk-ant-…"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button className="btn-icon absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2" onClick={() => setShowKey((s) => !s)} aria-label={showKey ? 'Hide key' : 'Show key'}>
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="am">Model</label>
                <select
                  id="am"
                  className="input"
                  value={isCustomModel ? '__custom' : settings.anthropicModel}
                  onChange={(e) => update({ anthropicModel: e.target.value === '__custom' ? '' : e.target.value })}
                >
                  {CLAUDE_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} — {m.note}
                    </option>
                  ))}
                  <option value="__custom">Custom model ID…</option>
                </select>
                {isCustomModel && (
                  <input className="input mt-2 font-mono" value={settings.anthropicModel} onChange={(e) => update({ anthropicModel: e.target.value.trim() })} placeholder="claude-…" />
                )}
              </div>
              <p className="flex gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-brand-500" />
                Your key is stored only in this browser’s localStorage and sent directly to api.anthropic.com (browser-direct access). Don’t use this on a shared computer.
              </p>
            </div>
          )}

          {settings.provider === 'openai' && (
            <div className="space-y-3">
              <div>
                <label className="label" htmlFor="ob">Base URL</label>
                <input id="ob" className="input font-mono" value={settings.openaiBaseUrl} onChange={(e) => update({ openaiBaseUrl: e.target.value })} placeholder="https://api.openai.com/v1" />
              </div>
              <div>
                <label className="label" htmlFor="ok">API key</label>
                <input
                  id="ok"
                  className="input font-mono"
                  type={showKey ? 'text' : 'password'}
                  value={settings.openaiKey}
                  onChange={(e) => update({ openaiKey: e.target.value })}
                  placeholder="sk-…  (leave empty for local servers)"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="label" htmlFor="om">Model</label>
                <input id="om" className="input font-mono" value={settings.openaiModel} onChange={(e) => update({ openaiModel: e.target.value })} placeholder="gpt-4o-mini" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Works with any endpoint implementing /chat/completions with JSON mode and browser CORS.</p>
            </div>
          )}

          {settings.provider !== 'sandbox' && (
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn-secondary" onClick={runTest} disabled={test.state === 'loading'}>
                {test.state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />}
                Test connection
              </button>
              {test.state === 'ok' && (
                <span className="flex items-center gap-1.5 text-sm text-brand-600 dark:text-brand-400">
                  <CheckCircle2 className="h-4 w-4" /> {test.message}
                </span>
              )}
              {test.state === 'error' && (
                <span className="flex items-start gap-1.5 text-sm text-rose-600 dark:text-rose-400">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" /> {test.message}
                </span>
              )}
            </div>
          )}
        </Section>

        {/* ---------- Tutor ---------- */}
        <Section title="AI Tutor Persona" icon={ShieldCheck}>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: 'coach', title: 'Patient Coach', desc: 'Warm, encouraging, gentle corrections.', emoji: '🌱' },
                { id: 'strict', title: 'Strict Interviewer', desc: 'Concise, demanding, pushes for precision.', emoji: '🎯' },
              ] as { id: Persona; title: string; desc: string; emoji: string }[]
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => update({ persona: p.id })}
                className={cn(
                  'rounded-2xl border-2 p-3 text-left transition',
                  settings.persona === p.id ? 'border-brand-500 bg-brand-500/5' : 'border-slate-200 hover:border-slate-300 dark:border-white/10',
                )}
              >
                <p className="text-sm font-semibold">
                  {p.emoji} {p.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{p.desc}</p>
              </button>
            ))}
          </div>
          <div>
            <p className="label">🇮🇩 Indonesian explanations</p>
            <Segmented<IndonesianMode>
              value={settings.indonesianMode}
              onChange={(indonesianMode) => update({ indonesianMode })}
              options={[
                { value: 'auto', label: 'When I make errors' },
                { value: 'always', label: 'Always' },
                { value: 'never', label: 'Never' },
              ]}
            />
          </div>
        </Section>

        {/* ---------- Voice ---------- */}
        <Section title="Voice & Listening" icon={Volume2}>
          {!ttsSupported && <p className="text-sm text-amber-600">Text-to-speech isn’t available in this browser.</p>}
          {!sttSupported && <p className="text-sm text-amber-600">Speech recognition isn’t available in this browser — text input will be used. Chrome, Edge and Safari support it.</p>}
          {ttsSupported && (
            <>
              <div>
                <label className="label" htmlFor="voice">Tutor voice</label>
                <div className="flex gap-2">
                  <select id="voice" className="input" value={settings.voiceURI} onChange={(e) => update({ voiceURI: e.target.value })}>
                    <option value="">Auto (best available)</option>
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} · {v.lang}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn-secondary shrink-0"
                    onClick={() => speak("Hi! I'm your FluentAI tutor. Let's practice speaking together.", { voiceURI: settings.voiceURI, rate: settings.speechRate })}
                  >
                    <Volume2 className="h-4 w-4" /> Test
                  </button>
                </div>
              </div>
              <div>
                <label className="label flex justify-between" htmlFor="rate">
                  <span>Speech rate</span>
                  <span className="text-slate-900 tabular-nums dark:text-white">{settings.speechRate.toFixed(2)}x</span>
                </label>
                <input
                  id="rate"
                  type="range"
                  min={0.6}
                  max={1.4}
                  step={0.05}
                  value={settings.speechRate}
                  onChange={(e) => update({ speechRate: Number(e.target.value) })}
                  className="w-full accent-brand-500"
                />
              </div>
            </>
          )}
          <Toggle checked={settings.autoSpeak} onChange={(autoSpeak) => update({ autoSpeak })} label="Auto-play AI replies" hint="Speak every tutor message aloud in text chat." />
          <Toggle
            checked={settings.blurAiText}
            onChange={(blurAiText) => update({ blurAiText })}
            label="Listening mode (blur AI text)"
            hint="Hide subtitles to train pure listening comprehension."
          />
        </Section>

        {/* ---------- Appearance ---------- */}
        <Section title="Appearance" icon={Sun}>
          <Segmented<ThemeMode>
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              { value: 'system', label: <><Laptop className="h-3.5 w-3.5" /> System</> },
              { value: 'light', label: <><Sun className="h-3.5 w-3.5" /> Light</> },
              { value: 'dark', label: <><Moon className="h-3.5 w-3.5" /> Dark</> },
            ]}
          />
        </Section>

        {/* ---------- Learning ---------- */}
        <Section title="Learning level" icon={RotateCcw}>
          <div className="flex gap-2">
            <select className="input" value={level} onChange={(e) => (setLevel(e.target.value as CEFR), toast.success(`Level set to ${e.target.value}`))}>
              {CEFR_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l} — {TIER_META[tierOf(l)].label}
                </option>
              ))}
            </select>
            <button className="btn-secondary shrink-0" onClick={retakePlacement}>
              Retake quiz
            </button>
          </div>
        </Section>

        {/* ---------- Danger ---------- */}
        <Section title="Demo data" icon={AlertTriangle}>
          <div className="rounded-2xl border border-rose-200 p-4 dark:border-rose-500/20">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Reset XP, streak, lessons, vocabulary and conversations. Your API settings and preferences are kept.
            </p>
            {confirmReset ? (
              <div className="mt-3 flex gap-2">
                <button className="btn-secondary" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
                <button
                  className="btn flex-1 bg-rose-500 text-white hover:bg-rose-400"
                  onClick={() => {
                    resetAll()
                    setConfirmReset(false)
                    toast.info('Demo data reset', 'Take the placement quiz to start fresh.')
                  }}
                >
                  Yes, reset everything
                </button>
              </div>
            ) : (
              <button className="btn mt-3 border border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-4 w-4" /> Reset demo data
              </button>
            )}
          </div>
        </Section>
      </div>
    </Sheet>
  )
}
