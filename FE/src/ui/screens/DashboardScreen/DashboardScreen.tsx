import { useState, useRef, useEffect, useId, memo, useCallback } from 'react'
import {
  LogOut, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Sparkles, Maximize2, Minimize2,
  BarChart3, TableProperties, Search, X,
  FlaskConical, Check, ArrowUp, Slash,
  AlertTriangle, Calendar, Lightbulb, Users, TrendingUp,
  ShieldCheck, Target, Activity, Briefcase, Table2, Download, Calculator, Zap, Clock,
  Database, Code, FileText,
  TrendingDown, Minus,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ScatterChart, Scatter, ZAxis, ReferenceLine, Cell,
} from 'recharts'
import Badge from '@/ui/reusables/Badge/Badge.tsx'
import PanelHeader from '@/ui/reusables/PanelHeader/PanelHeader.tsx'
import DatabricksFav from '@/assets/img-databricks-fav.svg'
import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'
import type { AssetClassENUM, TradeStatusENUM } from '@/types/trade/TradeBO.ts'
import type { ChatMessageBO, SectionIconENUM, CitationBO, CitationContentBO } from '@/types/chat/ChatBO.ts'
import type { MetricCardDataBO, ScatterDataPointBO } from '@/types/metrics/MetricsBO.ts'
import { useDashboardScreenVM } from './DashboardScreen.vm.ts'

interface DashboardScreenProps {
  persona: PersonaTypeENUM
  onLogout: () => void
}

const PAGE_SIZE = 50
const ASSET_CLASS_OPTIONS: AssetClassENUM[] = ['IG_CORP', 'HY_CORP', 'GOVT', 'MBS', 'ABS']
const STATUS_OPTIONS: TradeStatusENUM[] = ['WON', 'LOST', 'PENDING', 'CANCELLED']

const QUERIES: Record<PersonaTypeENUM, string[]> = {
  CREDIT_TRADER_SELL: [
    "Show me every RFQ I lost to BlackRock in the last 5 days",
    "What's my win rate this week vs last?",
    "Compare my spreads to estimated Street average on BBB industrials",
    "Am I getting adverse selection?",
    "Walk me through: Why did I lose → Who won → What spread → How to fix tomorrow?",
    "Compare BlackRock performance: This week vs. last week vs. this month",
    "Build a dealer scorecard with all metrics: Fill rate, spread, reliability",
  ],
  SALES_TRADER_SELL: [
    "Which clients are at risk of reducing wallet share?",
    "What's our win rate with Wellington vs. other top 10 clients?",
    "Which clients should I call proactively today?",
    "Generate a TCA report for BlackRock",
  ],
  PORTFOLIO_MANAGER_BUY: [
    "Which dealer gave me best execution yesterday?",
    "Compare JPM vs. Mizuho on IG corporate bonds this week",
    "Did I beat market benchmarks yesterday?",
    "Show me wallet share breakdown by dealer",
  ],
  TRADER_BUY: [
    "What's my average execution cost by dealer this week?",
    "Show me fill rate by dealer",
    "Which dealers are underperforming on BBB 7-10Y bonds?",
    "Generate compliance TCA report for Q1 2026",
  ],
}

const SIM_BRIEFING_TITLES: Record<string, string> = {
  'pre-market': 'Pre-Market Briefing',
  'rfq-quoting': 'RFQ Quote Briefing',
  'trade-execution': 'Execution Briefing',
  'end-of-day': 'End-of-Day Briefing',
  'client-interaction': 'Client Briefing',
  'post-trade': 'Post-Trade Briefing',
  'relationship': 'Relationship Briefing',
  'portfolio-review': 'Portfolio Briefing',
  'rfq-initiation': 'RFQ Briefing',
  'quote-comparison': 'Quote Briefing',
  'compliance': 'Compliance Briefing',
  'order-execution': 'Execution Briefing',
}

const PERSONA_AVATARS: Record<string, string> = {
  CREDIT_TRADER_SELL: 'https://randomuser.me/api/portraits/women/44.jpg',
  SALES_TRADER_SELL: 'https://randomuser.me/api/portraits/men/32.jpg',
  PORTFOLIO_MANAGER_BUY: 'https://randomuser.me/api/portraits/women/65.jpg',
  TRADER_BUY: 'https://randomuser.me/api/portraits/men/52.jpg',
}

const sectionIcons: Record<SectionIconENUM, React.ElementType> = {
  'bar-chart': BarChart3, 'alert-triangle': AlertTriangle, 'calendar': Calendar,
  'lightbulb': Lightbulb, 'users': Users, 'trending-up': TrendingUp,
  'shield-check': ShieldCheck, 'target': Target, 'activity': Activity,
  'briefcase': Briefcase, 'zap': Zap, 'clock': Clock,
  'metrics': BarChart3, 'plan': Target, 'compliance': ShieldCheck,
}

const actionIcons: Record<string, React.ElementType> = {
  table: Table2, download: Download, calculator: Calculator,
}

const STATUS_COLORS: Record<string, string> = {
  WON: '#10B981', LOST: '#EF4444', PENDING: '#F59E0B',
}

const freshnessColors = {
  live: 'bg-green-500', delayed: 'bg-yellow-500', eod: 'bg-gray-500',
}

