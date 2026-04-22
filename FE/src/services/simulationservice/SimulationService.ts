import type { ISimulationService } from '@/services/simulationservice/ISimulationService.ts'
import type { SimulationDefinitionBO } from '@/types/simulation/SimulationBO.ts'
import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'
import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import { ServiceResultStatusENUM } from '@/types/service/ServiceResultBO.ts'
import { getSimulationsForPersona, getSimulationQuestions } from '@/helpers/data/simulationConfig.ts'

export class SimulationService implements ISimulationService {
  async getSimulationsForPersona(persona: PersonaTypeENUM): Promise<ServiceResult<SimulationDefinitionBO[]>> {
    try {
      const simulations = getSimulationsForPersona(persona)
      return {
        data: simulations,
        message: 'Simulations loaded successfully',
        statusCode: ServiceResultStatusENUM.OK,
      }
    } catch (error) {
      console.error('Service exception in SimulationService.getSimulationsForPersona', { error })
      return {
        data: null,
        message: 'Failed to load simulations',
        statusCode: ServiceResultStatusENUM.SERVICE_EXCEPTION,
      }
    }
  }

  async getSimulationQuestions(persona: PersonaTypeENUM, simId: string): Promise<ServiceResult<string[]>> {
    try {
      const questions = getSimulationQuestions(persona, simId)
      return {
        data: questions,
        message: 'Simulation questions loaded successfully',
        statusCode: ServiceResultStatusENUM.OK,
      }
    } catch (error) {
      console.error('Service exception in SimulationService.getSimulationQuestions', { error })
      return {
        data: null,
        message: 'Failed to load simulation questions',
        statusCode: ServiceResultStatusENUM.SERVICE_EXCEPTION,
      }
    }
  }
}
