import type { ResponsePayloadDTO } from '@/services/chatservice/types/PollConversationResponseDTO.ts'

export interface ConversationResponseDTO {
  session_id: string
  conversation_id: string
  user_message: string
  response_message: ResponsePayloadDTO | null  // actual API shape
  response_payload: ResponsePayloadDTO | null  // legacy shape
  response_status: 'InProgress' | 'Completed'
  timestamp: string
}

export interface ConversationListResponseDTO {
  status: string
  session_id: string
  conversations: ConversationResponseDTO[]
}
