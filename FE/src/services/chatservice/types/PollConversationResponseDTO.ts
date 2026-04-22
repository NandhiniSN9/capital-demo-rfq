// ── Source (maps to CitationBO in the UI) ──
export interface ResponseSourceDTO {
  id: number
  panel: string
  type: string
  latency: string
  title: string
  description: string
  data_extraction: {
    language: string
    query: string
  }
  key_data_points: { label: string; value: string }[]
  raw_data: {
    columns: string[]
    rows: string[][]
  }
  methodology: string
  last_updated: string
}

// ── Panel (maps to AIResponseSectionBO in the UI) ──
export interface ResponsePanelDTO {
  panel_id: string
  label: string
  description: string
  icon?: 'bar-chart' | 'alert-triangle' | 'calendar' | 'lightbulb' | 'users' | 'trending-up' | 'shield-check' | 'target' | 'activity' | 'briefcase' | 'zap' | 'clock' | 'metrics' | 'plan' | 'compliance'
  collapsed: boolean
  columns: string[]
  rows: string[][]
  content: string | null
}

// ── Response Payload (actual shape from GET /conversation/{id}) ──
export interface ResponsePayloadDTO {
  response_message: string
  confidence: number                  // 0–100 numeric score
  panels: ResponsePanelDTO[]
  sources: ResponseSourceDTO[]
  recommendations: string[]
  recommended_questions: string[]
}

// ── Full poll response ──
export interface PollConversationResponseDTO {
  session_id: string
  conversation_id: string
  user_message: string
  response_message: ResponsePayloadDTO | null  // actual API shape: payload is under response_message
  response_payload: ResponsePayloadDTO | null  // alternate/legacy shape
  response_status: 'InProgress' | 'Completed'
  timestamp: string
}
