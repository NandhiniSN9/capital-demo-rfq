import { useState, useRef, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import secureLocalStorage from 'react-secure-storage'
import { serviceProvider } from '@/services/ServiceProvider.ts'
import { ServiceResultStatusENUM } from '@/types/service/ServiceResultBO.ts'
import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'
import type { FilterStateBO } from '@/types/filters/FilterBO.ts'
import type { ChatMessageBO, ChatActionBO, CitationBO, SectionIconENUM } from '@/types/chat/ChatBO.ts'
import type { TradeBO } from '@/types/trade/TradeBO.ts'
import type { MetricCardDataBO, WinRateTrendPointBO, ScatterDataPointBO } from '@/types/metrics/MetricsBO.ts'
import type { SimulationDefinitionBO } from '@/types/simulation/SimulationBO.ts'
import type { TradeBlotterRequestDTO } from '@/services/tradeservice/types/TradeBlotterRequestDTO.ts'
import type { TradeBlotterResponseDTO } from '@/services/tradeservice/types/TradeBlotterResponseDTO.ts'
import { PERSONA_LABELS, PERSONA_API_VALUES } from '@/types/filters/FilterBO.ts'
import { exportBlackRockLostRfqsCsv } from '@/helpers/utilities/csvExport.ts'

// ── Converts numeric confidence score to enum ──
function resolveConfidence(score: number): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (score >= 80) return 'HIGH'
  if (score >= 60) return 'MEDIUM'
  return 'LOW'
}

// ── Strips leading emoji from recommendation strings ──
function stripEmoji(text: string): string {
  return text.replace(/^[\u{1F300}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F1FF}\u{1F200}-\u{1F2FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2705}\u{26A0}\u{1F534}\u{1F4CB}\s]*/u, '').trim()
}

const PERSONA_USERNAMES: Record<string, string> = {
  CREDIT_TRADER_SELL: 'Sarah Chen',
  SALES_TRADER_SELL: 'James Rivera',
  PORTFOLIO_MANAGER_BUY: 'Priya Kapoor',
  TRADER_BUY: 'Michael Osei',
}

const PERSONA_TRADER_IDS: Record<string, string> = {
  CREDIT_TRADER_SELL: 'TRD_CHEN',
  SALES_TRADER_SELL: 'TRD_SMITH',
  PORTFOLIO_MANAGER_BUY: 'TRD_JONES',
  TRADER_BUY: 'TRD_PATEL',
}

const PERSONA_AVATARS: Record<string, string> = {
  CREDIT_TRADER_SELL: 'https://randomuser.me/api/portraits/women/44.jpg',
  SALES_TRADER_SELL: 'https://randomuser.me/api/portraits/men/32.jpg',
  PORTFOLIO_MANAGER_BUY: 'https://randomuser.me/api/portraits/women/65.jpg',
  TRADER_BUY: 'https://randomuser.me/api/portraits/men/52.jpg',
}

// Map trader IDs (from DB) to display names
const TRADER_ID_TO_NAME: Record<string, string> = {
  'TRD_CHEN': 'Sarah Chen',
  'TRD_SMITH': 'James Rivera',
  'TRD_JONES': 'Priya Kapoor',
  'TRD_PATEL': 'Michael Osei',
}

/** Replace all trader IDs with friendly names in a string (case-insensitive). */
function replaceTraderIds(text: string): string {
  let result = text
  for (const [id, name] of Object.entries(TRADER_ID_TO_NAME)) {
    result = result.replace(new RegExp(id, 'gi'), name)
  }
  return result
}

const initialFilters: FilterStateBO = {
  dateRange: { start: '', end: '' },
  assetClasses: [],
  sides: [],
  statuses: [],
  venues: [],
  counterparties: [],
  searchQuery: '',
}

function makeInitialBlotterRequest(traderId: string): TradeBlotterRequestDTO {
  return {
    trader_id: traderId,
    search: '',
    filters: { status: [], asset_class: [] },
    sort: { field: 'time', direction: 'desc' },
  }
}

