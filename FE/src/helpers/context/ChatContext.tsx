import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { ChatMessageBO } from '@/types/chat/ChatBO.ts'

interface ChatState {
  messages: ChatMessageBO[]
  isLoading: boolean
  input: string
}

type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: ChatMessageBO }
  | { type: 'SET_MESSAGES'; payload: ChatMessageBO[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'CLEAR_MESSAGES' }

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  input: '',
}

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_INPUT':
      return { ...state, input: action.payload }
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] }
    default:
      return state
  }
}

const ChatContext = createContext<{
  state: ChatState
  dispatch: React.Dispatch<ChatAction>
} | null>(null)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  return (
    <ChatContext.Provider value={{ state, dispatch }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
