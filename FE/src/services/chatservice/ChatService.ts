import type { IChatService, SSEStepEvent, SSETokenEvent, SSEDoneEvent, SSEErrorEvent } from '@/services/chatservice/IChatService.ts'
import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import type { CreateSessionRequestDTO } from '@/services/chatservice/types/CreateSessionRequestDTO.ts'
import type { CreateSessionResponseDTO } from '@/services/chatservice/types/CreateSessionResponseDTO.ts'
import type { ConversationListResponseDTO } from '@/services/chatservice/types/ConversationDataDTO.ts'
import type { PollConversationResponseDTO } from '@/services/chatservice/types/PollConversationResponseDTO.ts'
import { apiClient } from '@/helpers/apiClient/ApiClient.ts'
import { adaptApiResponse, serviceFailureResponse } from '@/helpers/utilities/serviceHelpers.ts'

export class ChatService implements IChatService {
  async createSession(request: CreateSessionRequestDTO): Promise<ServiceResult<CreateSessionResponseDTO>> {
    try {
      const response = await apiClient.post<CreateSessionResponseDTO>('/session', request)
      return adaptApiResponse(response)
    } catch (error) {
      console.error('Service exception in ChatService.createSession', { error })
      return serviceFailureResponse<CreateSessionResponseDTO>()
    }
  }

  async getConversationsBySession(sessionId: string): Promise<ServiceResult<ConversationListResponseDTO>> {
    try {
      const response = await apiClient.get<ConversationListResponseDTO>(`/session/${sessionId}/conversations`)
      return adaptApiResponse(response)
    } catch (error) {
      console.error('Service exception in ChatService.getConversationsBySession', { error })
      return serviceFailureResponse<ConversationListResponseDTO>()
    }
  }

  async pollConversation(conversationId: string): Promise<ServiceResult<PollConversationResponseDTO>> {
    try {
      const response = await apiClient.get<PollConversationResponseDTO>(`/conversation/${conversationId}`)
      return adaptApiResponse(response)
    } catch (error) {
      console.error('Service exception in ChatService.pollConversation', { error })
      return serviceFailureResponse<PollConversationResponseDTO>()
    }
  }

  streamSession(
    request: CreateSessionRequestDTO,
    onStep: (event: SSEStepEvent) => void,
    onToken: (event: SSETokenEvent) => void,
    onDone: (event: SSEDoneEvent) => void,
    onError: (event: SSEErrorEvent) => void,
  ): AbortController {
    const controller = new AbortController()
    const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1'

    fetch(`${baseUrl}/session/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok || !response.body) {
          onError({ type: 'error', message: `HTTP ${response.status}`, session_id: '', conversation_id: '' })
          return
        }
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed.startsWith('data: ')) continue
            try {
              const parsed = JSON.parse(trimmed.slice(6))
              if (parsed.type === 'session_ack') {
                // Forward session_ack as a step so the VM captures session_id/conversation_id
                onStep({ type: 'step', step: 'session_ack', message: '', session_id: parsed.session_id, conversation_id: parsed.conversation_id })
                continue
              } else if (parsed.type === 'step') {
                onStep(parsed as SSEStepEvent)
              } else if (parsed.type === 'token') {
                onToken(parsed as SSETokenEvent)
              } else if (parsed.type === 'done') {
                onDone(parsed as SSEDoneEvent)
              } else if (parsed.type === 'error') {
                onError(parsed as SSEErrorEvent)
              }
            } catch {
              // Skip malformed lines
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError({ type: 'error', message: err.message || 'Stream failed', session_id: '', conversation_id: '' })
        }
      })

    return controller
  }
}
