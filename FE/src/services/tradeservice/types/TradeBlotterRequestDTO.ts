export interface TradeBlotterRequestDTO {
  trader_id: string
  search?: string
  filters?: {
    status?: string[]
    asset_class?: string[]
  }
  sort?: {
    field?: string
    direction?: 'asc' | 'desc'
  }
}
