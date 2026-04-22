import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'

export interface SimulationDefinitionBO {
  id: string
  label: string
  timeRange: string
  persona: PersonaTypeENUM
  questions: string[]
}

export type SimulationRegistryBO = Record<PersonaTypeENUM, SimulationDefinitionBO[]>
