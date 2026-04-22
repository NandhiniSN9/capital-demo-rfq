import { create } from 'zustand';

interface DocumentViewerState {
  isOpen: boolean;
  documentId: string | null;
  page: number;
  highlightText: string | null;
  citationId: string | null;
  section: string | null;
}

interface UIStore {
  leftPanelWidth: number;
  documentViewer: DocumentViewerState;
  citationPanelOpen: boolean;

  setLeftPanelWidth: (width: number) => void;
  openDocumentViewer: (opts: {
    documentId: string;
    page: number;
    highlightText?: string;
    citationId?: string;
    section?: string;
  }) => void;
  closeDocumentViewer: () => void;
  toggleCitationPanel: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  leftPanelWidth: 35,
  documentViewer: {
    isOpen: false,
    documentId: null,
    page: 1,
    highlightText: null,
    citationId: null,
    section: null,
  },
  citationPanelOpen: false,

  setLeftPanelWidth: (width) => set({ leftPanelWidth: width }),

  openDocumentViewer: (opts) =>
    set({
      documentViewer: {
        isOpen: true,
        documentId: opts.documentId,
        page: opts.page,
        highlightText: opts.highlightText || null,
        citationId: opts.citationId || null,
        section: opts.section || null,
      },
    }),

  closeDocumentViewer: () =>
    set({
      documentViewer: {
        isOpen: false,
        documentId: null,
        page: 1,
        highlightText: null,
        citationId: null,
        section: null,
      },
    }),

  toggleCitationPanel: () =>
    set((state) => ({ citationPanelOpen: !state.citationPanelOpen })),
}));