function deriveActions(content: string, panels?: Array<{ label: string; columns?: string[]; rows?: string[][] }>, lostCount?: number): ChatActionBO[] {
  const actions: ChatActionBO[] = []
  const lowerContent = content.toLowerCase()
  const hasData = panels?.some(p => p.columns?.length && p.rows?.length)

  // Show "View All Lost RFQs" only when there's actual lost trade data
  if (lostCount && lostCount > 0 && (lowerContent.includes('lost') || lowerContent.includes('loss') || lowerContent.includes('losing'))) {
    actions.push({ id: 'view-lost-rfqs', label: 'View All Lost RFQs', type: 'panel', icon: 'table' })
  }

  // Show "Export to Excel" when there's tabular data in panels
  if (hasData) {
    actions.push({ id: 'export-excel', label: 'Export to Excel', type: 'export', icon: 'download' })
  }

  // Show "Show Calculation Details" when response has formula/calculation content
  if (lowerContent.includes('formula') || lowerContent.includes('calculation') || lowerContent.includes('computed') || lowerContent.includes('win_rate') || lowerContent.includes('spread_vs_market') || lowerContent.includes('pnl_per_rfq')) {
    actions.push({ id: 'show-calcs', label: 'Show Calculation Details', type: 'expand', icon: 'calculator', expandContent: 'Formulas applied: win_rate = won / total, spread_vs_market = quoted_spread − trace_benchmark, pnl_per_rfq = total_pnl / total_rfqs, execution_quality = 1 − |spread_vs_market| / trace_benchmark' })
  }

  return actions
}

