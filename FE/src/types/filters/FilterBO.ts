import type { AssetClassENUM, SideENUM, TradeStatusENUM, VenueENUM } from '@/types/trade/TradeBO.ts'

export type PersonaTypeENUM =
  | 'CREDIT_TRADER_SELL'
  | 'SALES_TRADER_SELL'
  | 'PORTFOLIO_MANAGER_BUY'
  | 'TRADER_BUY'

export interface FilterStateBO {
  dateRange: { start: string; end: string }
  assetClasses: AssetClassENUM[]
  sides: SideENUM[]
  statuses: TradeStatusENUM[]
  venues: VenueENUM[]
  counterparties: string[]
  searchQuery: string
}

export const PERSONA_LABELS: Record<PersonaTypeENUM, string> = {
  CREDIT_TRADER_SELL: 'Credit Trader (Sell-Side)',
  SALES_TRADER_SELL: 'Sales-Trader (Sell-Side)',
  PORTFOLIO_MANAGER_BUY: 'Portfolio Manager (Buy-Side)',
  TRADER_BUY: 'Buy-Side Trader',
}

export const PERSONA_API_VALUES: Record<PersonaTypeENUM, string> = {
  CREDIT_TRADER_SELL: 'credit_trader',
  SALES_TRADER_SELL: 'sales_trader',
  PORTFOLIO_MANAGER_BUY: 'portfolio_manager',
  TRADER_BUY: 'buyside_trader',
}

export interface PersonaMetaBO {
  label: string
  description: string
  icon: 'TrendingUp' | 'Users' | 'PieChart' | 'BarChart3'
  side: 'Sell-Side' | 'Buy-Side'
}

export const PERSONA_META: Record<PersonaTypeENUM, PersonaMetaBO> = {
  CREDIT_TRADER_SELL: {
    label: 'Credit Trader',
    description: 'Monitor RFQ flow, manage inventory risk, and optimize pricing for credit instruments.',
    icon: 'TrendingUp',
    side: 'Sell-Side',
  },
  SALES_TRADER_SELL: {
    label: 'Sales-Trader',
    description: 'Track client RFQ activity, identify cross-selling opportunities, and manage client relationships.',
    icon: 'Users',
    side: 'Sell-Side',
  },
  PORTFOLIO_MANAGER_BUY: {
    label: 'Portfolio Manager',
    description: 'Analyze execution quality, monitor portfolio exposure, and evaluate counterparty performance.',
    icon: 'PieChart',
    side: 'Buy-Side',
  },
  TRADER_BUY: {
    label: 'Buy-Side Trader',
    description: 'Optimize order execution, compare venue liquidity, and track RFQ response rates.',
    icon: 'BarChart3',
    side: 'Buy-Side',
  },
}
