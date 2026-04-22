import { create } from 'zustand';
import { Persona, CompanyAnalysis, Simulation } from '@/types';
import { personas } from '@/data/personas';
import { getPersonaConfig } from '@/data/personaConfig';
import { useDocumentStore } from '@/store/documentStore';
import { useChatStore } from '@/store/chatStore';
import { privateMarketDocuments } from '@/data/sampleDocuments';
import { matchQuestion, rebrandText, rebrandMetadata } from '@/services/mockAI';
import { simulations } from '@/data/simulations';
import { simulationDocumentSets } from '@/data/simulationDocuments';

export type AppPhase = 'role-select' | 'landing' | 'setup' | 'processing' | 'ready';

export interface CompanySetup {
  name: string;
  url: string;
}

const SEED_ANALYSES: CompanyAnalysis[] = [
  {
    id: 'analysis-1',
    companyName: 'Salesforce Inc.',
    companyUrl: 'https://investor.salesforce.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documentCount: 5,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-2',
    companyName: 'Apple Inc.',
    companyUrl: 'https://investor.apple.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    documentCount: 7,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-3',
    companyName: 'JPMorgan Chase & Co.',
    companyUrl: 'https://www.jpmorganchase.com/ir',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    documentCount: 6,
    sector: 'Financial Services',
    status: 'completed',
  },
  {
    id: 'analysis-4',
    companyName: 'NVIDIA Corporation',
    companyUrl: 'https://investor.nvidia.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    documentCount: 4,
    sector: 'Semiconductors',
    status: 'in-progress',
  },
  {
    id: 'analysis-5',
    companyName: 'UnitedHealth Group',
    companyUrl: 'https://www.unitedhealthgroup.com/investors',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    documentCount: 5,
    sector: 'Healthcare',
    status: 'completed',
  },
  {
    id: 'analysis-6',
    companyName: 'Exxon Mobil Corporation',
    companyUrl: 'https://ir.exxonmobil.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    documentCount: 6,
    sector: 'Energy',
    status: 'completed',
  },
  {
    id: 'analysis-7',
    companyName: 'Amazon.com Inc.',
    companyUrl: 'https://ir.aboutamazon.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    documentCount: 8,
    sector: 'Consumer Discretionary',
    status: 'completed',
  },
  {
    id: 'analysis-8',
    companyName: 'Procter & Gamble Co.',
    companyUrl: 'https://pginvestor.com',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    documentCount: 5,
    sector: 'Consumer Staples',
    status: 'completed',
  },
  {
    id: 'analysis-9',
    companyName: 'Microsoft Corporation',
    companyUrl: 'https://www.microsoft.com/en-us/investor',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    documentCount: 7,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-10',
    companyName: 'Lockheed Martin',
    companyUrl: 'https://www.lockheedmartin.com/investors',
    personaId: 'buy-side-equity',
    personaName: 'Buy-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    documentCount: 4,
    sector: 'Industrials',
    status: 'completed',
  },
  // Sell-Side Equity Analyst seed analyses
  {
    id: 'analysis-ss-1',
    companyName: 'Tesla Inc.',
    companyUrl: 'https://ir.tesla.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documentCount: 6,
    sector: 'Automotive',
    status: 'completed',
  },
  {
    id: 'analysis-ss-2',
    companyName: 'Meta Platforms Inc.',
    companyUrl: 'https://investor.fb.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    documentCount: 5,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-ss-3',
    companyName: 'Alphabet Inc.',
    companyUrl: 'https://abc.xyz/investor',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    documentCount: 7,
    sector: 'Technology',
    status: 'in-progress',
  },
  {
    id: 'analysis-ss-4',
    companyName: 'Netflix Inc.',
    companyUrl: 'https://ir.netflix.net',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    documentCount: 4,
    sector: 'Communication Services',
    status: 'completed',
  },
  {
    id: 'analysis-ss-5',
    companyName: 'Shopify Inc.',
    companyUrl: 'https://investors.shopify.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    documentCount: 5,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-ss-6',
    companyName: 'AMD Inc.',
    companyUrl: 'https://ir.amd.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    documentCount: 6,
    sector: 'Semiconductors',
    status: 'completed',
  },
  {
    id: 'analysis-ss-7',
    companyName: 'Palantir Technologies',
    companyUrl: 'https://investors.palantir.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 11).toISOString(),
    documentCount: 4,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-ss-8',
    companyName: 'CrowdStrike Holdings',
    companyUrl: 'https://ir.crowdstrike.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    documentCount: 5,
    sector: 'Cybersecurity',
    status: 'completed',
  },
  {
    id: 'analysis-ss-9',
    companyName: 'Snowflake Inc.',
    companyUrl: 'https://investors.snowflake.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 18).toISOString(),
    documentCount: 6,
    sector: 'Cloud Computing',
    status: 'completed',
  },
  {
    id: 'analysis-ss-10',
    companyName: 'Uber Technologies',
    companyUrl: 'https://investor.uber.com',
    personaId: 'sell-side-equity',
    personaName: 'Sell-Side Equity Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 22).toISOString(),
    documentCount: 7,
    sector: 'Transportation',
    status: 'completed',
  },
  // Credit Analyst seed analyses
  {
    id: 'analysis-cr-1',
    companyName: 'AT&T Inc.',
    companyUrl: 'https://investors.att.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documentCount: 8,
    sector: 'Telecommunications',
    status: 'completed',
  },
  {
    id: 'analysis-cr-2',
    companyName: 'Ford Motor Company',
    companyUrl: 'https://shareholder.ford.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    documentCount: 6,
    sector: 'Automotive',
    status: 'completed',
  },
  {
    id: 'analysis-cr-3',
    companyName: 'Boeing Co.',
    companyUrl: 'https://investors.boeing.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    documentCount: 9,
    sector: 'Aerospace & Defense',
    status: 'in-progress',
  },
  {
    id: 'analysis-cr-4',
    companyName: 'Verizon Communications',
    companyUrl: 'https://www.verizon.com/about/investors',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    documentCount: 7,
    sector: 'Telecommunications',
    status: 'completed',
  },
  {
    id: 'analysis-cr-5',
    companyName: 'General Motors Co.',
    companyUrl: 'https://investor.gm.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    documentCount: 5,
    sector: 'Automotive',
    status: 'completed',
  },
  {
    id: 'analysis-cr-6',
    companyName: 'Carnival Corporation',
    companyUrl: 'https://www.carnivalcorp.com/investors',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    documentCount: 6,
    sector: 'Leisure',
    status: 'completed',
  },
  {
    id: 'analysis-cr-7',
    companyName: 'Delta Air Lines',
    companyUrl: 'https://ir.delta.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 13).toISOString(),
    documentCount: 7,
    sector: 'Airlines',
    status: 'completed',
  },
  {
    id: 'analysis-cr-8',
    companyName: 'HCA Healthcare',
    companyUrl: 'https://investor.hcahealthcare.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 16).toISOString(),
    documentCount: 5,
    sector: 'Healthcare',
    status: 'completed',
  },
  {
    id: 'analysis-cr-9',
    companyName: 'Kraft Heinz Co.',
    companyUrl: 'https://ir.kraftheinzcompany.com',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 19).toISOString(),
    documentCount: 4,
    sector: 'Consumer Staples',
    status: 'completed',
  },
  {
    id: 'analysis-cr-10',
    companyName: 'Occidental Petroleum',
    companyUrl: 'https://www.oxy.com/investors',
    personaId: 'credit',
    personaName: 'Credit Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 24).toISOString(),
    documentCount: 8,
    sector: 'Energy',
    status: 'completed',
  },
  // DCM Analyst seed analyses
  {
    id: 'analysis-dcm-1',
    companyName: 'Comcast Corporation',
    companyUrl: 'https://www.cmcsa.com/investor-relations',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documentCount: 7,
    sector: 'Media & Telecom',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-2',
    companyName: 'Oracle Corporation',
    companyUrl: 'https://investor.oracle.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    documentCount: 6,
    sector: 'Technology',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-3',
    companyName: 'T-Mobile US Inc.',
    companyUrl: 'https://investor.t-mobile.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    documentCount: 8,
    sector: 'Telecommunications',
    status: 'in-progress',
  },
  {
    id: 'analysis-dcm-4',
    companyName: 'CVS Health Corp.',
    companyUrl: 'https://investors.cvshealth.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    documentCount: 5,
    sector: 'Healthcare',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-5',
    companyName: 'Broadcom Inc.',
    companyUrl: 'https://investors.broadcom.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    documentCount: 6,
    sector: 'Semiconductors',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-6',
    companyName: 'Duke Energy Corp.',
    companyUrl: 'https://www.duke-energy.com/investors',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    documentCount: 7,
    sector: 'Utilities',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-7',
    companyName: 'FedEx Corporation',
    companyUrl: 'https://investors.fedex.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 13).toISOString(),
    documentCount: 5,
    sector: 'Transportation',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-8',
    companyName: 'Prologis Inc.',
    companyUrl: 'https://ir.prologis.com',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 16).toISOString(),
    documentCount: 4,
    sector: 'Real Estate',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-9',
    companyName: 'Caterpillar Inc.',
    companyUrl: 'https://www.caterpillar.com/investors',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    documentCount: 6,
    sector: 'Industrials',
    status: 'completed',
  },
  {
    id: 'analysis-dcm-10',
    companyName: 'Merck & Co.',
    companyUrl: 'https://www.merck.com/investor-relations',
    personaId: 'dcm',
    personaName: 'DCM Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 25).toISOString(),
    documentCount: 7,
    sector: 'Pharmaceuticals',
    status: 'completed',
  },
  // Private Markets Analyst seed analyses
  {
    id: 'analysis-pm-1',
    companyName: 'Precision Metalworks Inc.',
    companyUrl: 'https://precisionmetalworks.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    documentCount: 8,
    sector: 'Industrials',
    status: 'completed',
  },
  {
    id: 'analysis-pm-2',
    companyName: 'Summit Healthcare Partners',
    companyUrl: 'https://summithcp.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    documentCount: 6,
    sector: 'Healthcare',
    status: 'completed',
  },
  {
    id: 'analysis-pm-3',
    companyName: 'BluePeak Software',
    companyUrl: 'https://bluepeaksoftware.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    documentCount: 5,
    sector: 'Technology',
    status: 'in-progress',
  },
  {
    id: 'analysis-pm-4',
    companyName: 'Redwood Logistics Group',
    companyUrl: 'https://redwoodlogistics.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    documentCount: 7,
    sector: 'Transportation & Logistics',
    status: 'completed',
  },
  {
    id: 'analysis-pm-5',
    companyName: 'Cascade Environmental Services',
    companyUrl: 'https://cascadeenv.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    documentCount: 4,
    sector: 'Environmental Services',
    status: 'completed',
  },
  {
    id: 'analysis-pm-6',
    companyName: 'Pinnacle Food Holdings',
    companyUrl: 'https://pinnaclefoodholdings.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    documentCount: 6,
    sector: 'Consumer Staples',
    status: 'completed',
  },
  {
    id: 'analysis-pm-7',
    companyName: 'Ironclad Security Solutions',
    companyUrl: 'https://ironcladsec.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 11).toISOString(),
    documentCount: 5,
    sector: 'Cybersecurity',
    status: 'completed',
  },
  {
    id: 'analysis-pm-8',
    companyName: 'Granite Construction Partners',
    companyUrl: 'https://granitecp.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    documentCount: 9,
    sector: 'Construction',
    status: 'completed',
  },
  {
    id: 'analysis-pm-9',
    companyName: 'Meridian Wealth Advisors',
    companyUrl: 'https://meridianwealth.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 18).toISOString(),
    documentCount: 4,
    sector: 'Financial Services',
    status: 'completed',
  },
  {
    id: 'analysis-pm-10',
    companyName: 'Vanguard Medical Devices',
    companyUrl: 'https://vanguardmed.com',
    personaId: 'private-markets',
    personaName: 'Private Markets Analyst',
    analyzedAt: new Date(Date.now() - 86400000 * 22).toISOString(),
    documentCount: 7,
    sector: 'Medical Devices',
    status: 'completed',
  },
];