function formatMetricValue(value: number, format: string): string {
  switch (format) {
    case 'percent': return `${value.toFixed(1)}%`
    case 'currency':
      if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
      if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}K`
      return `${value.toFixed(0)}`
    case 'bps': return `${value.toFixed(1)}`
    case 'ms': return `${value.toFixed(0)}`
    default: return `${value.toFixed(1)}`
  }
}

function formatLostNotional(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return `${n}`
}

function getSimBriefingTitle(simId: string): string {
  const suffix = simId.replace(/^[a-z]+-/, '')
  return SIM_BRIEFING_TITLES[suffix] || 'Scenario Briefing'
}

// ── Memoized ChatMessageItem — only re-renders when its own message changes ──
interface ChatMessageItemProps {
  message: ChatMessageBO
  persona: string
  chatExpanded: boolean
  activeSimulation: string
  onSendMessage: (q: string) => void
  onSetCitation: (c: CitationBO) => void
  onSetLostRfqsPanel: (open: boolean) => void
  onExportCsv: (sections?: ChatMessageBO['sections']) => void
}

const ChatMessageItem = memo(function ChatMessageItem({ message, persona, chatExpanded, activeSimulation, onSendMessage, onSetCitation, onSetLostRfqsPanel, onExportCsv }: ChatMessageItemProps) {
  const isUser = message.role === 'user'
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set(message.isBriefing ? [0] : (message.sections?.map((_, i) => i) || [])))
  const [expandedActionId, setExpandedActionId] = useState<string | null>(null)
  const avatarUrl = PERSONA_AVATARS[persona]

  const toggleSection = (idx: number) => {
    setExpandedSections(prev => { const next = new Set(prev); if (next.has(idx)) next.delete(idx); else next.add(idx); return next })
  }

  if (isUser) {
    return (
      <div className="flex justify-end animate-slide-up">
        <div className={`flex items-start gap-2 ${chatExpanded ? 'max-w-[75%]' : 'max-w-[85%]'}`}>
          <div className="bg-[#003258] rounded-lg px-3 py-2">
            <p className={`text-gray-200 ${chatExpanded ? 'text-base' : 'text-sm'}`}>{message.content}</p>
          </div>
          <img src={avatarUrl} alt="Your message" className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5" />
        </div>
      </div>
    )
  }

  return (
    <div className="animate-slide-up">
      <div className="flex items-start gap-2">
        <div className="w-6 h-6 rounded-full bg-[#2c5c6e] flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
          <Sparkles className="w-3 h-3 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          {message.isBriefing && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-accent-ai uppercase tracking-wider">
                {activeSimulation ? getSimBriefingTitle(activeSimulation) : 'Morning Briefing'}
              </span>
              <div className="flex-1 h-px bg-terminal-border" aria-hidden="true" />
            </div>
          )}
          <div className={`bg-terminal-card/50 border border-terminal-border rounded-lg ${chatExpanded ? 'p-4' : 'p-3'}`}>
            <p className={`text-gray-300 leading-relaxed ${chatExpanded ? 'text-base' : 'text-sm'}`} dangerouslySetInnerHTML={{ __html: (message.content ?? '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-gray-100">$1</strong>') }} />
            {message.confidence && !message.isBriefing && <div className="mt-2"><Badge value={message.confidence} label={`${message.confidence} Confidence`} /></div>}
            {message.sections?.map((section, idx) => (
              <div key={idx} className="mt-3 border-t border-terminal-border/50 pt-2">
                <button onClick={() => toggleSection(idx)} className="flex items-center gap-1 text-xs font-semibold text-gray-300 hover:text-gray-100 w-full text-left" aria-expanded={expandedSections.has(idx)}>
                  {expandedSections.has(idx) ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  {section.icon && (() => { const IconComp = sectionIcons[section.icon]; return IconComp ? <IconComp className="w-3.5 h-3.5 text-accent-ai" /> : null })()}
                  {section.title}
                </button>
                {expandedSections.has(idx) && (
                  <div className="mt-1.5">
                    {section.content && <p className="text-xs text-gray-400 mb-2" dangerouslySetInnerHTML={{ __html: (section.content ?? '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-gray-200">$1</strong>') }} />}
                    {section.table && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead><tr className="border-b border-terminal-border">{section.table.headers.map((h, i) => <th key={i} className="px-2 py-1 text-left font-medium text-gray-500 uppercase">{h}</th>)}</tr></thead>
                          <tbody>{section.table.rows.map((row, i) => <tr key={i} className="border-b border-terminal-border/30">{row.map((cell, j) => <td key={j} className="px-2 py-1 font-mono text-gray-300">{cell}</td>)}</tr>)}</tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {message.citations && message.citations.length > 0 && (
              <div className="mt-3 border-t border-terminal-border/50 pt-2">
                <p className="text-[11px] text-accent-cyan uppercase tracking-wider mb-1">Sources</p>
                <div className="flex flex-wrap gap-1.5">
                  {message.citations.map(c => (
                    <button key={c.id} onClick={() => onSetCitation(c)} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded text-[11px] text-gray-400 hover:text-accent-cyan hover:border-accent-cyan/30 transition-colors cursor-pointer">
                      <span className="text-accent-cyan">[{c.id}]</span>{c.source}{c.page && <span className="text-gray-600">{c.page}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {message.recommendedQuestions && message.recommendedQuestions.length > 0 && (
              <div className="mt-3 border-t border-terminal-border/50 pt-2">
                <p className="text-[11px] text-accent-cyan uppercase tracking-wider mb-1.5">Suggested Questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {message.recommendedQuestions.map((q, i) => (
                    <button key={i} onClick={() => onSendMessage(q)} className="px-4 py-2 text-xs text-gray-400 bg-terminal-card border border-terminal-border rounded-full hover:border-accent-primary/40 hover:text-gray-200 transition-colors text-left cursor-pointer">{q}</button>
                  ))}
                </div>
              </div>
            )}
            {message.actions && message.actions.length > 0 && (
              <div className="mt-3 border-t border-terminal-border/50 pt-3">
                <div className="flex flex-wrap gap-2">
                  {message.actions.map(action => {
                    const IconComp = action.icon ? actionIcons[action.icon] : null
                    return (
                      <button key={action.id} onClick={() => {
                        if (action.type === 'panel') onSetLostRfqsPanel(true)
                        else if (action.type === 'export') onExportCsv(message.sections)
                        else if (action.type === 'expand') setExpandedActionId(prev => prev === action.id ? null : action.id)
                      }} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#145D70] text-white text-xs font-medium rounded-lg hover:bg-[#1a7a91] transition-colors cursor-pointer">
                        {IconComp && <IconComp className="w-3.5 h-3.5" />}{action.label}
                      </button>
                    )
                  })}
                </div>
                {message.actions.map(action => (
                  action.type === 'expand' && expandedActionId === action.id && action.expandContent && (
                    <div key={action.id} className="mt-2 bg-terminal-card/80 border border-terminal-border rounded-lg p-3">
                      <p className="text-[11px] text-gray-400 leading-relaxed">{action.expandContent}</p>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

export default function DashboardScreen({ persona, onLogout }: DashboardScreenProps) {
  const vm = useDashboardScreenVM(persona, onLogout)

  // ── Stable callback for chat message sends ──
  const handleChatSendMessage = useCallback((q: string) => {
    vm.sendMessage(q)
  }, [vm.sendMessage])

  // ── Export panel/source data from agent response as CSV ──
  const handleExportSections = useCallback((sections?: { title: string; content?: string; table?: { headers: string[]; rows: string[][] } }[]) => {
    if (!sections) return
    const tablesWithData = sections.filter(s => s.table?.headers?.length && s.table?.rows?.length)
    if (tablesWithData.length === 0) return

    // Find max column count across all tables for uniform width
    const maxCols = Math.max(...tablesWithData.map(s => s.table!.headers.length))

    const padRow = (row: string[]) => {
      const padded = [...row]
      while (padded.length < maxCols) padded.push('')
      return padded
    }

    const allRows: string[][] = []
    for (const section of tablesWithData) {
      if (allRows.length > 0) allRows.push(padRow([])) // blank row between tables
      allRows.push(padRow(section.table!.headers))
      for (const row of section.table!.rows) {
        allRows.push(padRow(row))
      }
    }

    const csv = allRows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'agent-response-data.csv'
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  // ── Chat scroll ──
  const chatScrollContainerRef = useRef<HTMLDivElement>(null)
  const chatBottomRef = useRef<HTMLDivElement>(null)
  const chatLastPersonaSim = useRef(`${persona}:${vm.activeSimulation}`)
  const prevMessageCount = useRef(0)
  const userScrolledUp = useRef(false)

  // Track whether the user has manually scrolled up
  useEffect(() => {
    const el = chatScrollContainerRef.current
    if (!el) return
    const onScroll = () => {
      const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      userScrolledUp.current = distFromBottom > 80
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Scroll to bottom only when a NEW message is added AND user hasn't scrolled up
  useEffect(() => {
    const currentCount = vm.messages.length
    if (currentCount > prevMessageCount.current) {
      prevMessageCount.current = currentCount
      // Always scroll to bottom on new message (user sent or first token)
      userScrolledUp.current = false
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [vm.messages.length])

  // Keep scroll pinned to bottom during streaming tokens AND on the done transition
  const wasLoadingRef = useRef(false)
  useEffect(() => {
    const el = chatScrollContainerRef.current
    if (!el || userScrolledUp.current) return
    // Pin during streaming
    if (vm.isLoading) {
      el.scrollTop = el.scrollHeight
      wasLoadingRef.current = true
    } else if (wasLoadingRef.current) {
      // isLoading just flipped false (done event) — pin one more time after layout settles
      wasLoadingRef.current = false
      requestAnimationFrame(() => {
        if (!userScrolledUp.current && chatScrollContainerRef.current) {
          chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight
        }
      })
    }
  })

  // Reset scroll to top only when persona or simulation changes
  useEffect(() => {
    const key = `${persona}:${vm.activeSimulation}`
    if (key !== chatLastPersonaSim.current) {
      chatLastPersonaSim.current = key
      prevMessageCount.current = 0
      userScrolledUp.current = false
      if (chatScrollContainerRef.current) {
        chatScrollContainerRef.current.scrollTop = 0
      }
    }
  }, [persona, vm.activeSimulation])

  // ── Inline: MetricCard ──
  function MetricCard({ data }: { data: MetricCardDataBO }) {
    const isPositive = data.trend === 'up' ? data.delta > 0 : data.delta < 0
    return (
      <div className="bg-terminal-card/50 border border-terminal-border rounded-lg p-2 hover:border-terminal-elevated transition-colors">
        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider block mb-0.5">{data.label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-base font-semibold font-mono text-gray-100" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatMetricValue(data.value, data.format)}
          </span>
          {data.unit && data.format !== 'currency' && data.format !== 'percent' && (
            <span className="text-[11px] text-gray-500">{data.unit}</span>
          )}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          {data.trend === 'up' ? (
            <TrendingUp className="w-3 h-3 text-accent-profit shrink-0" />
          ) : data.trend === 'down' ? (
            <TrendingDown className="w-3 h-3 text-accent-loss shrink-0" />
          ) : (
            <Minus className="w-3 h-3 text-gray-500 shrink-0" />
          )}
          <span className={`text-[11px] font-mono ${isPositive ? 'text-accent-profit' : 'text-accent-loss'}`}>
            {data.delta > 0 ? '+' : ''}{data.delta.toFixed(1)}%
          </span>
          <span className="text-[11px] text-gray-600">{data.deltaLabel}</span>
        </div>
      </div>
    )
  }

  // ── Inline: WinRateChart ──
  function WinRateChart() {
    return (
      <div className="flex flex-col h-full">
        <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mb-2 px-1 shrink-0">Win Rate Trend (30 Days)</h3>
        <div className="flex-1 min-h-0" style={{ minHeight: 80 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={vm.winRateTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="winRateGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 9, fontFamily: 'JetBrains Mono' }} tickFormatter={(v) => v.slice(5)} axisLine={{ stroke: '#374151' }} tickLine={false} interval={4} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} axisLine={{ stroke: '#374151' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '11px', fontFamily: 'JetBrains Mono' }} labelStyle={{ color: '#9CA3AF' }} formatter={(value) => [`${Number(value ?? 0).toFixed(1)}%`, 'Win Rate']} />
              <Area type="monotone" dataKey="winRate" stroke="#06B6D4" strokeWidth={2} fill="url(#winRateGradient)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // ── Inline: SpreadScatterPlot ──
  function SpreadScatterPlot() {
    function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ScatterDataPointBO }> }) {
      if (!active || !payload?.[0]) return null
      const d = payload[0].payload
      return (
        <div className="bg-terminal-card border border-terminal-border rounded-lg p-2 text-xs shadow-xl">
          <p className="font-mono text-gray-300 mb-1">{d.tradeId}</p>
          <p className="text-gray-400">{d.security}</p>
          <p className="text-gray-400">{d.counterparty}</p>
          <div className="flex gap-3 mt-1">
            <span className="font-mono text-accent-cyan">Spread: {d.spreadVsMarket > 0 ? '+' : ''}{d.spreadVsMarket} bps</span>
            <span className="font-mono" style={{ color: STATUS_COLORS[d.status] || '#6B7280' }}>{d.status}</span>
          </div>
          <p className="text-gray-500 font-mono mt-0.5">${(d.notional / 1_000_000).toFixed(1)}M notional</p>
        </div>
      )
    }
    return (
      <div className="flex flex-col h-full">
        <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mb-2 px-1 shrink-0">Spread vs Market × Execution Quality</h3>
        <div className="flex-1 min-h-0" style={{ minHeight: 80 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 5, right: 10, left: -20, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis dataKey="spreadVsMarket" name="Spread vs Market" tick={{ fill: '#6B7280', fontSize: 9, fontFamily: 'JetBrains Mono' }} tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}`} axisLine={{ stroke: '#374151' }} tickLine={false} label={{ value: 'Spread vs Market (bps)', position: 'bottom', offset: 0, style: { fill: '#4B5563', fontSize: 9 } }} />
              <YAxis dataKey="tradeOutcomeScore" name="Execution Quality" tick={{ fill: '#6B7280', fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: '#374151' }} tickLine={false} domain={[-1, 1]} />
              <ZAxis dataKey="notional" range={[20, 200]} />
              <ReferenceLine x={0} stroke="#374151" strokeDasharray="3 3" />
              <ReferenceLine y={0} stroke="#374151" strokeDasharray="3 3" />
              <Tooltip content={<CustomTooltip />} />
              <Scatter data={vm.scatterData} isAnimationActive={false} onClick={(d) => d && vm.handleSelectTrade((d as unknown as { tradeId: string }).tradeId)}>
                {vm.scatterData.map((entry, idx) => (
                  <Cell key={idx} fill={STATUS_COLORS[entry.status] || '#6B7280'} fillOpacity={0.7} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // ── Inline: MetricsPanel ──
  function MetricsPanel() {
    return (
      <section className="flex flex-col h-full" aria-label="Performance metrics">
        <PanelHeader title="Performance Overview" icon={<BarChart3 className="w-3.5 h-3.5" />} />
        {vm.metricsLoading ? (
          <div className="flex-1 flex flex-col p-2 gap-2 overflow-hidden min-h-0" aria-busy="true">
            <div className="grid grid-cols-6 gap-1.5 shrink-0">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-terminal-card/50 border border-terminal-border rounded-lg p-2 space-y-1.5">
                  <div className="h-2 rounded bg-terminal-elevated/40 animate-pulse w-3/4" />
                  <div className="h-4 rounded bg-terminal-elevated/40 animate-pulse w-1/2" />
                  <div className="h-2 rounded bg-terminal-elevated/40 animate-pulse w-2/3" />
                </div>
              ))}
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2 min-h-0">
              <div className="bg-terminal-card/30 border border-terminal-border rounded-lg p-2 animate-pulse" />
              <div className="bg-terminal-card/30 border border-terminal-border rounded-lg p-2 animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-2 gap-2 overflow-hidden min-h-0">
            <div className="grid grid-cols-6 gap-1.5 shrink-0">
              {vm.dashboardMetrics.map((m) => (
                <MetricCard key={m.label} data={m} />
              ))}
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2 min-h-0">
              <div className="bg-terminal-card/30 border border-terminal-border rounded-lg p-2">
                <WinRateChart />
              </div>
              <div className="bg-terminal-card/30 border border-terminal-border rounded-lg p-2">
                <SpreadScatterPlot />
              </div>
            </div>
          </div>
        )}
      </section>
    )
  }

  // ── Inline: BlotterPanel ──
  function BlotterPanel() {
    const [page, setPage] = useState(0)
    const [localSearch, setLocalSearch] = useState(vm.blotterRequest.search)
    const searchId = useId()
    const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

    const blotterTrades = vm.blotterData?.trades || []
    const totalPages = Math.max(1, Math.ceil(blotterTrades.length / PAGE_SIZE))
    const paginated = blotterTrades.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

    const activeStatuses = vm.blotterRequest.filters?.status ?? []
    const activeAssets = vm.blotterRequest.filters?.asset_class ?? []
    const sortDir = vm.blotterRequest.sort?.direction ?? 'desc'

    const handleSearchChange = (value: string) => {
      setLocalSearch(value)
      clearTimeout(searchTimerRef.current)
      searchTimerRef.current = setTimeout(() => {
        vm.handleBlotterSearch(value)
        setPage(0)
      }, 300)
    }

    useEffect(() => {
      return () => clearTimeout(searchTimerRef.current)
    }, [])

    // Sync local search only when cleared externally (e.g. "Clear all filters" button)
    useEffect(() => {
      if (!vm.blotterRequest.search && localSearch) {
        setLocalSearch('')
      }
    }, [vm.blotterRequest.search])

    function SortIcon() {
      if (vm.blotterRequest.sort?.field !== 'time') return <span className="w-3" />
      return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
    }

    return (
      <section className="flex flex-col h-full" aria-label="Trade blotter">
        <PanelHeader title="Trade Blotter" icon={<TableProperties className="w-3.5 h-3.5" />}>
          <span className="text-xs text-gray-500 font-mono">{blotterTrades.length} trades</span>
        </PanelHeader>
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-terminal-border overflow-x-auto shrink-0">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" aria-hidden="true" />
            <label htmlFor={searchId} className="sr-only">Search trades</label>
            <input id={searchId} type="text" value={localSearch} onChange={(e) => handleSearchChange(e.target.value)} placeholder="Search..." className="bg-terminal-card border border-terminal-border rounded pl-6 pr-2 py-0.5 text-xs text-gray-300 w-36 focus:outline-none focus:border-accent-primary" />
          </div>
          <div className="w-px h-4 bg-terminal-border" aria-hidden="true" />
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => { vm.handleBlotterStatusFilter(s); setPage(0) }} aria-pressed={activeStatuses.includes(s)} className={`px-1.5 py-0.5 text-[11px] font-mono uppercase rounded border transition-colors ${activeStatuses.includes(s) ? 'border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan' : 'border-terminal-border text-gray-500 hover:text-gray-300'}`}>{s}</button>
          ))}
          <div className="w-px h-4 bg-terminal-border" aria-hidden="true" />
          {ASSET_CLASS_OPTIONS.map(a => (
            <button key={a} onClick={() => { vm.handleBlotterAssetFilter(a); setPage(0) }} aria-pressed={activeAssets.includes(a)} className={`px-1.5 py-0.5 text-[11px] font-mono uppercase rounded border transition-colors ${activeAssets.includes(a) ? 'border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan' : 'border-terminal-border text-gray-500 hover:text-gray-300'}`}>{a.replace('_', ' ')}</button>
          ))}
          {(activeStatuses.length > 0 || activeAssets.length > 0 || localSearch) && (
            <button onClick={() => { vm.handleBlotterClearFilters(); setLocalSearch(''); setPage(0) }} className="flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] text-gray-400 hover:text-gray-200" aria-label="Clear all filters"><X className="w-3 h-3" /> Clear</button>
          )}
        </div>
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-xs" role="grid">
            <thead className="sticky top-0 bg-terminal-panel z-10">
              <tr className="border-b border-terminal-border">
                <th onClick={() => { vm.handleBlotterSort(); setPage(0) }} className="w-[110px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-300 select-none" aria-sort={sortDir === 'asc' ? 'ascending' : 'descending'}>
                  <div className="flex items-center gap-0.5">Time<SortIcon /></div>
                </th>
                <th className="w-[160px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Security</th>
                <th className="w-[50px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Side</th>
                <th className="w-[80px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Notional</th>
                <th className="w-[60px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Spread</th>
                <th className="w-[60px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">vs Mkt</th>
                <th className="w-[120px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Counterparty</th>
                <th className="w-[90px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Venue</th>
                <th className="w-[65px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="w-[70px] px-2 py-1.5 text-left font-medium text-gray-500 uppercase tracking-wider">P&L</th>
              </tr>
            </thead>
            <tbody>
              {(vm.tradesLoading || vm.blotterRefreshing) ? (
                Array.from({ length: 12 }).map((_, i) => (
                  <tr key={i} className="border-b border-terminal-border/50" aria-hidden="true">
                    {[55, 90, 30, 50, 35, 35, 70, 50, 40, 45].map((w, j) => (
                      <td key={j} className="px-2 py-1.5">
                        <div className="h-2.5 rounded bg-terminal-elevated/30 animate-pulse" style={{ width: `${w}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                paginated.map(trade => (
                  <tr key={trade.rfq_id} className={`border-b border-terminal-border/50 transition-colors ${vm.selectedTradeId === trade.rfq_id ? 'bg-accent-primary/10 border-l-2 border-l-accent-primary' : vm.highlightedTradeId === trade.rfq_id ? 'bg-accent-cyan/5' : ''}`}>
                    <td className="px-2 py-1 font-mono text-gray-400">{new Date(trade.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} {new Date(trade.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="px-2 py-1 text-gray-200 truncate max-w-[160px]">{trade.security.bond_display}</td>
                    <td className="px-2 py-1"><Badge value={trade.side} /></td>
                    <td className="px-2 py-1 font-mono text-gray-300">{trade.notional.display}</td>
                    <td className="px-2 py-1 font-mono text-gray-300">{trade.spread.toFixed(1)}</td>
                    <td className={`px-2 py-1 font-mono ${trade.vs_mkt.direction === 'above' ? 'text-accent-loss' : 'text-accent-profit'}`}>{trade.vs_mkt.direction === 'above' ? '+' : '-'}{Math.abs(trade.vs_mkt.value).toFixed(2)}</td>
                    <td className="px-2 py-1 text-gray-300 truncate max-w-[120px]">{trade.counterparty.name}</td>
                    <td className="px-2 py-1 font-mono text-gray-500">{trade.venue}</td>
                    <td className="px-2 py-1"><Badge value={trade.status.toUpperCase()} /></td>
                    <td className={`px-2 py-1 font-mono ${trade.pnl.value >= 0 ? 'text-accent-profit' : 'text-accent-loss'}`}>{trade.pnl.display}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <nav className="flex items-center justify-between px-3 py-1 border-t border-terminal-border shrink-0" aria-label="Trade blotter pagination">
          <span className="text-xs text-gray-500 font-mono">{blotterTrades.length > 0 ? page * PAGE_SIZE + 1 : 0}–{Math.min((page + 1) * PAGE_SIZE, blotterTrades.length)} of {blotterTrades.length}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="p-0.5 rounded hover:bg-terminal-card disabled:opacity-30" aria-label="Previous page"><ChevronLeft className="w-3.5 h-3.5 text-gray-400" /></button>
            <span className="text-xs text-gray-500 font-mono">{page + 1}/{totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="p-0.5 rounded hover:bg-terminal-card disabled:opacity-30" aria-label="Next page"><ChevronRight className="w-3.5 h-3.5 text-gray-400" /></button>
          </div>
        </nav>
      </section>
    )
  }


  // ── Inline: ChatInput ──
  function ChatInput() {
    const [localChatInput, setLocalChatInput] = useState(vm.chatInput)
    const [showSlashMenu, setShowSlashMenu] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const menuRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const inputId = useId()

    // Sync local state when VM clears the input (e.g. after sending a message)
    useEffect(() => {
      if (vm.chatInput === '' && localChatInput !== '') {
        setLocalChatInput('')
      }
    }, [vm.chatInput])

    const queries = vm.activeSimulation ? vm.simulationQuestions : QUERIES[vm.persona]
    const slashFilter = localChatInput.startsWith('/') ? localChatInput.slice(1).toLowerCase() : ''
    const filteredQueries = showSlashMenu ? queries.filter(q => q.toLowerCase().includes(slashFilter)) : []

    useEffect(() => { setSelectedIndex(0) }, [slashFilter])

    const handleChange = (value: string) => {
      setLocalChatInput(value)
      setShowSlashMenu(value.startsWith('/'))
    }
    const selectCommand = (query: string) => { setShowSlashMenu(false); setLocalChatInput(''); vm.setChatInput(''); handleChatSendMessage(query) }
    const handleSubmit = () => { const q = localChatInput.trim(); if (!q || vm.isLoading) return; setShowSlashMenu(false); setLocalChatInput(''); vm.setChatInput(''); handleChatSendMessage(q) }
    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (showSlashMenu && filteredQueries.length > 0) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(prev => (prev + 1) % filteredQueries.length); return }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(prev => (prev - 1 + filteredQueries.length) % filteredQueries.length); return }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); selectCommand(filteredQueries[selectedIndex]); return }
        if (e.key === 'Escape') { e.preventDefault(); setShowSlashMenu(false); return }
      } else if (e.key === 'Enter') { handleSubmit() }
    }

    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node) && inputRef.current && !inputRef.current.contains(e.target as Node)) setShowSlashMenu(false)
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
      <div className="px-3 py-2 shrink-0 relative">
        {showSlashMenu && filteredQueries.length > 0 && (
          <div ref={menuRef} className="absolute bottom-full left-3 right-3 mb-1 bg-terminal-card border border-terminal-border rounded-lg shadow-lg overflow-hidden z-10" role="listbox" aria-label="Quick commands">
            <div className="px-2 py-1.5 border-b border-terminal-border/50 flex items-center gap-1.5">
              <Slash className="w-3 h-3 text-accent-ai" /><span className="text-[11px] text-gray-500 uppercase tracking-wider">Quick Commands</span>
            </div>
            <div className="max-h-48 overflow-y-auto py-1">
              {filteredQueries.map((q, i) => (
                <button key={i} onClick={() => selectCommand(q)} onMouseEnter={() => setSelectedIndex(i)} role="option" aria-selected={i === selectedIndex} className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center gap-2 ${i === selectedIndex ? 'bg-accent-primary/10 text-gray-100' : 'text-gray-400 hover:bg-terminal-elevated hover:text-gray-200'}`}>
                  <span className="text-accent-ai font-mono text-[11px] shrink-0" aria-hidden="true">/</span>{q}
                </button>
              ))}
            </div>
            <div className="px-2 py-1 border-t border-terminal-border/50">
              <span className="text-[9px] text-gray-600"><kbd className="px-1 py-0.5 bg-terminal-elevated rounded text-[8px] text-gray-500">↑↓</kbd> navigate<span className="mx-1.5">·</span><kbd className="px-1 py-0.5 bg-terminal-elevated rounded text-[8px] text-gray-500">Enter</kbd> select<span className="mx-1.5">·</span><kbd className="px-1 py-0.5 bg-terminal-elevated rounded text-[8px] text-gray-500">Esc</kbd> close</span>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 bg-terminal-card border border-terminal-border rounded-lg px-4 py-4 focus-within:border-[#145D70] transition-colors">
          <label htmlFor={inputId} className="sr-only">Ask about your RFQ performance</label>
          <input ref={inputRef} id={inputId} type="text" value={localChatInput} onChange={(e) => handleChange(e.target.value)} onKeyDown={handleKeyDown} placeholder="Ask about your RFQ performance..." className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 focus:outline-none" disabled={vm.isLoading} />
          <button onClick={handleSubmit} disabled={!localChatInput.trim() || vm.isLoading} className="p-1.5 rounded-md bg-[#145D70] hover:bg-[#1a7a91] disabled:opacity-30 transition-colors" aria-label="Send message"><ArrowUp className="w-4 h-4 text-white" strokeWidth={1.5} /></button>
        </div>
        <p className="text-[11px] text-gray-600 mt-1 text-center">AI-powered analysis of your RFQ data</p>
      </div>
    )
  }

  // ── Inline: ChatPanel ──
  function ChatPanel() {
    return (
      <section className="flex flex-col h-full" aria-label="AI chat insights">
        <PanelHeader title="AI Insights" icon={<Sparkles className="w-3.5 h-3.5" />}>
          <span className="text-xs text-accent-ai font-mono">Claude</span>
          <button onClick={vm.toggleChatExpanded} className="p-1 rounded hover:bg-terminal-card text-gray-500 hover:text-gray-300 transition-colors cursor-pointer" aria-label={vm.chatExpanded ? 'Collapse chat panel' : 'Expand chat panel'}>
            {vm.chatExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </PanelHeader>
        <div ref={chatScrollContainerRef} className={`flex-1 overflow-y-auto py-2 min-h-0 ${vm.chatExpanded ? 'px-6' : 'px-3'}`}>
          <div className={`space-y-3 ${vm.chatExpanded ? 'max-w-2xl mx-auto' : ''}`}>
            {vm.messages.map(msg => <ChatMessageItem key={msg.id} message={msg} persona={vm.persona} chatExpanded={vm.chatExpanded} activeSimulation={vm.activeSimulation} onSendMessage={handleChatSendMessage} onSetCitation={vm.handleSetCitation} onSetLostRfqsPanel={vm.handleSetLostRfqsPanel} onExportCsv={handleExportSections} />)}
            {vm.isLoading && (
              <div className="animate-slide-up" aria-live="polite" aria-label="AI is analyzing">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#2c5c6e] flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                  <div className="bg-terminal-card/50 border border-terminal-border rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan opacity-70" style={{ animation: 'rfq-thinking 1.2s ease-in-out infinite', animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan opacity-70" style={{ animation: 'rfq-thinking 1.2s ease-in-out infinite', animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan opacity-70" style={{ animation: 'rfq-thinking 1.2s ease-in-out infinite', animationDelay: '300ms' }} />
                      </div>
                      {vm.streamingStep && (
                        <span className="text-xs text-gray-500 font-mono animate-pulse">{vm.streamingStep}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} style={{ height: '1px' }} />
          </div>
        </div>
        <div className={vm.chatExpanded ? 'max-w-2xl mx-auto w-full' : ''}><ChatInput /></div>
      </section>
    )
  }

  // ── Inline: CitationPanelInner ──
  function CitationPanelInner({ citation, content, onClose }: { citation: CitationBO; content?: CitationContentBO; onClose: () => void }) {
    return (
      <>
        <div className="flex items-center justify-between px-4 py-2 border-b border-terminal-border shrink-0">
          <div className="flex items-center gap-2"><span className="text-accent-cyan"><Database className="w-3.5 h-3.5" /></span><h2 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">{citation.source}</h2></div>
          <button onClick={onClose} className="p-1 rounded hover:bg-terminal-card text-gray-500 hover:text-gray-300 transition-colors" aria-label="Close citation panel"><X size={13} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full"><span className="text-accent-cyan font-mono text-[10px] font-semibold">[{citation.id}]</span><span className="text-[10px] text-gray-300">{citation.detail}</span></div>
            {content?.freshnessIndicator && <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-terminal-card border border-terminal-border/50 rounded-full"><div className={`w-1.5 h-1.5 rounded-full ${freshnessColors[content.freshnessIndicator.status]}`} /><span className="text-[9px] text-gray-400">{content.freshnessIndicator.label}</span></div>}
          </div>
          {content ? (
            <>
              <div><h4 className="text-sm font-semibold text-gray-200 mb-1.5">{content.title}</h4><p className="text-[11px] text-gray-400 leading-relaxed">{content.description}</p></div>
              {content.query && (
                <div>
                  <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-1.5"><Code className="w-3 h-3 text-accent-ai" /><span className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">Data Extraction</span></div><span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-accent-ai/10 text-accent-ai">{content.query.language}</span></div>
                  <pre className="bg-terminal-bg rounded-lg p-3 border border-terminal-border/50 overflow-x-auto"><code className="text-[10px] font-mono text-gray-300 leading-relaxed whitespace-pre">{content.query.code}</code></pre>
                </div>
              )}
              {content.dataPoints && content.dataPoints.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2"><BarChart3 className="w-3 h-3 text-accent-ai" /><span className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">Key Data Points</span></div>
                  <div className="grid grid-cols-2 gap-2">{content.dataPoints.map((dp, i) => <div key={i} className="bg-terminal-card rounded-lg p-2.5 border border-terminal-border/50"><p className="text-[9px] text-gray-500 uppercase tracking-wider">{dp.label}</p><p className="text-sm font-mono font-semibold text-gray-200 mt-0.5">{dp.value}</p></div>)}</div>
                </div>
              )}
              {content.formula && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2"><Calculator className="w-3 h-3 text-accent-ai" /><span className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">{content.formula.label}</span></div>
                  <div className="bg-terminal-card/50 rounded-lg p-3 border border-terminal-border/50">
                    <p className="font-mono text-xs text-gray-200 mb-2">{content.formula.expression}</p>
                    {content.formula.variables && content.formula.variables.length > 0 && <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-terminal-border/30 pt-2">{content.formula.variables.map((v, i) => <div key={i} className="flex items-center gap-1.5"><span className="text-[9px] text-gray-500">{v.name}:</span><span className="text-[10px] font-mono font-semibold text-accent-cyan">{v.value}</span></div>)}</div>}
                  </div>
                </div>
              )}
              {content.table && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2"><FileText className="w-3 h-3 text-accent-ai" /><span className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider">Raw Data Preview</span></div>
                  <div className="overflow-x-auto border border-terminal-border/50 rounded-lg">
                    <table className="w-full text-[10px]">
                      <thead><tr className="bg-terminal-card/50">{content.table.headers.map((h, i) => <th key={i} className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">{h}</th>)}</tr></thead>
                      <tbody>{content.table.rows.map((row, i) => { const isHighlighted = content.highlightRows?.includes(i); return <tr key={i} className={`border-b border-terminal-border/30 transition-colors ${isHighlighted ? 'bg-accent-cyan/5 border-l-2 border-l-accent-cyan' : 'hover:bg-terminal-card/30'}`}>{row.map((cell, j) => <td key={j} className={`px-3 py-1.5 font-mono ${isHighlighted ? 'text-gray-200' : 'text-gray-300'}`}>{cell}</td>)}</tr> })}</tbody>
                    </table>
                  </div>
                </div>
              )}
              {content.methodology && <div className="bg-terminal-card/50 rounded-lg p-3 border border-terminal-border/50"><p className="text-[9px] text-gray-500 uppercase tracking-wider mb-1">Methodology</p><p className="text-[10px] text-gray-400 leading-relaxed">{content.methodology}</p></div>}
              {content.lastUpdated && <div className="flex items-center gap-1.5 text-[9px] text-gray-600"><Clock className="w-2.5 h-2.5" /><span>Last updated: {content.lastUpdated}</span></div>}
            </>
          ) : (
            <div><h4 className="text-sm font-semibold text-gray-200 mb-1.5">{citation.source}</h4><p className="text-[11px] text-gray-400 leading-relaxed">{citation.detail}</p>{citation.excerpt && <blockquote className="mt-3 pl-3 border-l-2 border-accent-cyan/30"><p className="text-[11px] text-gray-300 italic leading-relaxed">&ldquo;{citation.excerpt}&rdquo;</p></blockquote>}</div>
          )}
        </div>
        <div className="px-4 py-2.5 border-t border-terminal-border shrink-0 flex items-center justify-between">
          <span className="text-[9px] text-gray-600">Source [{citation.id}] · {citation.source}</span>
          <button onClick={onClose} className="px-3 py-1 text-[10px] text-gray-400 bg-terminal-card border border-terminal-border rounded hover:text-gray-200 hover:border-gray-500 transition-colors">Close</button>
        </div>
      </>
    )
  }

  // ── Inline: CitationPanel ──
  function CitationPanel({ inline = false }: { inline?: boolean }) {
    const citation = vm.activeCitation
    if (!citation) return null
    const content = citation.fullContent
    const onClose = () => vm.handleSetCitation(null)

    if (inline) {
      return <div className="h-full w-[520px] bg-terminal-panel border-l border-terminal-border flex flex-col shrink-0"><CitationPanelInner citation={citation} content={content} onClose={onClose} /></div>
    }
    return (
      <>
        <div className="fixed inset-0 bg-black/40 z-40 transition-opacity" onClick={onClose} aria-hidden="true" />
        <aside className="fixed top-0 right-0 h-full w-[420px] bg-terminal-panel border-l border-terminal-border z-50 flex flex-col shadow-2xl animate-slide-in-right" role="dialog" aria-label="Citation details">
          <CitationPanelInner citation={citation} content={content} onClose={onClose} />
        </aside>
      </>
    )
  }

  // ── Inline: LostRfqsPanel ──
  function LostRfqsPanel({ inline = false }: { inline?: boolean }) {
    if (!vm.lostRfqsPanelOpen) return null
    const onClose = () => vm.handleSetLostRfqsPanel(false)

    function PanelInner() {
      return (
        <>
          <div className="flex items-center justify-between px-4 py-2 border-b border-terminal-border shrink-0">
            <div className="flex items-center gap-2"><span className="text-accent-cyan"><Table2 className="w-3.5 h-3.5" /></span><h2 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">Lost RFQs</h2></div>
            <button onClick={onClose} className="p-1 rounded hover:bg-terminal-card text-gray-500 hover:text-gray-300 transition-colors" aria-label="Close lost RFQs panel"><X size={13} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 min-h-0">
            <div className="overflow-x-auto border border-terminal-border/50 rounded-lg">
              <table className="w-full text-[10px]">
                <thead><tr className="bg-terminal-card/50">
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">Date</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">Security</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">Notional</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">Spread</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">vs Mkt</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-500 uppercase tracking-wider border-b border-terminal-border/50">Venue</th>
                </tr></thead>
                <tbody>
                  {vm.lostRfqTrades.map(trade => (
                    <tr key={trade.tradeId} className="border-b border-terminal-border/30 hover:bg-terminal-card/30 transition-colors">
                      <td className="px-3 py-1.5 font-mono text-gray-400">{new Date(trade.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                      <td className="px-3 py-1.5 text-gray-300 truncate max-w-[120px]">{trade.security}</td>
                      <td className="px-3 py-1.5 font-mono text-gray-300">{formatLostNotional(trade.notional)}</td>
                      <td className="px-3 py-1.5 font-mono text-gray-300">{trade.spread.toFixed(1)}</td>
                      <td className={`px-3 py-1.5 font-mono ${trade.spreadVsMarket > 0 ? 'text-accent-loss' : 'text-accent-profit'}`}>{trade.spreadVsMarket > 0 ? '+' : ''}{trade.spreadVsMarket.toFixed(2)}</td>
                      <td className="px-3 py-1.5 font-mono text-gray-500">{trade.venue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="px-4 py-2.5 border-t border-terminal-border shrink-0 flex items-center justify-between">
            <span className="text-[9px] text-gray-600">{vm.lostRfqTrades.length} lost RFQs</span>
            <button onClick={onClose} className="px-3 py-1 text-[10px] text-gray-400 bg-terminal-card border border-terminal-border rounded hover:text-gray-200 hover:border-gray-500 transition-colors">Close</button>
          </div>
        </>
      )
    }

    if (inline) {
      return <div className="h-full w-[560px] bg-terminal-panel border-l border-terminal-border flex flex-col shrink-0"><PanelInner /></div>
    }
    return (
      <>
        <div className="fixed inset-0 bg-black/40 z-40 transition-opacity" onClick={onClose} aria-hidden="true" />
        <aside className="fixed top-0 right-0 h-full w-[420px] bg-terminal-panel border-l border-terminal-border z-50 flex flex-col shadow-2xl animate-slide-in-right" role="dialog" aria-label="Lost RFQs details">
          <PanelInner />
        </aside>
      </>
    )
  }

  // ── Inline: SimulationDropdown ──
  function SimulationDropdown() {
    const [open, setOpen] = useState(false)
    const simDropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      function handleClickOutside(e: MouseEvent) { if (simDropdownRef.current && !simDropdownRef.current.contains(e.target as Node)) setOpen(false) }
      if (open) document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [open])

    return (
      <div className="relative" ref={simDropdownRef}>
        <button onClick={() => setOpen(prev => !prev)} className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md hover:bg-terminal-card border border-transparent hover:border-terminal-border transition-all duration-200 cursor-pointer" aria-expanded={open} aria-haspopup="listbox">
          <FlaskConical size={11} className={`${vm.activeSimulation !== 'default' ? 'text-accent-ai' : 'text-gray-500'}`} />
          <span className={`font-medium ${vm.activeSimulation !== 'default' ? 'text-accent-ai' : 'text-gray-400'}`}>
            {vm.activeSimulation === 'default' ? 'Default' : (vm.activeSim ? vm.activeSim.label : 'Simulation')}
          </span>
          <ChevronDown size={10} className={`text-gray-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="absolute left-0 top-full mt-1.5 w-72 rounded-lg border border-terminal-border bg-terminal-panel shadow-xl z-50 overflow-hidden" role="listbox">
            <button onClick={() => { vm.handleSetSimulation('default'); setOpen(false) }} role="option" aria-selected={vm.activeSimulation === 'default'} className={`flex items-center gap-2.5 w-full px-4 py-2.5 text-sm transition-colors cursor-pointer ${vm.activeSimulation === 'default' ? 'text-accent-ai bg-accent-ai/10' : 'text-gray-400 hover:text-gray-200 hover:bg-terminal-card'}`}>
              {vm.activeSimulation === 'default' && <Check size={13} className="text-accent-ai shrink-0" />}<span className={vm.activeSimulation === 'default' ? '' : 'ml-[21px]'}>Default</span>
            </button>
            <div className="border-t border-terminal-border" />
            {vm.simulations.map(sim => (
              <button key={sim.id} onClick={() => { vm.handleSetSimulation(sim.id); setOpen(false) }} role="option" aria-selected={vm.activeSimulation === sim.id} className={`flex items-start gap-2.5 w-full px-4 py-2.5 text-left transition-colors cursor-pointer ${vm.activeSimulation === sim.id ? 'text-accent-ai bg-accent-ai/10' : 'text-gray-400 hover:text-gray-200 hover:bg-terminal-card'}`}>
                {vm.activeSimulation === sim.id ? <Check size={13} className="text-accent-ai shrink-0 mt-0.5" /> : <div className="w-[13px] shrink-0" />}
                <div className="flex flex-col min-w-0"><span className="text-sm font-medium truncate">{sim.label}</span><span className="text-[10px] text-gray-500 mt-0.5">{sim.timeRange}</span></div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Main Render ──
  return (
    <div className="flex flex-col h-screen bg-terminal-bg overflow-hidden relative">
      {/* Consolidated initial loader overlay */}
      {vm.isInitialLoading && (
        <div
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-terminal-bg/95 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          aria-label="Loading dashboard data"
        >
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-terminal-border" />
              <div className="absolute inset-0 rounded-full border-2 border-t-accent-cyan border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-sm font-medium text-gray-300 tracking-wide">Loading RFQ Intelligence</span>
              <span className="text-xs text-gray-500 font-mono">Fetching market data &amp; trade blotter…</span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${vm.metricsLoading ? 'bg-accent-warning animate-pulse' : 'bg-accent-profit'}`} aria-hidden="true" />
                <span className="text-[10px] font-mono text-gray-500">Performance metrics</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${vm.tradesLoading ? 'bg-accent-warning animate-pulse' : 'bg-accent-profit'}`} aria-hidden="true" />
                <span className="text-[10px] font-mono text-gray-500">Trade blotter</span>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-terminal-border bg-terminal-panel shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={vm.handleLogout} className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer" aria-label="Return to persona selection">
            <img src={DatabricksFav} alt="" className="h-5 w-5" />
            <h1 className="text-sm font-semibold tracking-wide text-gray-200">RFQ INTELLIGENCE AGENT</h1>
          </button>
          <span className="text-xs text-gray-500 font-mono">FICC &amp; Equities</span>
          <span className="text-gray-600" aria-hidden="true">|</span>
          <SimulationDropdown />
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-500 font-mono">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
          <span className="text-gray-600" aria-hidden="true">|</span>
          <span className="text-gray-500 font-mono">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="text-gray-600" aria-hidden="true">|</span>
          <div className="relative" ref={vm.dropdownRef}>
            <button onClick={() => vm.setDropdownOpen(prev => !prev)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-terminal-card border border-transparent hover:border-terminal-border transition-all duration-200 cursor-pointer" aria-expanded={vm.dropdownOpen} aria-haspopup="true" aria-label="User menu">
              <img src={vm.avatarUrl} alt={vm.userName} className="w-7 h-7 rounded-full object-cover shrink-0" />
              <div className="flex flex-col items-start">
                <span className="text-gray-200 font-medium leading-tight">{vm.userName}</span>
                <span className="text-[10px] text-gray-500 leading-tight">{vm.personaLabel}</span>
              </div>
              <ChevronDown size={12} className={`text-gray-500 transition-transform duration-200 ${vm.dropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {vm.dropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 rounded-lg border border-terminal-border bg-terminal-panel shadow-xl z-50 overflow-hidden" role="menu">
                <div className="px-4 py-3 border-b border-terminal-border">
                  <div className="flex items-center gap-3">
                    <img src={vm.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                    <div className="flex flex-col"><span className="text-sm text-gray-200 font-medium">{vm.userName}</span><span className="text-[11px] text-gray-500">{vm.personaLabel}</span></div>
                  </div>
                </div>
                <button onClick={() => { vm.setDropdownOpen(false); vm.handleLogout() }} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-400 hover:text-gray-200 hover:bg-terminal-card transition-colors cursor-pointer" role="menuitem">
                  <LogOut size={14} /><span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 overflow-hidden min-h-0">
        {vm.chatExpanded ? (
          <div className="flex h-full overflow-hidden">
            <div className="flex-1 bg-terminal-panel overflow-hidden"><ChatPanel /></div>
            <CitationPanel inline />
            <LostRfqsPanel inline />
          </div>
        ) : (
          <div className="h-full grid gap-px bg-terminal-border overflow-hidden grid-cols-[1fr_400px] grid-rows-[48%_52%]">
            <div className="bg-terminal-panel overflow-hidden"><MetricsPanel /></div>
            <div className="bg-terminal-panel overflow-hidden row-span-2"><ChatPanel /></div>
            <div className="bg-terminal-panel overflow-hidden"><BlotterPanel /></div>
          </div>
        )}
      </main>

      {/* Overlay panels for non-expanded mode */}
      {!vm.chatExpanded && (
        <>
          <CitationPanel />
          <LostRfqsPanel />
        </>
      )}
    </div>
  )
}
