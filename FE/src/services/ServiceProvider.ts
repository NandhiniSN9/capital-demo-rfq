import type { ITradeService } from '@/services/tradeservice/ITradeService.ts'
import type { IMetricsService } from '@/services/metricsservice/IMetricsService.ts'
import type { IChatService } from '@/services/chatservice/IChatService.ts'
import type { ISimulationService } from '@/services/simulationservice/ISimulationService.ts'
import { TradeService } from '@/services/tradeservice/TradeService.ts'
import { MetricsService } from '@/services/metricsservice/MetricsService.ts'
import { ChatService } from '@/services/chatservice/ChatService.ts'
import { SimulationService } from '@/services/simulationservice/SimulationService.ts'

class ServiceProvider {
  private _tradeService: ITradeService | null = null
  private _metricsService: IMetricsService | null = null
  private _chatService: IChatService | null = null
  private _simulationService: ISimulationService | null = null

  get tradeService(): ITradeService {
    if (!this._tradeService) this._tradeService = new TradeService()
    return this._tradeService
  }

  get metricsService(): IMetricsService {
    if (!this._metricsService) this._metricsService = new MetricsService()
    return this._metricsService
  }

  get chatService(): IChatService {
    if (!this._chatService) this._chatService = new ChatService()
    return this._chatService
  }

  get simulationService(): ISimulationService {
    if (!this._simulationService) this._simulationService = new SimulationService()
    return this._simulationService
  }
}

export const serviceProvider = new ServiceProvider()
