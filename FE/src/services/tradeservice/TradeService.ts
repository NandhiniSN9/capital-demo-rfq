import type { ITradeService } from '@/services/tradeservice/ITradeService.ts'
import type { TradeBO, AssetClassENUM, VenueENUM, TradeStatusENUM } from '@/types/trade/TradeBO.ts'
import type { FilterStateBO } from '@/types/filters/FilterBO.ts'
import type { TradeBlotterRequestDTO } from '@/services/tradeservice/types/TradeBlotterRequestDTO.ts'
import type { TradeBlotterResponseDTO, TradeBlotterTradeDTO } from '@/services/tradeservice/types/TradeBlotterResponseDTO.ts'
import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import { apiClient } from '@/helpers/apiClient/ApiClient.ts'
import { adaptApiResponse, serviceFailureResponse } from '@/helpers/utilities/serviceHelpers.ts'

/** Map the API's nested Trade shape to the flat TradeBO used by the UI */
function mapTradeDTO(dto: TradeBlotterTradeDTO): TradeBO {
  const statusMap: Record<string, TradeStatusENUM> = {
    won: 'WON', lost: 'LOST', pending: 'PENDING', cancelled: 'CANCELLED',
  }
  return {
    tradeId: dto.rfq_id,
    rfqId: dto.rfq_id,
    timestamp: dto.time,
    security: dto.security.bond_display,
    cusip: dto.security.bond_id,
    assetClass: dto.security.asset_class as AssetClassENUM,
    side: dto.side as 'BUY' | 'SELL',
    quantity: dto.notional.value / 1000,
    notional: dto.notional.value,
    price: 100,           // not in blotter response — default
    yield: 0,             // not in blotter response — default
    spread: dto.spread,
    spreadVsMarket: dto.vs_mkt.value * (dto.vs_mkt.direction === 'above' ? 1 : -1),
    counterparty: dto.counterparty.name,
    venue: dto.venue as VenueENUM,
    trader: '',           // not in blotter response
    status: statusMap[dto.status] ?? 'PENDING',
    pnl: dto.pnl.value,
    responseTimeMs: 0,    // not in blotter response
    competitorsInRFQ: 0,  // not in blotter response
    tradeOutcomeScore: 0, // not in blotter response
  }
}

export class TradeService implements ITradeService {
  async getAllTrades(): Promise<ServiceResult<TradeBO[]>> {
    try {
      const request: TradeBlotterRequestDTO = { trader_id: 'TRD_CHEN' }
      const response = await apiClient.post<TradeBlotterResponseDTO>('/trade-blotter', request)
      const adapted = adaptApiResponse(response)
      if (adapted.data?.trades) {
        return { data: adapted.data.trades.map(mapTradeDTO), message: adapted.message, statusCode: adapted.statusCode }
      }
      return serviceFailureResponse<TradeBO[]>(null, adapted.message, adapted.statusCode)
    } catch (error) {
      console.error('Service exception in TradeService.getAllTrades', { error })
      return serviceFailureResponse<TradeBO[]>()
    }
  }

  async getFilteredTrades(filters: FilterStateBO): Promise<ServiceResult<TradeBO[]>> {
    try {
      const request: TradeBlotterRequestDTO = {
        trader_id: 'TRD_CHEN',
        search: filters.searchQuery || undefined,
        filters: {
          status: filters.statuses.length > 0 ? filters.statuses : undefined,
          asset_class: filters.assetClasses.length > 0 ? filters.assetClasses : undefined,
        },
      }
      const response = await apiClient.post<TradeBlotterResponseDTO>('/trade-blotter', request)
      const adapted = adaptApiResponse(response)
      if (adapted.data?.trades) {
        return { data: adapted.data.trades.map(mapTradeDTO), message: adapted.message, statusCode: adapted.statusCode }
      }
      return serviceFailureResponse<TradeBO[]>(null, adapted.message, adapted.statusCode)
    } catch (error) {
      console.error('Service exception in TradeService.getFilteredTrades', { error })
      return serviceFailureResponse<TradeBO[]>()
    }
  }

  async searchTradeBlotter(request: TradeBlotterRequestDTO): Promise<ServiceResult<TradeBlotterResponseDTO>> {
    try {
      const response = await apiClient.post<TradeBlotterResponseDTO>('/trade-blotter', request)
      return adaptApiResponse(response)
    } catch (error) {
      console.error('Service exception in TradeService.searchTradeBlotter', { error })
      return serviceFailureResponse<TradeBlotterResponseDTO>()
    }
  }
}
