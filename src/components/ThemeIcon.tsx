import {
  ForkKnife,
  ChatCircle,
  Clock,
  House,
  MapTrifold,
  SoccerBall,
  Sun,
  Users,
} from '@phosphor-icons/react'
import type { themes } from '../domain/demo-content'

const icons = {
  chat: ChatCircle,
  apple: ForkKnife,
  users: Users,
  house: House,
  map: MapTrifold,
  clock: Clock,
  sun: Sun,
  ball: SoccerBall,
}

export function ThemeIcon({ name }: { name: (typeof themes)[number]['icon'] }) {
  const Icon = icons[name]
  return <Icon size={28} weight="duotone" aria-hidden="true" />
}
