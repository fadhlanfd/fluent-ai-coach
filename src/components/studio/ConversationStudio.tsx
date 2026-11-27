import { ArrowLeft, Eye, EyeOff, GraduationCap, History, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getScenario } from '../../data/scenarios'
import { useTutor } from '../../hooks/useTutor'
import { effectiveProvider } from '../../lib/ai'
import { speak, stopSpeaking } from '../../lib/speech'
import { cn, relativeTime } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { LevelBadge } from '../ui/LevelBadge'
import { UnitIcon } from '../ui/UnitIcon'
import { CoachPanel } from './CoachPanel'
import { Composer } from './Composer'
import { MessageBubble } from './MessageBubble'
import { ScenarioPicker } from './ScenarioPicker'
import { VoiceCall } from './VoiceCall'

export function ConversationStudio() {
  const conversations = useAppStore((s) => s.conversations)
  const activeId = useAppStore((s) => s.activeConversationId)
  const setActive = useAppStore((s) => s.setActiveConversation)
  const startConversation = useAppStore((s) => s.startConversation)
  const deleteConversation = useAppStore((s) => s.deleteConversation)
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const openSettings = useAppStore((s) => s.openSettings)
  const level = useAppStore((s) => s.level) ?? 'A1'
  const convo = conversations.find((c) => c.id === activeId) ?? null
  const { send, pending, cancel } = useTutor(convo?.id ?? null)
  const [inCall, setInCall] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [coachOpen, setCoachOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const provider = effectiveProvider(settings)

  const messageCount = convo?.messages.length ?? 0
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messageCount, pending, convo?.id])

  useEffect(() => () => stopSpeaking(), [])

  const start = (scenarioId: string, topic?: string) => {
    const id = startConversation(scenarioId, topic)
    setHistoryOpen(false)
    // Greet aloud in text mode, too.
    const opener = useAppStore.getState().conversations.find((c) => c.id === id)?.messages[0]
    if (opener && settings.autoSpeak) speak(opener.content, { id: opener.id, voiceURI: settings.voiceURI, rate: settings.speechRate })
  }

  const history = (
    <div className="space-y-1">
      <button className="btn-primary mb-3 w-full" onClick={() => (setActive(null), setHistoryOpen(false))}>
        <Plus className="h-4 w-4" /> New conversation
      </button>
      {conversations.length === 0 && <p className="px-2 text-sm text-slate-500">No conversations yet.</p>}
      {conversations.map((c) => {
        const sc = getScenario(c.scenarioId)
        return (
          <div
            key={c.id}
            className={cn(
              'group flex items-center gap-2 rounded-xl px-2 py-2 transition',
              c.id === activeId ? 'bg-slate-100 dark:bg-white/5' : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]',
            )}
          >
            <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left" onClick={() => (setActive(c.id), setHistoryOpen(false))}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm dark:bg-ink-800">
                <UnitIcon name={sc.icon} className="h-4 w-4 text-slate-500" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{c.title}</span>
                <span className="block text-xs text-slate-500">
                  {c.messages.filter((m) => m.role === 'user').length} turns · {relativeTime(c.updatedAt)}
                </span>
              </span>
            </button>
            <button className="btn-icon h-7 w-7 opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => deleteConversation(c.id)} aria-label={`Delete ${c.title}`}>
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )

  if (!convo) {
    return (
      <div className="flex h-full">
        {conversations.length > 0 && (
          <aside className="scrollbar-thin hidden w-64 shrink-0 overflow-y-auto border-r border-slate-200/80 p-3 xl:block dark:border-white/5">
            <p className="mb-2 px-2 text-xs font-bold tracking-wide text-slate-500 uppercase">History</p>
            {history}
          </aside>
        )}
        <div className="flex-1 overflow-y-auto">
          {provider === 'sandbox' && (
            <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
              <button
                onClick={() => openSettings(true)}
                className="flex w-full items-center gap-3 rounded-2xl border border-sky-300/50 bg-sky-50 p-3 text-left text-sm text-sky-900 transition hover:bg-sky-100 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200"
              >
                <Sparkles className="h-5 w-5 shrink-0 text-sky-500" />
                <span>
                  <b>Sandbox mode:</b> the built-in tutor engine works offline with no setup. Add your Claude API key in Settings for fully live AI conversations.
                </span>
              </button>
            </div>
          )}
          <ScenarioPicker onStart={start} />
        </div>
      </div>
    )
  }

  const scenario = getScenario(convo.scenarioId)
  const lastUserId = [...convo.messages].reverse().find((m) => m.role === 'user')?.id

  return (
    <div className="flex h-full min-h-0">
      {/* History (desktop) */}
      <aside className="scrollbar-thin hidden w-64 shrink-0 overflow-y-auto border-r border-slate-200/80 p-3 xl:block dark:border-white/5">
        <p className="mb-2 px-2 text-xs font-bold tracking-wide text-slate-500 uppercase">History</p>
        {history}
      </aside>

      {/* Chat */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200/80 px-3 py-2.5 sm:px-4 dark:border-white/5">
          <button className="btn-icon xl:hidden" onClick={() => setHistoryOpen(true)} aria-label="Conversation history">
            <History className="h-5 w-5" />
          </button>
          <button className="btn-icon hidden xl:inline-flex" onClick={() => setActive(null)} aria-label="Back to scenarios">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
            <UnitIcon name={scenario.icon} className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{convo.title}</p>
            <p className="truncate text-xs text-slate-500">
              with {scenario.role} · {settings.persona === 'coach' ? 'Patient Coach' : 'Strict Interviewer'}
            </p>
          </div>
          <LevelBadge level={level} className="hidden sm:inline-flex" />
          <button
            className={cn('btn-icon', settings.blurAiText && 'bg-violet-500/10 text-violet-600 dark:text-violet-400')}
            onClick={() => updateSettings({ blurAiText: !settings.blurAiText })}
            aria-pressed={settings.blurAiText}
            aria-label="Toggle listening mode (blur AI text)"
            title={settings.blurAiText ? 'Listening mode ON — AI text blurred' : 'Blur AI text (listening practice)'}
          >
            {settings.blurAiText ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
          <button className="btn-icon lg:hidden" onClick={() => setCoachOpen(true)} aria-label="Open coach panel">
            <GraduationCap className="h-5 w-5" />
          </button>
          <button className="btn-icon" onClick={() => setActive(null)} aria-label="New conversation">
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            <div className="mx-auto mb-2 max-w-md text-center text-xs text-slate-500">
              {provider === 'sandbox' ? 'Sandbox tutor' : provider === 'anthropic' ? `Live · ${settings.anthropicModel}` : `Live · ${settings.openaiModel}`} · Corrections appear under each of your messages
            </div>
            {convo.messages.map((m) => (
              <MessageBubble key={m.id} message={m} isLatestUser={m.id === lastUserId} />
            ))}
            {pending && (
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm ring-1 ring-slate-200/70 self-start dark:bg-ink-850 dark:ring-white/5" aria-label="Tutor is typing">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </div>
            )}
          </div>
        </div>

        <Composer
          pending={pending}
          onSend={(text, viaVoice) => send(text, { viaVoice, speakReply: true })}
          onCancel={cancel}
          onStartCall={() => {
            stopSpeaking()
            setInCall(true)
          }}
        />
      </div>

      {/* Coach panel (desktop) */}
      <aside className="scrollbar-thin hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200/80 p-4 lg:block dark:border-white/5">
        <CoachPanel conversation={convo} scenario={scenario} />
      </aside>

      {/* Mobile drawers */}
      {(historyOpen || coachOpen) && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-950/40 backdrop-blur-sm" onClick={() => (setHistoryOpen(false), setCoachOpen(false))} />
          <div
            className={cn(
              'scrollbar-thin absolute inset-y-0 w-[85%] max-w-sm animate-slide-up overflow-y-auto bg-white p-4 shadow-2xl dark:bg-ink-900',
              historyOpen ? 'left-0' : 'right-0',
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="font-bold">{historyOpen ? 'Conversations' : 'Your coach'}</p>
              <button className="btn-icon" onClick={() => (setHistoryOpen(false), setCoachOpen(false))} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {historyOpen ? history : <CoachPanel conversation={convo} scenario={scenario} />}
          </div>
        </div>
      )}

      {inCall && (
        <VoiceCall
          conversation={convo}
          scenario={scenario}
          send={(text, opts) => send(text, { viaVoice: opts.viaVoice, speakReply: false })}
          onClose={() => setInCall(false)}
        />
      )}
    </div>
  )
}
