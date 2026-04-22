export interface TradeBO {
  tradeId: string
  rfqId: string
  timestamp: string
  security: string
  cusip: string
  assetClass: AssetClassENUM
  side: SideENUM
  quantity: number
  notional: number
  price: number
  yield: number
  spread: number
  spreadVsMarket: number
  counterparty: string
  venue: VenueENUM
  trader: string
  status: TradeStatusENUM
  pnl: number
  responseTimeMs: number
  competitorsInRFQ: number
  tradeOutcomeScore: number
}

export type SideENUM = 'BUY' | 'SELL'
export type TradeStatusENUM = 'WON' | 'LOST' | 'PENDING' | 'CANCELLED' | 'DONE'
export type AssetClassENUM = 'IG_CORP' | 'HY_CORP' | 'GOVT' | 'MBS' | 'ABS'
export type VenueENUM = 'BLOOMBERG' | 'TRADEWEB' | 'MARKETAXESS' | 'DIRECT'

export interface CounterpartyBO {
  name: string
  type: 'DEALER' | 'CLIENT'
  tier: 'TIER1' | 'TIER2' | 'TIER3'
  winRate: number
  avgSpread: number
  totalVolume: number
  tradeCount: number
}
