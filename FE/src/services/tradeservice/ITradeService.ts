import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import type { TradeBO } from '@/types/trade/TradeBO.ts'
import type { FilterStateBO } from '@/types/filters/FilterBO.ts'
import type { TradeBlotterRequestDTO } from '@/services/tradeservice/types/TradeBlotterRequestDTO.ts'
import type { TradeBlotterResponseDTO } from '@/services/tradeservice/types/TradeBlotterResponseDTO.ts'

export interface ITradeService {
  getAllTrades(): Promise<ServiceResult<TradeBO[]>>
  getFilteredTrades(filters: FilterStateBO): Promise<ServiceResult<TradeBO[]>>
  searchTradeBlotter(request: TradeBlotterRequestDTO): Promise<ServiceResult<TradeBlotterResponseDTO>>
}