interface PersonaStore {
  activePersona: Persona;
  personas: Persona[];
  appPhase: AppPhase;
  companySetup: CompanySetup | null;
  pastAnalyses: CompanyAnalysis[];
  activeSimulation: Simulation | null;

  selectRole: (personaId: string) => void;
  submitSetup: (company: CompanySetup) => void;
  setAppPhase: (phase: AppPhase) => void;
  signOut: () => void;
  startNewAnalysis: () => void;
  loadPastAnalysis: (analysisId: string) => void;
  backToLanding: () => void;
  setSimulation: (simulationId: string | null) => void;
}

export const usePersonaStore = create<PersonaStore>((set, get) => ({
  activePersona: personas[0],
  personas: personas,
  appPhase: 'role-select',
  companySetup: null,
  pastAnalyses: SEED_ANALYSES,
  activeSimulation: null,

  selectRole: (personaId) => {
    const persona = get().personas.find((p) => p.id === personaId);
    if (!persona) return;

    set({
      activePersona: persona,
      appPhase: 'landing',
      companySetup: null,
    });
  },

  startNewAnalysis: () => {
    const { activePersona } = get();
    const chatStore = useChatStore.getState();
    const docStore = useDocumentStore.getState();
    chatStore.clearMessages();

    const config = getPersonaConfig(activePersona.id);
    if (activePersona.id === 'private-markets' && config.defaultCompany) {
      docStore.setCompanyContext(config.defaultCompany, privateMarketDocuments);
    } else if (config.defaultCompany) {
      docStore.setCompanyContext(config.defaultCompany);
    } else {
      docStore.resetDocuments();
    }

    set({ appPhase: 'setup', activeSimulation: null });
  },

  loadPastAnalysis: (analysisId) => {
    const analysis = get().pastAnalyses.find((a) => a.id === analysisId);
    if (!analysis) return;

    const persona = get().personas.find((p) => p.id === analysis.personaId);
    const chatStore = useChatStore.getState();
    const docStore = useDocumentStore.getState();
    chatStore.clearMessages();

    if (analysis.personaId === 'private-markets') {
      docStore.setCompanyContext(analysis.companyName, privateMarketDocuments);
    } else {
      docStore.setCompanyContext(analysis.companyName);
    }

    set({
      activePersona: persona || get().activePersona,
      companySetup: { name: analysis.companyName, url: analysis.companyUrl },
      appPhase: 'ready',
      activeSimulation: null,
    });

    // Pre-populate chat with a question and fully loaded response (no streaming)
    const question = 'What are the key financial highlights and recent performance trends?';
    const response = matchQuestion(question);
    const fullText = rebrandText(
      `${response.summary}\n\n${response.detailedAnalysis}`,
      analysis.companyName
    );
    const metadata = rebrandMetadata(
      {
        citations: response.citations,
        calculations: response.calculations || [],
        sourceExcerpts: response.sourceExcerpts,
        confidence: response.confidence,
        confidenceReason: response.confidenceReason,
        assumptions: response.assumptions,
        relatedQuestions: response.relatedQuestions,
      },
      analysis.companyName
    );

    const msgId = chatStore.addUserMessage(question);
    chatStore.startStreaming(msgId);
    chatStore.appendStreamToken(fullText);
    chatStore.completeStream(metadata);
  },

  backToLanding: () => {
    const chatStore = useChatStore.getState();
    chatStore.clearMessages();
    set({ appPhase: 'landing', companySetup: null, activeSimulation: null });
  },

  submitSetup: (company) => {
    set({ companySetup: company, appPhase: 'processing' });
  },

  setAppPhase: (phase) => {
    if (phase === 'ready' && get().companySetup) {
      const { activePersona, companySetup, pastAnalyses } = get();
      const docStore = useDocumentStore.getState();
      const newAnalysis: CompanyAnalysis = {
        id: `analysis-${Date.now()}`,
        companyName: companySetup!.name,
        companyUrl: companySetup!.url,
        personaId: activePersona.id,
        personaName: activePersona.name,
        analyzedAt: new Date().toISOString(),
        documentCount: docStore.documents.length,
        sector: 'General',
        status: 'completed',
      };
      const filtered = pastAnalyses.filter(
        (a) => a.companyName !== companySetup!.name
      );
      set({
        appPhase: phase,
        pastAnalyses: [newAnalysis, ...filtered].slice(0, 10),
      });
    } else {
      set({ appPhase: phase });
    }
  },

  signOut: () => {
    const chatStore = useChatStore.getState();
    const docStore = useDocumentStore.getState();
    chatStore.clearMessages();
    docStore.resetDocuments();

    set({
      activePersona: personas[0],
      appPhase: 'role-select',
      companySetup: null,
      activeSimulation: null,
    });
  },

  setSimulation: (simulationId) => {
    const { companySetup, activePersona } = get();
    const chatStore = useChatStore.getState();
    const docStore = useDocumentStore.getState();

    chatStore.clearMessages();

    if (!simulationId) {
      // Revert to default documents
      if (companySetup) {
        if (activePersona.id === 'private-markets') {
          docStore.setCompanyContext(companySetup.name, privateMarketDocuments);
        } else {
          docStore.setCompanyContext(companySetup.name);
        }
      }
      set({ activeSimulation: null });
      return;
    }

    const sim = simulations.find((s) => s.id === simulationId);
    if (!sim) return;

    // Swap documents to simulation-specific set
    const simDocs = simulationDocumentSets[sim.documentSetId];
    if (simDocs && companySetup) {
      docStore.setCompanyContext(companySetup.name, simDocs);
    }

    set({ activeSimulation: sim });
  },
}));
