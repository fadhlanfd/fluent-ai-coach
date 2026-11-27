import { ChevronDown, Clock, Flame, Moon, Settings2, Sparkles, Sun, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { effectiveProvider } from '../../lib/ai'
import { cn, formatMinutes } from '../../lib/utils'
import { useAppStore, useLiveStreak } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import { CEFR_LEVELS, TIER_META, tierOf, type CEFR } from '../../types'
import { LevelBadge } from '../ui/LevelBadge'

function Stat({ icon: Icon, value, label, tone }: { icon: typeof Flame; value: string | number; label: string; tone: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 sm:px-2.5" title={label}>
      <Icon className={cn('h-[18px] w-[18px]', tone)} />
      <span className="text-sm font-bold tabular-nums">{value}</span>
      <span className="hidden text-xs text-slate-500 md:inline dark:text-slate-400">{label}</span>
    </div>
  )
}

export function Header() {
  const xp = useAppStore((s) => s.xp)
  const speaking = useAppStore((s) => s.speakingSeconds)
  const level = useAppStore((s) => s.level) ?? 'A1'
  const settings = useAppStore((s) => s.settings)
  const setLevel = useAppStore((s) => s.setLevel)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const openSettings = useAppStore((s) => s.openSettings)
  const streak = useLiveStreak()
  const provider = effectiveProvider(settings)
  const [levelOpen, setLevelOpen] = useState(false)
  const popRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!levelOpen) return
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setLevelOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [levelOpen])

  const isDark =
    settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const chooseLevel = (l: CEFR) => {
    setLevel(l)
    setLevelOpen(false)
    toast.success(`Level set to ${l}`, `${TIER_META[tierOf(l)].label} path unlocked.`)
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/80 px-3 backdrop-blur-xl sm:h-16 sm:px-5 dark:border-white/5 dark:bg-ink-950/80">
      <div className="flex items-center gap-2 lg:hidden">
        <Logo />
      </div>

      <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
        <Stat icon={Flame} value={streak} label="day streak" tone={streak > 0 ? 'text-orange-500' : 'text-slate-400'} />
        <Stat icon={Zap} value={xp} label="XP" tone="text-amber-500" />
        <div className="hidden sm:block">
          <Stat icon={Clock} value={formatMinutes(speaking)} label="min spoken" tone="text-sky-500" />
        </div>

        <div className="relative" ref={popRef}>
          <button
            onClick={() => setLevelOpen((o) => !o)}
            className="ml-1 flex items-center gap-1 rounded-xl px-2 py-1.5 transition hover:bg-slate-100 dark:hover:bg-white/5"
            aria-haspopup="listbox"
            aria-expanded={levelOpen}
            aria-label={`Current level ${level}. Change level`}
          >
            <LevelBadge level={level} />
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
          {levelOpen && (
            <div className="card absolute right-0 mt-2 w-64 animate-pop p-2 shadow-xl" role="listbox">
              <p className="px-2 pt-1 pb-2 text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Switch CEFR level</p>
              {CEFR_LEVELS.map((l) => (
                <button
                  key={l}
                  role="option"
                  aria-selected={l === level}
                  onClick={() => chooseLevel(l)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-white/5',
                    l === level && 'bg-brand-500/10',
                  )}
                >
                  <LevelBadge level={l} className="w-9 justify-center" />
                  <span className="font-medium">{TIER_META[tierOf(l)].label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => openSettings(true)}
          className={cn(
            'hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition sm:flex',
            provider === 'sandbox'
              ? 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10'
              : 'bg-brand-500/10 text-brand-600 ring-brand-500/25 dark:text-brand-400',
          )}
          title="AI provider"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {provider === 'sandbox' ? 'Sandbox' : provider === 'anthropic' ? 'Claude Live' : 'Custom LLM'}
        </button>

        <button
          className="btn-icon"
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          aria-label="Toggle dark mode"
        >
          {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
        <button className="btn-icon" onClick={() => openSettings(true)} aria-label="Open settings">
          <Settings2 className="h-[18px] w-[18px]" />
        </button>
      </div>
    </header>
  )
}

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500 shadow-[0_2px_0_0_var(--color-brand-700)]">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="#fff" aria-hidden>
          <rect x="5" y="12" width="3.5" height="8" rx="1.75" />
          <rect x="11" y="7" width="3.5" height="18" rx="1.75" />
          <rect x="17" y="10" width="3.5" height="12" rx="1.75" />
          <rect x="23" y="13.5" width="3.5" height="5" rx="1.75" />
        </svg>
      </div>
      {!compact && (
        <span className="text-[17px] font-extrabold tracking-tight">
          Fluent<span className="text-brand-500">AI</span>
        </span>
      )}
    </div>
  )
}
