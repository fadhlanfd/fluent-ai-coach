import { Gauge, GraduationCap, Target } from 'lucide-react'
import type { Conversation, Scenario } from '../../types'
import { FeedbackCard } from './FeedbackCard'

export function CoachPanel({ conversation, scenario }: { conversation: Conversation; scenario: Scenario }) {
  const userMsgs = conversation.messages.filter((m) => m.role === 'user')
  const reviewed = userMsgs.filter((m) => m.feedback)
  const clean = reviewed.filter((m) => !m.feedback!.hasIssues).length
  const accuracy = reviewed.length ? Math.round((clean / reviewed.length) * 100) : null
  const latest = [...reviewed].reverse()[0]
  const words = userMsgs.reduce((n, m) => n + m.content.split(/\s+/).length, 0)

  return (
    <div className="space-y-5">
      <section>
        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
          <Gauge className="h-3.5 w-3.5" /> Session
        </h3>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
            <p className="text-lg font-extrabold tabular-nums">{userMsgs.length}</p>
            <p className="text-[11px] text-slate-500">turns</p>
          </div>
          <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
            <p className="text-lg font-extrabold tabular-nums">{words}</p>
            <p className="text-[11px] text-slate-500">words</p>
          </div>
          <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
            <p className="text-lg font-extrabold tabular-nums">{accuracy === null ? '–' : `${accuracy}%`}</p>
            <p className="text-[11px] text-slate-500">clean</p>
          </div>
        </div>
      </section>

      <section>
        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
          <GraduationCap className="h-3.5 w-3.5" /> Latest coaching
        </h3>
        <div className="mt-2">
          {latest?.feedback ? (
            <>
              <p className="mb-2 line-clamp-2 text-sm text-slate-500 italic dark:text-slate-400">“{latest.content}”</p>
              <FeedbackCard key={latest.id} feedback={latest.feedback} id={`panel-${latest.id}`} original={latest.content} defaultOpen compact />
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-500 dark:border-white/10">
              Send a message — your grammar fixes, native upgrades and Indonesian tips will appear here.
            </p>
          )}
        </div>
      </section>

      <section>
        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
          <Target className="h-3.5 w-3.5" /> Scenario goals
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {scenario.goals.map((g) => (
            <li key={g} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
              {g}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
