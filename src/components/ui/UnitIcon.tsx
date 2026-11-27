import { BookOpen, Briefcase, Coffee, Cpu, Handshake, MessageCircle, Mic, Plane, Scale, type LucideProps } from 'lucide-react'
import type { UnitIcon as UnitIconName } from '../../types'

const MAP = {
  coffee: Coffee,
  plane: Plane,
  mic: Mic,
  briefcase: Briefcase,
  book: BookOpen,
  message: MessageCircle,
  handshake: Handshake,
  cpu: Cpu,
  scale: Scale,
} satisfies Record<UnitIconName, unknown>

export function UnitIcon({ name, ...props }: { name: UnitIconName } & LucideProps) {
  const Icon = MAP[name]
  return <Icon {...props} />
}
