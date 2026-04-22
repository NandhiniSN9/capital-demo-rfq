import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { FilterStateBO, PersonaTypeENUM } from '@/types/filters/FilterBO.ts'
import type { CitationBO } from '@/types/chat/ChatBO.ts'

interface AppState {
  currentView: 'landing' | 'dashboard'
  persona: PersonaTypeENUM
  filters: FilterStateBO
  selectedTradeId: string | null
  highlightedTradeId: string | null
  activeCitation: CitationBO | null
  chatExpanded: boolean
  lostRfqsPanelOpen: boolean
  activeSimulation: string | null
}

type AppAction =
  | { type: 'SET_PERSONA'; payload: PersonaTypeENUM }
  | { type: 'NAVIGATE_TO_DASHBOARD'; payload: PersonaTypeENUM }
  | { type: 'LOGOUT' }
  | { type: 'SET_FILTERS'; payload: Partial<FilterStateBO> }
  | { type: 'SELECT_TRADE'; payload: string | null }
  | { type: 'HIGHLIGHT_TRADE'; payload: string | null }
  | { type: 'SET_CITATION'; payload: CitationBO | null }
  | { type: 'RESET_FILTERS' }
  | { type: 'TOGGLE_CHAT_EXPANDED' }
  | { type: 'SET_LOST_RFQS_PANEL'; payload: boolean }
  | { type: 'SET_SIMULATION'; payload: string | null }

const initialFilters: FilterStateBO = {
  dateRange: { start: '', end: '' },
  assetClasses: [],
  sides: [],
  statuses: [],
  venues: [],
  counterparties: [],
  searchQuery: '',
}

const initialState: AppState = {
  currentView: 'landing',
  persona: 'CREDIT_TRADER_SELL',
  filters: initialFilters,
  selectedTradeId: null,
  highlightedTradeId: null,
  activeCitation: null,
  chatExpanded: false,
  lostRfqsPanelOpen: false,
  activeSimulation: null,
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PERSONA':
      return { ...state, persona: action.payload, activeSimulation: null }
    case 'NAVIGATE_TO_DASHBOARD':
      return { ...state, currentView: 'dashboard', persona: action.payload, filters: initialFilters, selectedTradeId: null, highlightedTradeId: null, activeCitation: null, chatExpanded: false, lostRfqsPanelOpen: false, activeSimulation: null }
    case 'LOGOUT':
      return { ...state, currentView: 'landing', filters: initialFilters, selectedTradeId: null, highlightedTradeId: null, activeCitation: null, chatExpanded: false, lostRfqsPanelOpen: false, activeSimulation: null }
    case 'SET_SIMULATION':
      return { ...state, activeSimulation: action.payload }
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } }
    case 'SELECT_TRADE':
      return { ...state, selectedTradeId: action.payload }
    case 'HIGHLIGHT_TRADE':
      return { ...state, highlightedTradeId: action.payload }
    case 'SET_CITATION':
      return { ...state, activeCitation: action.payload }
    case 'RESET_FILTERS':
      return { ...state, filters: initialFilters }
    case 'TOGGLE_CHAT_EXPANDED':
      return { ...state, chatExpanded: !state.chatExpanded }
    case 'SET_LOST_RFQS_PANEL':
      return { ...state, lostRfqsPanelOpen: action.payload }
    default:
      return state
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
