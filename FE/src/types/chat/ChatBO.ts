export type ConfidenceLevelENUM = 'HIGH' | 'MEDIUM' | 'LOW'
export type MessageRoleENUM = 'user' | 'assistant' | 'system'

export interface CitationBO {
  id: number
  source: string
  detail: string
  tradeId?: string
  category?: string
  page?: string
  excerpt?: string
  fullContent?: CitationContentBO
}

export interface CitationContentBO {
  title: string
  description: string
  dataPoints?: { label: string; value: string }[]
  query?: { language: 'SQL' | 'FILTER' | 'FORMULA'; code: string }
  formula?: { label: string; expression: string; variables?: { name: string; value: string }[] }
  table?: {
    headers: string[]
    rows: string[][]
  }
  highlightRows?: number[]
  freshnessIndicator?: { label: string; status: 'live' | 'delayed' | 'eod' }
  methodology?: string
  lastUpdated?: string
}

export type SectionIconENUM = 'bar-chart' | 'alert-triangle' | 'calendar' | 'lightbulb' | 'users' | 'trending-up' | 'shield-check' | 'target' | 'activity' | 'briefcase' | 'zap' | 'clock' | 'metrics' | 'plan' | 'compliance'

export interface AIResponseSectionBO {
  title: string
  content: string
  icon?: SectionIconENUM
  table?: {
    headers: string[]
    rows: string[][]
  }
}

export type ActionTypeENUM = 'panel' | 'export' | 'expand'

export interface ChatActionBO {
  id: string
  label: string
  type: ActionTypeENUM
  icon?: 'table' | 'download' | 'calculator'
  expandContent?: string
}

export interface DashboardDataBO {
  metrics?: import('@/types/metrics/MetricsBO.ts').MetricCardDataBO[]
  winRateTrend?: import('@/types/metrics/MetricsBO.ts').WinRateTrendPointBO[]
  scatterData?: import('@/types/metrics/MetricsBO.ts').ScatterDataPointBO[]
  trades?: import('@/types/trade/TradeBO.ts').TradeBO[]
}

export interface ChatMessageBO {
  id: string
  role: MessageRoleENUM
  content: string
  timestamp: string
  confidence?: ConfidenceLevelENUM
  citations?: CitationBO[]
  sections?: AIResponseSectionBO[]
  recommendations?: string[]
  recommendedQuestions?: string[]
  actions?: ChatActionBO[]
  isBriefing?: boolean
  dashboardData?: DashboardDataBO
}
