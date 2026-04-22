export interface TradeBlotterTradeDTO {
  rfq_id: string
  time: string
  security: {
    bond_display: string
    bond_id: string
    asset_class: string
  }
  side: string
  notional: {
    value: number
    display: string
  }
  spread: number
  vs_mkt: {
    value: number
    direction: string
  }
  counterparty: {
    firm_id: string
    name: string
  }
  venue: string
  status: 'won' | 'lost' | 'pending' | 'cancelled'
  pnl: {
    value: number
    display: string
  }
}

export interface TradeBlotterResponseDTO {
  status: string
  timestamp: string
  trader_id: string
  search_applied: string | null
  filters_applied: {
    status: string[] | null
    asset_class: string[] | null
  }
  trades: TradeBlotterTradeDTO[]
}
