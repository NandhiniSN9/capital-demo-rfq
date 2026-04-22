export interface MetricCardDataBO {
  label: string
  value: number
  unit: string
  delta: number
  deltaLabel: string
  trend: 'up' | 'down' | 'flat'
  format: 'percent' | 'currency' | 'bps' | 'ms'
}

export interface WinRateTrendPointBO {
  date: string
  winRate: number
}

export interface ScatterDataPointBO {
  tradeId: string
  spreadVsMarket: number
  tradeOutcomeScore: number
  notional: number
  status: 'WON' | 'LOST' | 'PENDING' | 'CANCELLED'
  security: string
  counterparty: string
}
