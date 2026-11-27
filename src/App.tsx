import { Header } from './components/layout/Header'
import { BottomNav, Sidebar } from './components/layout/Nav'
import { LearningPath } from './components/lesson/LearningPath'
import { PlacementQuiz } from './components/onboarding/PlacementQuiz'
import { SettingsDrawer } from './components/settings/SettingsDrawer'
import { ConversationStudio } from './components/studio/ConversationStudio'
import { Toaster } from './components/ui/Toaster'
import { VocabVault } from './components/vault/VocabVault'
import { useApplyTheme } from './hooks/useTheme'
import { useAppStore } from './store/useAppStore'

export default function App() {
  useApplyTheme()
  const placementDone = useAppStore((s) => s.placementDone)
  const view = useAppStore((s) => s.view)

  if (!placementDone) {
    return (
      <>
        <PlacementQuiz />
        <Toaster />
      </>
    )
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className={view === 'studio' ? 'min-h-0 flex-1' : 'scrollbar-thin min-h-0 flex-1 overflow-y-auto'}>
          {view === 'path' && <LearningPath />}
          {view === 'studio' && <ConversationStudio />}
          {view === 'vault' && <VocabVault />}
        </main>
        <BottomNav />
      </div>
      <SettingsDrawer />
      <Toaster />
    </div>
  )
}
