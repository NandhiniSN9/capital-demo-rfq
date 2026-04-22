// Shared types between client and server

export interface Document {
  id: string;
  name: string;
  shortName: string;
  type: 'financial' | 'legal' | 'operational' | 'market';
  subType: string;
  company: string;
  period: string;
  pageCount: number;
  uploadDate: string;
  status: 'ready' | 'processing';
  fileUrl: string;
  sections: DocumentSection[];
}

export interface DocumentSection {
  id: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  content: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: Citation[];
  calculations?: Calculation[];
  sourceExcerpts?: SourceExcerpt[];
  confidence?: 'high' | 'medium' | 'low';
  confidenceReason?: string;
  assumptions?: string[];
  relatedQuestions?: string[];
}

export interface Citation {
  id: string;
  documentId: string;
  documentName: string;
  shortName: string;
  page: number;
  section: string;
  exactQuote: string;
  label: string;
}

export interface Calculation {
  title: string;
  steps: string;
  result: string;
}

export interface SourceExcerpt {
  citationId: string;
  text: string;
  context: string;
}

export interface Persona {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  suggestedQuestions: string[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  personaId: string;
  documentIds: string[];
}

export interface MockAIResponse {
  id: string;
  matchKeywords: string[];
  matchThreshold: number;
  summary: string;
  detailedAnalysis: string;
  citations: Citation[];
  calculations?: Calculation[];
  sourceExcerpts: SourceExcerpt[];
  confidence: 'high' | 'medium' | 'low';
  confidenceReason: string;
  assumptions: string[];
  relatedQuestions: string[];
  personaVariants?: Record<string, {
    additionalContext?: string;
    relatedQuestions?: string[];
  }>;
}

export interface ChatRequest {
  question: string;
  personaId: string;
  documentIds: string[];
  conversationId: string;
}

export interface StreamEvent {
  type: 'token' | 'metadata' | 'done' | 'error';
  data: string;
}
