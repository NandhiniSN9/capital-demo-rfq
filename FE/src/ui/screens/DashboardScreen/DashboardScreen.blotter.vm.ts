import { useState, useCallback, useEffect } from 'react'
import { serviceProvider } from '@/services/ServiceProvider.ts'
import { ServiceResultStatusENUM } from '@/types/service/ServiceResultBO.ts'
import type { TradeBlotterRequestDTO } from '@/services/tradeservice/types/TradeBlotterRequestDTO.ts'
import type { TradeBlotterResponseDTO } from '@/services/tradeservice/types/TradeBlotterResponseDTO.ts'

const TRADER_ID = 'TRD_001'

const initialBlotterRequest: TradeBlotterRequestDTO = {
  trader_id: TRADER_ID,
  search: '',
  filters: { status: [], asset_class: [] },
  sort: { field: 'time', direction: 'desc' },
}

export function useBlotterVM() {
  const [blotterRequest, setBlotterRequest] = useState<TradeBlotterRequestDTO>(initialBlotterRequest)
  const [blotterData, setBlotterData] = useState<TradeBlotterResponseDTO | null>(null)
  const [tradesLoading, setTradesLoading] = useState(true)
  const [tradesError, setTradesError] = useState<string | null>(null)

  const tradeService = serviceProvider.tradeService

  const loadTradeBlotter = useCallback(async (request: TradeBlotterRequestDTO) => {
    setTradesLoading(true)
    setTradesError(null)
    try {
      const result = await tradeService.searchTradeBlotter(request)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data && result.data.status === 'success') {
        setBlotterData(result.data)
      } else {
        setTradesError(result.message)
      }
    } catch (error) {
      console.error('BlotterVM: error in loadTradeBlotter', { error })
      setTradesError('An unexpected error occurred loading trade blotter.')
    } finally {
      setTradesLoading(false)
    }
  }, [tradeService])

  const handleBlotterSort = useCallback(() => {
    setBlotterRequest(prev => {
      const currentDir = prev.sort?.direction ?? 'desc'
      const newDir: 'asc' | 'desc' = currentDir === 'desc' ? 'asc' : 'desc'
      const updated: TradeBlotterRequestDTO = { ...prev, sort: { field: 'time', direction: newDir } }
      loadTradeBlotter(updated)
      return updated
    })
  }, [loadTradeBlotter])

  const handleBlotterStatusFilter = useCallback((status: string) => {
    setBlotterRequest(prev => {
      const current = prev.filters?.status ?? []
      const updated = current.includes(status)
        ? current.filter(s => s !== status)
        : [...current, status]
      const newReq: TradeBlotterRequestDTO = { ...prev, filters: { ...prev.filters, status: updated } }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  const handleBlotterAssetFilter = useCallback((assetClass: string) => {
    setBlotterRequest(prev => {
      const current = prev.filters?.asset_class ?? []
      const updated = current.includes(assetClass)
        ? current.filter(a => a !== assetClass)
        : [...current, assetClass]
      const newReq: TradeBlotterRequestDTO = { ...prev, filters: { ...prev.filters, asset_class: updated } }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  const handleBlotterSearch = useCallback((searchText: string) => {
    setBlotterRequest(prev => {
      const newReq: TradeBlotterRequestDTO = { ...prev, search: searchText }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  const handleBlotterClearFilters = useCallback(() => {
    setBlotterRequest(initialBlotterRequest)
    loadTradeBlotter(initialBlotterRequest)
  }, [loadTradeBlotter])

  useEffect(() => {
    loadTradeBlotter(initialBlotterRequest)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resetBlotter = useCallback(() => {
    setBlotterRequest(initialBlotterRequest)
    setBlotterData(null)
  }, [])

  return {
    blotterRequest, blotterData, tradesLoading, tradesError,
    handleBlotterSort, handleBlotterStatusFilter, handleBlotterAssetFilter,
    handleBlotterSearch, handleBlotterClearFilters, resetBlotter,
  }
}
