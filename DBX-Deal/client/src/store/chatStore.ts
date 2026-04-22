import { create } from 'zustand';
import { Message, Citation, Calculation, SourceExcerpt } from '@/types';

interface SavedConversation {
  id: string;
  title: string;
  timestamp: string;
  messageCount: number;
  preview: string;
}

interface ChatStore {
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  streamingMessageId: string | null;
  savedConversations: SavedConversation[];

  addUserMessage: (content: string) => string;
  startStreaming: (messageId: string) => void;
  appendStreamToken: (token: string) => void;
  completeStream: (metadata: {
    citations: Citation[];
    calculations?: Calculation[];
    sourceExcerpts?: SourceExcerpt[];
    confidence: 'high' | 'medium' | 'low';
    confidenceReason: string;
    assumptions: string[];
    relatedQuestions: string[];
  }) => void;
  clearMessages: () => void;
  saveCurrentConversation: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isStreaming: false,
  streamingContent: '',
  streamingMessageId: null,
  savedConversations: [
    {
      id: 'conv-demo-1',
      title: 'Revenue & Growth Analysis',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      messageCount: 4,
      preview: 'What are the key revenue trends for Salesforce Inc.?',
    },
    {
      id: 'conv-demo-2',
      title: 'Credit Risk Assessment',
      timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      messageCount: 6,
      preview: 'Analyze the credit profile and covenant compliance',
    },
    {
      id: 'conv-demo-3',
      title: 'Management Guidance Review',
      timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
      messageCount: 3,
      preview: 'What did management say about Q1 guidance?',
    },
  ],

  addUserMessage: (content) => {
    const id = `msg-${Date.now()}`;
    const message: Message = {
      id,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ messages: [...state.messages, message] }));
    return id;
  },

  startStreaming: (messageId) => {
    const assistantMessage: Message = {
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    };
    set((state) => ({
      messages: [...state.messages, assistantMessage],
      isStreaming: true,
      streamingContent: '',
      streamingMessageId: messageId,
    }));
  },

  appendStreamToken: (token) => {
    set((state) => {
      const newContent = state.streamingContent + token;
      const messages = state.messages.map((m) =>
        m.id === state.streamingMessageId ? { ...m, content: newContent } : m
      );
      return { streamingContent: newContent, messages };
    });
  },

  completeStream: (metadata) => {
    set((state) => {
      const messages = state.messages.map((m) =>
        m.id === state.streamingMessageId
          ? {
              ...m,
              citations: metadata.citations,
              calculations: metadata.calculations,
              sourceExcerpts: metadata.sourceExcerpts,
              confidence: metadata.confidence,
              confidenceReason: metadata.confidenceReason,
              assumptions: metadata.assumptions,
              relatedQuestions: metadata.relatedQuestions,
            }
          : m
      );
      return {
        messages,
        isStreaming: false,
        streamingContent: '',
        streamingMessageId: null,
      };
    });
  },

  clearMessages: () => {
    const state = get();
    // Auto-save current conversation before clearing
    if (state.messages.length >= 2) {
      const firstUserMsg = state.messages.find((m) => m.role === 'user');
      const saved: SavedConversation = {
        id: `conv-${Date.now()}`,
        title: firstUserMsg?.content.slice(0, 50) || 'Untitled Conversation',
        timestamp: new Date().toISOString(),
        messageCount: state.messages.length,
        preview: firstUserMsg?.content || '',
      };
      set((s) => ({
        savedConversations: [saved, ...s.savedConversations].slice(0, 10),
        messages: [],
        isStreaming: false,
        streamingContent: '',
        streamingMessageId: null,
      }));
    } else {
      set({ messages: [], isStreaming: false, streamingContent: '', streamingMessageId: null });
    }
  },

  saveCurrentConversation: () => {
    const state = get();
    if (state.messages.length < 2) return;
    const firstUserMsg = state.messages.find((m) => m.role === 'user');
    const saved: SavedConversation = {
      id: `conv-${Date.now()}`,
      title: firstUserMsg?.content.slice(0, 50) || 'Untitled Conversation',
      timestamp: new Date().toISOString(),
      messageCount: state.messages.length,
      preview: firstUserMsg?.content || '',
    };
    set((s) => ({
      savedConversations: [saved, ...s.savedConversations].slice(0, 10),
    }));
  },
}));