export function useDashboardScreenVM(persona: PersonaTypeENUM, onLogout: () => void) {
  // ── App-level state ──
  const [filters, setFilters] = useState<FilterStateBO>(initialFilters)
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null)
  const [highlightedTradeId, setHighlightedTradeId] = useState<string | null>(null)
  const [activeCitation, setActiveCitation] = useState<CitationBO | null>(null)
  const [chatExpanded, setChatExpanded] = useState(false)
  const [lostRfqsPanelOpen, setLostRfqsPanelOpen] = useState(false)
  const [activeSimulation, setActiveSimulation] = useState<string>('default')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  // ── Session state ──
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [pollingConversationId, setPollingConversationId] = useState<string | null>(null)

  // ── Blotter request state ──
  const [blotterRequest, setBlotterRequest] = useState<TradeBlotterRequestDTO>(() => makeInitialBlotterRequest(PERSONA_TRADER_IDS[persona] || 'TRD_CHEN'))
  const [blotterData, setBlotterData] = useState<TradeBlotterResponseDTO | null>(null)

  // ── Data state (loaded from services) ──
  const [trades, setTrades] = useState<TradeBO[]>([])
  const [allTrades, setAllTrades] = useState<TradeBO[]>([])
  const [dashboardMetrics, setDashboardMetrics] = useState<MetricCardDataBO[]>([])
  const [winRateTrend, setWinRateTrend] = useState<WinRateTrendPointBO[]>([])
  const [scatterData, setScatterData] = useState<ScatterDataPointBO[]>([])
  const [simulations, setSimulations] = useState<SimulationDefinitionBO[]>([])
  const [simulationQuestions, setSimulationQuestions] = useState<string[]>([])
  const [lostRfqTrades, setLostRfqTrades] = useState<TradeBO[]>([])

  // ── Loading & error states ──
  const [tradesLoading, setTradesLoading] = useState(true)
  const [blotterRefreshing, setBlotterRefreshing] = useState(false)
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [tradesError, setTradesError] = useState<string | null>(null)
  const [metricsError, setMetricsError] = useState<string | null>(null)

  // ── Chat state ──
  const [messages, setMessages] = useState<ChatMessageBO[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [streamingStep, setStreamingStep] = useState<string | null>(null)

  // ── Refs ──
  const dropdownRef = useRef<HTMLDivElement>(null)
  const briefingLoadedForPersona = useRef<string | null>(null)
  const prevSimulation = useRef<string | null>(null)
  const isRestoringSession = useRef(false)
  const isPageRefresh = useRef(false)
  const streamAbortRef = useRef<AbortController | null>(null)

  // ── Services ──
  const tradeService = serviceProvider.tradeService
  const metricsService = serviceProvider.metricsService
  const chatService = serviceProvider.chatService
  const simulationService = serviceProvider.simulationService

  // ── Derived data ──
  const personaLabel = PERSONA_LABELS[persona]
  const userName = PERSONA_USERNAMES[persona]
  const avatarUrl = PERSONA_AVATARS[persona]
  const traderId = PERSONA_TRADER_IDS[persona] || 'TRD_CHEN'
  const initialBlotterRequest = makeInitialBlotterRequest(traderId)
  const activeSim = simulations.find(s => s.id === activeSimulation) || null

  // ── Poll conversation response using tanstack useQuery ──
  const pollQuery = useQuery({
    queryKey: ['pollConversation', pollingConversationId],
    queryFn: async () => {
      if (!pollingConversationId) return null
      const result = await chatService.pollConversation(pollingConversationId)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data) {
        return result.data
      }
      return null
    },
    enabled: !!pollingConversationId,
    refetchInterval: 10000,
    refetchOnWindowFocus: false,
  })

  // ── Effect: bind response when poll completes ──
  useEffect(() => {
    if (!pollQuery.data || pollQuery.data.response_status?.toLowerCase() !== 'completed') return

    const data = pollQuery.data

    // Support both API shapes: actual API returns payload under response_message, legacy uses response_payload
    const rawPayload = data.response_message ?? data.response_payload
    if (rawPayload) {
      const payload = rawPayload
      const aiMsg: ChatMessageBO = {
        id: data.conversation_id,
        role: 'assistant',
        content: replaceTraderIds(payload.response_message),
        timestamp: data.timestamp,
        confidence: resolveConfidence(payload.confidence),
        isBriefing: false,
        sections: payload.panels?.map(p => ({
          title: p.label,
          content: p.description ?? '',
          icon: p.icon as SectionIconENUM | undefined,
          table: p.columns?.length ? { headers: p.columns, rows: p.rows } : undefined,
        })),
        recommendations: payload.recommendations?.map(r => replaceTraderIds(stripEmoji(r))),
        recommendedQuestions: payload.recommended_questions?.map(q => replaceTraderIds(q)),
        actions: deriveActions(payload.response_message, payload.panels, lostRfqTrades.length),
        citations: payload.sources?.map(s => ({
          id: s.id,
          source: s.title,
          detail: s.description,
          category: s.type,
          page: s.latency,
          excerpt: s.key_data_points?.[0] ? `${s.key_data_points[0].label}: ${s.key_data_points[0].value}` : undefined,
          fullContent: {
            title: s.title,
            description: s.description,
            dataPoints: s.key_data_points,
            query: { language: s.data_extraction.language.toUpperCase() as 'SQL' | 'FILTER' | 'FORMULA', code: s.data_extraction.query },
            table: s.raw_data?.columns?.length ? { headers: s.raw_data.columns, rows: s.raw_data.rows } : undefined,
            methodology: s.methodology,
            lastUpdated: s.last_updated,
          },
        })),
      }
      setMessages(prev => [...prev, aiMsg])
    }

    setPollingConversationId(null)
    setIsLoading(false)
  }, [pollQuery.data])

  // ── Load performance overview (KPIs + graphs) ──
  const loadPerformance = useCallback(async (traderId: string) => {
    setMetricsLoading(true)
    setMetricsError(null)
    try {
      const result = await metricsService.getPerformanceOverview(traderId)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data && result.data.status === 'success') {
        setDashboardMetrics(result.data.metrics as MetricCardDataBO[])
        setWinRateTrend(result.data.winRateTrend as WinRateTrendPointBO[])
        setScatterData(result.data.scatterData as ScatterDataPointBO[])
      } else {
        setMetricsError(result.message)
      }
    } catch (error) {
      console.error('ViewModel: Unexpected error in loadPerformance', { error })
      setMetricsError('An unexpected error occurred loading performance.')
    } finally {
      setMetricsLoading(false)
    }
  }, [metricsService])

  // ── Load trade blotter ──
  const loadTradeBlotter = useCallback(async (request: TradeBlotterRequestDTO, isInitial = false) => {
    if (isInitial) setTradesLoading(true)
    else setBlotterRefreshing(true)
    setTradesError(null)
    try {
      const result = await tradeService.searchTradeBlotter(request)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data && result.data.status === 'success') {
        setBlotterData(result.data)
        // Derive lost RFQ trades from blotter data
        const lost = result.data.trades
          .filter(t => t.status.toLowerCase() === 'lost')
          .map(t => ({
            tradeId: t.rfq_id,
            rfqId: t.rfq_id,
            timestamp: t.time,
            security: t.security.bond_display,
            cusip: t.security.bond_id,
            assetClass: t.security.asset_class as TradeBO['assetClass'],
            side: t.side as TradeBO['side'],
            quantity: 0,
            notional: t.notional.value,
            price: 0,
            yield: 0,
            spread: t.spread,
            spreadVsMarket: t.vs_mkt.value,
            counterparty: t.counterparty.name,
            venue: t.venue as TradeBO['venue'],
            trader: '',
            status: 'LOST' as TradeBO['status'],
            pnl: t.pnl.value,
            responseTimeMs: 0,
            competitorsInRFQ: 0,
            tradeOutcomeScore: 0,
          } satisfies TradeBO))
        setLostRfqTrades(lost)
      } else {
        setTradesError(result.message)
      }
    } catch (error) {
      console.error('ViewModel: Unexpected error in loadTradeBlotter', { error })
      setTradesError('An unexpected error occurred loading trade blotter.')
    } finally {
      if (isInitial) setTradesLoading(false)
      else setBlotterRefreshing(false)
    }
  }, [tradeService])

  // ── Blotter: toggle sort on time column ──
  const handleBlotterSort = useCallback(() => {
    setBlotterRequest(prev => {
      const currentDir = prev.sort?.direction ?? 'desc'
      const newDir = currentDir === 'desc' ? 'asc' : 'desc'
      const updated = { ...prev, sort: { field: 'time', direction: newDir as 'asc' | 'desc' } }
      loadTradeBlotter(updated)
      return updated
    })
  }, [loadTradeBlotter])

  // ── Blotter: toggle status filter ──
  const handleBlotterStatusFilter = useCallback((status: string) => {
    setBlotterRequest(prev => {
      const current = prev.filters?.status ?? []
      const updated = current.includes(status)
        ? current.filter(s => s !== status)
        : [...current, status]
      const newReq = { ...prev, filters: { ...prev.filters, status: updated } }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  // ── Blotter: toggle asset class filter ──
  const handleBlotterAssetFilter = useCallback((assetClass: string) => {
    setBlotterRequest(prev => {
      const current = prev.filters?.asset_class ?? []
      const updated = current.includes(assetClass)
        ? current.filter(a => a !== assetClass)
        : [...current, assetClass]
      const newReq = { ...prev, filters: { ...prev.filters, asset_class: updated } }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  // ── Blotter: search onChange ──
  const handleBlotterSearch = useCallback((searchText: string) => {
    setBlotterRequest(prev => {
      const newReq = { ...prev, search: searchText }
      loadTradeBlotter(newReq)
      return newReq
    })
  }, [loadTradeBlotter])

  // ── Blotter: clear all filters ──
  const handleBlotterClearFilters = useCallback(() => {
    const resetReq = makeInitialBlotterRequest(traderId)
    setBlotterRequest(resetReq)
    loadTradeBlotter(resetReq)
  }, [loadTradeBlotter, traderId])

  // ── Restore session conversations on page refresh ──
  const restoreSession = useCallback(async (existingSessionId: string) => {
    try {
      isRestoringSession.current = true
      const result = await chatService.getConversationsBySession(existingSessionId)

      if (result.statusCode === ServiceResultStatusENUM.OK && result.data && result.data.status === 'success') {
        setSessionId(result.data.session_id)
        // Re-persist to ensure localStorage is in sync with the restored session
        secureLocalStorage.setItem('session_id', result.data.session_id)

        const restoredMessages: ChatMessageBO[] = result.data.conversations
          .filter(conv => conv.response_status === 'Completed' && (conv.response_message ?? conv.response_payload))
          .map((conv, idx) => {
            const payload = (conv.response_message ?? conv.response_payload)!
            return {
              id: conv.conversation_id,
              role: 'assistant' as const,
              content: replaceTraderIds(payload.response_message),
              timestamp: conv.timestamp,
              confidence: resolveConfidence(payload.confidence),
              isBriefing: idx === 0,
              sections: payload.panels?.map(p => ({
                title: p.label,
                content: p.description ?? '',
                icon: p.icon as SectionIconENUM | undefined,
                table: p.columns?.length ? { headers: p.columns, rows: p.rows } : undefined,
              })),
              recommendations: payload.recommendations?.map(r => replaceTraderIds(stripEmoji(r))),
              recommendedQuestions: payload.recommended_questions?.map(q => replaceTraderIds(q)),
              actions: deriveActions(payload.response_message, payload.panels, lostRfqTrades.length),
              citations: payload.sources?.map(s => ({
                id: s.id,
                source: s.title,
                detail: s.description,
                category: s.type,
                page: s.latency,
                excerpt: s.key_data_points?.[0] ? `${s.key_data_points[0].label}: ${s.key_data_points[0].value}` : undefined,
                fullContent: {
                  title: s.title,
                  description: s.description,
                  dataPoints: s.key_data_points,
                  query: { language: s.data_extraction.language.toUpperCase() as 'SQL' | 'FILTER' | 'FORMULA', code: s.data_extraction.query },
                  table: s.raw_data?.columns?.length ? { headers: s.raw_data.columns, rows: s.raw_data.rows } : undefined,
                  methodology: s.methodology,
                  lastUpdated: s.last_updated,
                },
              })),
            }
          })

        if (restoredMessages.length > 0) {
          setMessages(restoredMessages)
        }

        const lastConv = result.data.conversations[result.data.conversations.length - 1]
        if (lastConv) {
          setConversationId(lastConv.conversation_id)
          secureLocalStorage.setItem('conversation_id', lastConv.conversation_id)
        }
        
        // Mark that we've loaded a briefing for this persona/simulation
        briefingLoadedForPersona.current = persona
        prevSimulation.current = activeSimulation
      }
    } catch (error) {
      console.error('ViewModel: Unexpected error in restoreSession', { error })
    } finally {
      isRestoringSession.current = false
    }
  }, [chatService, persona, activeSimulation])

  // ── Load simulations ──
  const loadSimulations = useCallback(async () => {
    try {
      const result = await simulationService.getSimulationsForPersona(persona)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data) setSimulations(result.data)
    } catch (error) {
      console.error('ViewModel: Unexpected error in loadSimulations', { error })
    }
  }, [simulationService, persona])

  // ── Load simulation questions ──
  const loadSimulationQuestions = useCallback(async () => {
    if (!activeSimulation) { setSimulationQuestions([]); return }
    try {
      const result = await simulationService.getSimulationQuestions(persona, activeSimulation)
      if (result.statusCode === ServiceResultStatusENUM.OK && result.data) setSimulationQuestions(result.data)
    } catch (error) {
      console.error('ViewModel: Unexpected error in loadSimulationQuestions', { error })
    }
  }, [simulationService, persona, activeSimulation])

  // ── SSE stream helper — shared by sendMessage and loadBriefing ──
  const startStream = useCallback((request: Parameters<typeof chatService.streamSession>[0], options?: { isBriefing?: boolean }) => {
    // Abort any existing stream
    if (streamAbortRef.current) {
      streamAbortRef.current.abort()
    }

    setIsLoading(true)
    setStreamingStep('Connecting...')

    // Track the streaming message ID so we can update it with tokens
    const streamingMsgId = 'streaming-' + Date.now()
    let streamingMsgCreated = false

    const controller = chatService.streamSession(
      request,
      // onStep
      (event) => {
        setStreamingStep(event.message)
        if (event.session_id) {
          setSessionId(event.session_id)
          secureLocalStorage.setItem('session_id', event.session_id)
        }
        if (event.conversation_id) {
          setConversationId(event.conversation_id)
          secureLocalStorage.setItem('conversation_id', event.conversation_id)
        }
      },
      // onToken — progressively build the response text
      (event) => {
        setStreamingStep(null) // hide step text once tokens start flowing
        if (!streamingMsgCreated) {
          streamingMsgCreated = true
          setMessages(prev => [...prev, {
            id: streamingMsgId,
            role: 'assistant',
            content: replaceTraderIds(event.content),
            timestamp: new Date().toISOString(),
          }])
        } else {
          setMessages(prev => prev.map(msg =>
            msg.id === streamingMsgId
              ? { ...msg, content: msg.content + replaceTraderIds(event.content) }
              : msg
          ))
        }
      },
      // onDone — replace streaming message with full structured response
      (event) => {
        if (event.session_id) {
          setSessionId(event.session_id)
          secureLocalStorage.setItem('session_id', event.session_id)
        }
        if (event.conversation_id) {
          setConversationId(event.conversation_id)
          secureLocalStorage.setItem('conversation_id', event.conversation_id)
        }

        const rawPayload = (event.data as Record<string, unknown>)?.agent_response as Record<string, unknown> | undefined
        if (rawPayload) {
          const payload = rawPayload as {
            response_message: string
            confidence: number
            panels?: Array<{ label: string; description?: string; icon?: string; collapsed: boolean; columns?: string[]; rows?: string[][] }>
            sources?: Array<{
              id: number; title: string; description: string; type: string; latency: string
              data_extraction: { language: string; query: string }
              key_data_points?: { label: string; value: string }[]
              raw_data?: { columns: string[]; rows: string[][] }
              methodology: string; last_updated: string
            }>
            recommendations?: string[]
            recommended_questions?: string[]
          }
          const aiMsg: ChatMessageBO = {
            id: event.conversation_id || 'ai-' + Date.now(),
            role: 'assistant',
            content: replaceTraderIds(payload.response_message),
            timestamp: new Date().toISOString(),
            confidence: resolveConfidence(payload.confidence),
            isBriefing: options?.isBriefing ?? false,
            sections: payload.panels?.map(p => ({
              title: p.label,
              content: p.description ?? '',
              icon: p.icon as SectionIconENUM | undefined,
              table: p.columns?.length ? { headers: p.columns, rows: p.rows! } : undefined,
            })),
            recommendations: payload.recommendations?.map(r => replaceTraderIds(stripEmoji(r))),
            recommendedQuestions: payload.recommended_questions?.map(q => replaceTraderIds(q)),
            actions: deriveActions(payload.response_message, payload.panels, lostRfqTrades.length),
            citations: payload.sources?.map(s => ({
              id: s.id,
              source: s.title,
              detail: s.description,
              category: s.type,
              page: s.latency,
              excerpt: s.key_data_points?.[0] ? `${s.key_data_points[0].label}: ${s.key_data_points[0].value}` : undefined,
              fullContent: {
                title: s.title,
                description: s.description,
                dataPoints: s.key_data_points,
                query: { language: s.data_extraction.language.toUpperCase() as 'SQL' | 'FILTER' | 'FORMULA', code: s.data_extraction.query },
                table: s.raw_data?.columns?.length ? { headers: s.raw_data.columns, rows: s.raw_data.rows } : undefined,
                methodology: s.methodology,
                lastUpdated: s.last_updated,
              },
            })),
          }
          // Replace the streaming message with the full structured one
          if (streamingMsgCreated) {
            setMessages(prev => prev.map(msg => msg.id === streamingMsgId ? aiMsg : msg))
          } else {
            setMessages(prev => [...prev, aiMsg])
          }
        }

        setStreamingStep(null)
        setIsLoading(false)
        streamAbortRef.current = null
      },
      // onError
      (event) => {
        setMessages(prev => [...prev, {
          id: 'ai-error-' + Date.now(),
          role: 'assistant',
          content: event.message || 'An unexpected error occurred. Please try again.',
          timestamp: new Date().toISOString(),
        }])
        setStreamingStep(null)
        setIsLoading(false)
        streamAbortRef.current = null
      },
    )

    streamAbortRef.current = controller
  }, [chatService])

  // ── Load morning briefing via streaming ──
  const loadBriefing = useCallback(async () => {
    try {
      const userPersona = (secureLocalStorage.getItem('user_persona') as string) || PERSONA_API_VALUES[persona]
      const chatMessage = `Provide initial ${activeSimulation} insights for ${userPersona}`

      startStream({
        user_id: traderId,
        intelligence: 'rfq',
        user_persona: userPersona,
        simulation: activeSimulation,
        chat_message: chatMessage,
      }, { isBriefing: true })
    } catch (error) {
      console.error('ViewModel: Unexpected error in loadBriefing', { error })
    }
  }, [startStream, persona, activeSimulation, traderId])

  // ── Effects: Initial data load (performance + blotter + briefing — all in parallel) ──
  useEffect(() => {
    const req = { ...initialBlotterRequest, trader_id: traderId }
    Promise.all([
      loadPerformance(traderId),
      loadTradeBlotter(req, true),
    ])

    const existingSessionId = secureLocalStorage.getItem('session_id') as string | null
    
    if (existingSessionId) {
      // Set this synchronously BEFORE the async call so the briefing effect
      // sees it immediately and skips creating a new session
      isRestoringSession.current = true
      briefingLoadedForPersona.current = persona
      prevSimulation.current = activeSimulation
      restoreSession(existingSessionId)
    } else {
      // No existing session — fire briefing immediately alongside data load
      briefingLoadedForPersona.current = persona
      prevSimulation.current = activeSimulation
      loadBriefing()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Effects: Simulations on persona change ──
  useEffect(() => { loadSimulations() }, [loadSimulations])

  // ── Effects: Simulation questions on simulation change ──
  useEffect(() => { loadSimulationQuestions() }, [loadSimulationQuestions])

  // ── Effects: Morning briefing on persona/simulation change ──
  useEffect(() => {
    // Don't load briefing if we're restoring a session
    if (isRestoringSession.current) {
      return
    }
    
    if (briefingLoadedForPersona.current === persona && prevSimulation.current === activeSimulation) {
      return
    }
    
    // Reset refs to allow new briefing
    briefingLoadedForPersona.current = persona
    prevSimulation.current = activeSimulation
    
    loadBriefing()
  }, [persona, activeSimulation, loadBriefing])

  // ── Effects: Cleanup chat state on unmount ──
  useEffect(() => {
    return () => {
      // Abort any active stream
      if (streamAbortRef.current) {
        streamAbortRef.current.abort()
        streamAbortRef.current = null
      }
      // Stop polling immediately by clearing the conversation ID
      setPollingConversationId(null)
      setMessages([])
      setChatInput('')
      setIsLoading(false)
      setStreamingStep(null)
      setSessionId(null)
      setConversationId(null)
      briefingLoadedForPersona.current = null
      prevSimulation.current = null
      isRestoringSession.current = false

      // Only clear localStorage on real navigation away (not page refresh)
      // On refresh, we want to keep session_id so restoreSession can restore chat
      if (!isPageRefresh.current) {
        secureLocalStorage.removeItem('session_id')
        secureLocalStorage.removeItem('conversation_id')
      }
    }
  }, [])

  // ── Effects: Stop polling/streaming on window close/navigation ──
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Mark as page refresh so unmount cleanup preserves localStorage
      isPageRefresh.current = true
      // Abort any active stream
      if (streamAbortRef.current) {
        streamAbortRef.current.abort()
        streamAbortRef.current = null
      }
      // Clear polling state to stop any active queries
      setPollingConversationId(null)
      setIsLoading(false)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [])

  // ── Effects: Dropdown outside click ──
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false)
    }
    if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdownOpen])

  // ── Actions ──
  const sendMessage = useCallback(async (question: string) => {
    const userMsg: ChatMessageBO = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setChatInput('')

    try {
      const userPersona = (secureLocalStorage.getItem('user_persona') as string) || PERSONA_API_VALUES[persona]
      const currentSessionId = (secureLocalStorage.getItem('session_id') as string) || sessionId || undefined

      startStream({
        session_id: currentSessionId,
        user_id: traderId,
        intelligence: 'rfq',
        user_persona: userPersona,
        simulation: activeSimulation,
        chat_message: question,
      })
    } catch (error) {
      console.error('ViewModel: Unexpected error in sendMessage', { question, action: 'sendMessage', error })
      setMessages(prev => [...prev, {
        id: 'ai-error-' + Date.now(),
        role: 'assistant',
        content: 'An unexpected error occurred. Please try again.',
        timestamp: new Date().toISOString(),
      }])
      setIsLoading(false)
    }
  }, [startStream, activeSimulation, persona, sessionId, traderId])

  const toggleChatExpanded = useCallback(() => setChatExpanded(prev => !prev), [])
  const handleSelectTrade = useCallback((tradeId: string | null) => setSelectedTradeId(tradeId), [])
  const handleHighlightTrade = useCallback((tradeId: string | null) => setHighlightedTradeId(tradeId), [])
  const handleSetCitation = useCallback((citation: CitationBO | null) => setActiveCitation(citation), [])
  const handleSetLostRfqsPanel = useCallback((open: boolean) => setLostRfqsPanelOpen(open), [])
  const handleSetSimulation = useCallback((simId: string) => {
    // Abort any active stream
    if (streamAbortRef.current) {
      streamAbortRef.current.abort()
      streamAbortRef.current = null
    }
    // Clear existing chat state
    setMessages([])
    setChatInput('')
    setIsLoading(false)
    setStreamingStep(null)
    setPollingConversationId(null)
    
    // Clear session/conversation IDs to start fresh
    setSessionId(null)
    setConversationId(null)
    secureLocalStorage.removeItem('session_id')
    secureLocalStorage.removeItem('conversation_id')
    
    // Update simulation - this will trigger the effect that calls loadBriefing
    setActiveSimulation(simId)
  }, [])
  const handleExportCsv = useCallback(() => exportBlackRockLostRfqsCsv(), [])

  const handleLogout = useCallback(() => {
    secureLocalStorage.removeItem('user_persona')
    secureLocalStorage.removeItem('session_id')
    secureLocalStorage.removeItem('conversation_id')
    secureLocalStorage.removeItem('selected_persona')
    setFilters(initialFilters)
    setSelectedTradeId(null)
    setHighlightedTradeId(null)
    setActiveCitation(null)
    setChatExpanded(false)
    setLostRfqsPanelOpen(false)
    setActiveSimulation('default')
    setSessionId(null)
    setConversationId(null)
    setPollingConversationId(null)
    setBlotterRequest(makeInitialBlotterRequest(traderId))
    setBlotterData(null)
    setTrades([])
    setAllTrades([])
    setDashboardMetrics([])
    setWinRateTrend([])
    setScatterData([])
    setSimulations([])
    setSimulationQuestions([])
    setLostRfqTrades([])
    briefingLoadedForPersona.current = null
    prevSimulation.current = null
    isRestoringSession.current = false
    onLogout()
  }, [onLogout, traderId])

  return {
    // App state
    persona,
    personaLabel,
    userName,
    avatarUrl,
    filters,
    setFilters,
    selectedTradeId,
    highlightedTradeId,
    activeCitation,
    chatExpanded,
    lostRfqsPanelOpen,
    activeSimulation,
    dropdownOpen,
    setDropdownOpen,
    dropdownRef,
    sessionId,
    conversationId,

    // Loading & error
    tradesLoading,
    blotterRefreshing,
    metricsLoading,
    isInitialLoading: tradesLoading || metricsLoading,
    tradesError,
    metricsError,

    // Chat state
    messages,
    isLoading,
    chatInput,
    setChatInput,
    streamingStep,

    // Data
    trades,
    allTrades,
    dashboardMetrics,
    winRateTrend,
    scatterData,
    simulations,
    activeSim,
    simulationQuestions,
    lostRfqTrades,
    blotterData,
    blotterRequest,

    // Actions
    sendMessage,
    toggleChatExpanded,
    handleSelectTrade,
    handleHighlightTrade,
    handleSetCitation,
    handleSetLostRfqsPanel,
    handleSetSimulation,
    handleExportCsv,
    handleLogout,
    handleBlotterSort,
    handleBlotterStatusFilter,
    handleBlotterAssetFilter,
    handleBlotterSearch,
    handleBlotterClearFilters,
  }
}
