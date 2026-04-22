export interface CreateSessionRequestDTO {
  session_id?: string
  user_id: string
  intelligence: string
  user_persona: string
  simulation: string
  chat_message: string
}
