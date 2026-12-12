import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { GameType } from '@/lib/rpc/contract'
import type { GameEngineProps } from '@/games/types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyGameEngine = ComponentType<GameEngineProps<any, any>>

export const GAME_ENGINE_REGISTRY: Record<GameType, LazyExoticComponent<AnyGameEngine>> = {
  quiz: lazy(() => import('@/games/quiz/index')),
  matching: lazy(() => import('@/games/matching/index')),
  groupsort: lazy(() => import('@/games/groupsort/index')),
  whackamole: lazy(() => import('@/games/whackamole/index')),
}

export function getLazyGameEngine(gameType: GameType): LazyExoticComponent<AnyGameEngine> {
  return GAME_ENGINE_REGISTRY[gameType]
}
