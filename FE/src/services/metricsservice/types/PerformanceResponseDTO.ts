export interface PerformanceMetricDTO {
  label: string
  value: number
  unit: string
  delta: number
  deltaLabel: string
  trend: 'up' | 'down' | 'flat'
  format: 'percent' | 'currency' | 'bps' | 'ms'
}

export interface WinRateTrendPointDTO {
  date: string
  winRate: number
}

export interface ScatterDataPointDTO {
  tradeId: string
  spreadVsMarket: number
  tradeOutcomeScore: number
  notional: number
  status: 'WON' | 'LOST' | 'PENDING' | 'CANCELLED'
  security: string
  counterparty: string
}

export interface PerformanceResponseDTO {
  status: string
  timestamp: string
  trader_id: string
  date: string
  metrics: PerformanceMetricDTO[]
  winRateTrend: WinRateTrendPointDTO[]
  scatterData: ScatterDataPointDTO[]
}
