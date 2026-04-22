import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import type { SimulationDefinitionBO } from '@/types/simulation/SimulationBO.ts'
import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'

export interface ISimulationService {
  getSimulationsForPersona(persona: PersonaTypeENUM): Promise<ServiceResult<SimulationDefinitionBO[]>>
  getSimulationQuestions(persona: PersonaTypeENUM, simId: string): Promise<ServiceResult<string[]>>
}
