import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import type { CreateSessionRequestDTO } from '@/services/chatservice/types/CreateSessionRequestDTO.ts'
import type { CreateSessionResponseDTO } from '@/services/chatservice/types/CreateSessionResponseDTO.ts'
import type { ConversationListResponseDTO } from '@/services/chatservice/types/ConversationDataDTO.ts'
import type { PollConversationResponseDTO } from '@/services/chatservice/types/PollConversationResponseDTO.ts'

export interface IChatService {
  createSession(request: CreateSessionRequestDTO): Promise<ServiceResult<CreateSessionResponseDTO>>
  getConversationsBySession(sessionId: string): Promise<ServiceResult<ConversationListResponseDTO>>
  pollConversation(conversationId: string): Promise<ServiceResult<PollConversationResponseDTO>>
  streamSession(
    request: CreateSessionRequestDTO,
    onStep: (event: SSEStepEvent) => void,
    onToken: (event: SSETokenEvent) => void,
    onDone: (event: SSEDoneEvent) => void,
    onError: (event: SSEErrorEvent) => void,
  ): AbortController
}

export interface SSEStepEvent {
  type: 'step'
  step: string
  message: string
  session_id: string
  conversation_id: string
}

export interface SSETokenEvent {
  type: 'token'
  content: string
  session_id: string
  conversation_id: string
}

export interface SSEDoneEvent {
  type: 'done'
  session_id: string
  conversation_id: string
  data: Record<string, unknown>
}

export interface SSEErrorEvent {
  type: 'error'
  message: string
  session_id: string
  conversation_id: string
}
