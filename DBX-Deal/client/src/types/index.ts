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
}

export interface Simulation {
  id: string;
  personaId: string;
  name: string;
  shortName: string;
  description: string;
  suggestedQuestions: string[];
  documentSetId: string;
  responseIds: string[];
}

export interface CompanyAnalysis {
  id: string;
  companyName: string;
  companyUrl: string;
  personaId: string;
  personaName: string;
  analyzedAt: string;
  documentCount: number;
  sector: string;
  status: 'completed' | 'in-progress';
}
