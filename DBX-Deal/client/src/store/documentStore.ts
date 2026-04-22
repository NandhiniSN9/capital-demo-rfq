import { create } from 'zustand';
import { Document } from '@/types';
import { sampleDocuments, privateMarketDocuments } from '@/data/sampleDocuments';

function rebrandDocuments(docs: Document[], companyName: string): Document[] {
  const OLD = 'Salesforce Inc.';
  return docs.map((d) => ({
    ...d,
    name: d.name.replace(OLD, companyName),
    company: d.company.replace(OLD, companyName),
    sections: d.sections.map((s) => ({
      ...s,
      content: s.content.replace(new RegExp(OLD, 'g'), companyName),
    })),
  }));
}

interface DocumentStore {
  documents: Document[];
  filterType: string | null;
  searchQuery: string;
  addDocument: (doc: Document) => void;
  removeDocument: (id: string) => void;
  updateDocumentStatus: (id: string, status: 'ready' | 'processing') => void;
  setFilter: (type: string | null) => void;
  setSearch: (query: string) => void;
  getFilteredDocuments: () => Document[];
  setCompanyContext: (companyName: string, baseDocs?: Document[]) => void;
  resetDocuments: () => void;
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  documents: sampleDocuments,
  filterType: null,
  searchQuery: '',

  addDocument: (doc) =>
    set((state) => ({ documents: [...state.documents, doc] })),

  removeDocument: (id) =>
    set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),

  updateDocumentStatus: (id, status) =>
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === id ? { ...d, status } : d
      ),
    })),

  setFilter: (type) => set({ filterType: type }),
  setSearch: (query) => set({ searchQuery: query }),

  setCompanyContext: (companyName, baseDocs) =>
    set({ documents: rebrandDocuments(baseDocs || sampleDocuments, companyName) }),

  resetDocuments: () => set({ documents: sampleDocuments }),

  getFilteredDocuments: () => {
    const { documents, filterType, searchQuery } = get();
    let filtered = documents;
    if (filterType) {
      filtered = filtered.filter((d) => d.type === filterType);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.subType.toLowerCase().includes(q) ||
          d.company.toLowerCase().includes(q)
      );
    }
    return filtered;
  },
}));
