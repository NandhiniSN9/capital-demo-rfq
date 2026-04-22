// Client-side mock AI service — replaces the Express server for static deployments
import revenueAnalysis from '@/data/responses/revenue-analysis.json';
import creditAnalysis from '@/data/responses/credit-analysis.json';
import profitability from '@/data/responses/profitability.json';
import cashFlow from '@/data/responses/cash-flow.json';
import riskFactors from '@/data/responses/risk-factors.json';
import managementGuidance from '@/data/responses/management-guidance.json';
import debtStructure from '@/data/responses/debt-structure.json';
import valuation from '@/data/responses/valuation.json';
import competitivePosition from '@/data/responses/competitive-position.json';
import fallbackGeneral from '@/data/responses/fallback-general.json';
import businessOutlookChange from '@/data/responses/business-outlook-change.json';
import managementTone from '@/data/responses/management-tone.json';
import analystMarginQuestions from '@/data/responses/analyst-margin-questions.json';
import estimateComparison from '@/data/responses/estimate-comparison.json';
import covenantHeadroom from '@/data/responses/covenant-headroom.json';
import dscrCalculation from '@/data/responses/dscr-calculation.json';
import debtMaturities from '@/data/responses/debt-maturities.json';
import dividendCovenants from '@/data/responses/dividend-covenants.json';
import dcmCapitalStructure from '@/data/responses/dcm-capital-structure.json';
import dcmProformaLeverage from '@/data/responses/dcm-proforma-leverage.json';
import dcmCovenantAnalysis from '@/data/responses/dcm-covenant-analysis.json';
import dcmCreditSpreads from '@/data/responses/dcm-credit-spreads.json';
import pmNormalizedEbitda from '@/data/responses/pm-normalized-ebitda.json';
import pmCustomerConcentration from '@/data/responses/pm-customer-concentration.json';
import pmLtmGrowthMargin from '@/data/responses/pm-ltm-growth-margin.json';
import pmKeyPersonRisk from '@/data/responses/pm-key-person-risk.json';
// Simulation responses — Pre-Earnings
import simPreEarningsKpis from '@/data/responses/sim-pre-earnings-kpis.json';
import simPreEarningsConsensus from '@/data/responses/sim-pre-earnings-consensus.json';
import simPreEarningsNarrative from '@/data/responses/sim-pre-earnings-narrative.json';
import simPreEarningsGuidanceHistory from '@/data/responses/sim-pre-earnings-guidance-history.json';
import simPreEarningsPositioning from '@/data/responses/sim-pre-earnings-positioning.json';
// Simulation responses — Earnings Print Day
import simEarningsBeatMiss from '@/data/responses/sim-earnings-beat-miss.json';
import simEarningsVariance from '@/data/responses/sim-earnings-variance.json';
import simEarningsMargins from '@/data/responses/sim-earnings-margins.json';
import simEarningsGuidanceChanges from '@/data/responses/sim-earnings-guidance-changes.json';
import simEarningsOneTimeItems from '@/data/responses/sim-earnings-one-time-items.json';
import simEarningsTonePressRelease from '@/data/responses/sim-earnings-tone-press-release.json';
// Simulation responses — Earnings Call Analysis
import simCallEmphasis from '@/data/responses/sim-call-emphasis.json';
import simCallDeflection from '@/data/responses/sim-call-deflection.json';
import simCallConsistency from '@/data/responses/sim-call-consistency.json';
import simCallInitiatives from '@/data/responses/sim-call-initiatives.json';
import simCallToneComparison from '@/data/responses/sim-call-tone-comparison.json';
// Simulation responses — Post-Earnings Analysis
import simPost10qReveal from '@/data/responses/sim-post-10q-reveal.json';
import simPostPositionDecision from '@/data/responses/sim-post-position-decision.json';
import simPostThesisAssessment from '@/data/responses/sim-post-thesis-assessment.json';
import simPostAnalystRevisions from '@/data/responses/sim-post-analyst-revisions.json';
import simPostStockReaction from '@/data/responses/sim-post-stock-reaction.json';
import simPostSectorImplications from '@/data/responses/sim-post-sector-implications.json';
import simPostCatalystPath from '@/data/responses/sim-post-catalyst-path.json';
// Sell-Side Simulation responses — Pre-Earnings
import ssPreEarningsConsensus from '@/data/responses/ss-pre-earnings-consensus.json';
import ssPreEarningsPublishedVsStreet from '@/data/responses/ss-pre-earnings-published-vs-street.json';
import ssPreEarningsDebatePoints from '@/data/responses/ss-pre-earnings-debate-points.json';
import ssPreEarningsDifferentiatedQuestion from '@/data/responses/ss-pre-earnings-differentiated-question.json';
import ssPreEarningsClientPositioning from '@/data/responses/ss-pre-earnings-client-positioning.json';
import ssPreEarningsPriceDriver from '@/data/responses/ss-pre-earnings-price-driver.json';
// Sell-Side Simulation responses — Earnings Print Day
import ssEpBeatMissPublished from '@/data/responses/ss-ep-beat-miss-published.json';
import ssEpVsConsensus from '@/data/responses/ss-ep-vs-consensus.json';
import ssEpVarianceDrivers from '@/data/responses/ss-ep-variance-drivers.json';
import ssEpGuidanceUpdate from '@/data/responses/ss-ep-guidance-update.json';
import ssEpClientQuestions from '@/data/responses/ss-ep-client-questions.json';
import ssEpRatingChange from '@/data/responses/ss-ep-rating-change.json';
// Sell-Side Simulation responses — Earnings Call Analysis
import ssEcQuestionsToAsk from '@/data/responses/ss-ec-questions-to-ask.json';
import ssEcToneConsistency from '@/data/responses/ss-ec-tone-consistency.json';
import ssEcEmphasisDeflection from '@/data/responses/ss-ec-emphasis-deflection.json';
import ssEcToneVsPrior from '@/data/responses/ss-ec-tone-vs-prior.json';
import ssEcIncrementalInfo from '@/data/responses/ss-ec-incremental-info.json';
import ssEcTradingCatalysts from '@/data/responses/ss-ec-trading-catalysts.json';
// Sell-Side Simulation responses — Post-Earnings Analysis
import ssPeRatingDecision from '@/data/responses/ss-pe-rating-decision.json';
import ssPePriceTarget from '@/data/responses/ss-pe-price-target.json';
import ssPeThesisUpdate from '@/data/responses/ss-pe-thesis-update.json';
import ssPePeerImplications from '@/data/responses/ss-pe-peer-implications.json';
import ssPeValuationAssessment from '@/data/responses/ss-pe-valuation-assessment.json';
import ssPeCatalystPath from '@/data/responses/ss-pe-catalyst-path.json';
import ssPeAnalystConsensus from '@/data/responses/ss-pe-analyst-consensus.json';
// Credit Analyst Simulation responses — Balance Sheet Analysis
import crBsNetWorth from '@/data/responses/cr-bs-net-worth.json';
import crBsWorkingCapital from '@/data/responses/cr-bs-working-capital.json';
import crBsCurrentRatio from '@/data/responses/cr-bs-current-ratio.json';
import crBsAssetDeterioration from '@/data/responses/cr-bs-asset-deterioration.json';
import crBsDebtEquity from '@/data/responses/cr-bs-debt-equity.json';
// Credit Analyst Simulation responses — Income Statement Analysis
import crIsRevenueTrend from '@/data/responses/cr-is-revenue-trend.json';
import crIsRevenueDrivers from '@/data/responses/cr-is-revenue-drivers.json';
import crIsGrossMargins from '@/data/responses/cr-is-gross-margins.json';
import crIsOpexControl from '@/data/responses/cr-is-opex-control.json';
import crIsProfitability from '@/data/responses/cr-is-profitability.json';
import crIsIndustryComparison from '@/data/responses/cr-is-industry-comparison.json';
// Credit Analyst Simulation responses — Cash Flow Statement Analysis
import crCfOperatingConsistency from '@/data/responses/cr-cf-operating-consistency.json';
import crCfDebtService from '@/data/responses/cr-cf-debt-service.json';
import crCfNegativeTrends from '@/data/responses/cr-cf-negative-trends.json';
import crCfVolatility from '@/data/responses/cr-cf-volatility.json';
import crCfFreeCashFlow from '@/data/responses/cr-cf-free-cash-flow.json';
import crCfCovenantCompliance from '@/data/responses/cr-cf-covenant-compliance.json';
// Credit Analyst Simulation responses — Credit Agreement & Covenant Analysis
import crCovDefinitions from '@/data/responses/cr-cov-definitions.json';
import crCovHeadroom from '@/data/responses/cr-cov-headroom.json';
import crCovEbitdaAddbacks from '@/data/responses/cr-cov-ebitda-addbacks.json';
import crCovDefaultTriggers from '@/data/responses/cr-cov-default-triggers.json';
import crCovBreachRisk from '@/data/responses/cr-cov-breach-risk.json';
import crCovCureProvisions from '@/data/responses/cr-cov-cure-provisions.json';
// DCM Analyst Simulation responses — Balance Sheet Analysis
import dcmBsDebtCapacity from '@/data/responses/dcm-bs-debt-capacity.json';
import dcmBsDebtEquityRatio from '@/data/responses/dcm-bs-debt-equity-ratio.json';
import dcmBsCapitalStructure from '@/data/responses/dcm-bs-capital-structure.json';
import dcmBsCreditRating from '@/data/responses/dcm-bs-credit-rating.json';
import dcmBsComparableOfferings from '@/data/responses/dcm-bs-comparable-offerings.json';
// DCM Analyst Simulation responses — Income Statement Analysis
import dcmIsEbitdaSufficiency from '@/data/responses/dcm-is-ebitda-sufficiency.json';
import dcmIsEarningsStability from '@/data/responses/dcm-is-earnings-stability.json';
import dcmIsInterestCoverage from '@/data/responses/dcm-is-interest-coverage.json';
import dcmIsPeerComparison from '@/data/responses/dcm-is-peer-comparison.json';
import dcmIsCreditSpread from '@/data/responses/dcm-is-credit-spread.json';
// DCM Analyst Simulation responses — Cash Flow Analysis
import dcmCfUseOfProceeds from '@/data/responses/dcm-cf-use-of-proceeds.json';
import dcmCfMaturities from '@/data/responses/dcm-cf-maturities.json';
import dcmCfDebtService from '@/data/responses/dcm-cf-debt-service.json';
import dcmCfCapitalNeeds from '@/data/responses/dcm-cf-capital-needs.json';
import dcmCfRefinancing from '@/data/responses/dcm-cf-refinancing.json';
// DCM Analyst Simulation responses — Credit Agreement & Market Terms Analysis
import dcmMtMaturity from '@/data/responses/dcm-mt-maturity.json';
import dcmMtYield from '@/data/responses/dcm-mt-yield.json';
import dcmMtSecuredUnsecured from '@/data/responses/dcm-mt-secured-unsecured.json';
import dcmMtCovenants from '@/data/responses/dcm-mt-covenants.json';
import dcmMtMarketSize from '@/data/responses/dcm-mt-market-size.json';
import dcmMtMakeWhole from '@/data/responses/dcm-mt-make-whole.json';
import dcmMtCapitalStructureFit from '@/data/responses/dcm-mt-capital-structure-fit.json';
// Private Markets Analyst Simulation responses — Exploratory Due Diligence
import pmEddThesisFit from '@/data/responses/pm-edd-thesis-fit.json';
import pmEddCompanySize from '@/data/responses/pm-edd-company-size.json';
import pmEddValuation from '@/data/responses/pm-edd-valuation.json';
import pmEddRedFlags from '@/data/responses/pm-edd-red-flags.json';
import pmEddValueAdd from '@/data/responses/pm-edd-value-add.json';
import pmEddCompetitiveLandscape from '@/data/responses/pm-edd-competitive-landscape.json';
// Private Markets Analyst Simulation responses — Financial Due Diligence
import pmFddNormalizedEbitda from '@/data/responses/pm-fdd-normalized-ebitda.json';
import pmFddHiddenLiabilities from '@/data/responses/pm-fdd-hidden-liabilities.json';
import pmFddRevenueRecurring from '@/data/responses/pm-fdd-revenue-recurring.json';
import pmFddQualityOfEarnings from '@/data/responses/pm-fdd-quality-of-earnings.json';
import pmFddAccountingPractices from '@/data/responses/pm-fdd-accounting-practices.json';
import pmFddWorkingCapital from '@/data/responses/pm-fdd-working-capital.json';
import pmFddDebtCapacity from '@/data/responses/pm-fdd-debt-capacity.json';

export interface MockResponse {
  id: string;
  matchKeywords: string[];
  matchThreshold: number;
  summary: string;
  detailedAnalysis: string;
  citations: any[];
  calculations?: any[];
  sourceExcerpts: any[];
  confidence: 'high' | 'medium' | 'low';
  confidenceReason: string;
  assumptions: string[];
  relatedQuestions: string[];
}

const responseLibrary: MockResponse[] = [
  businessOutlookChange,
  managementTone,
  analystMarginQuestions,
  estimateComparison,
  covenantHeadroom,
  dscrCalculation,
  debtMaturities,
  dividendCovenants,
  dcmCapitalStructure,
  dcmProformaLeverage,
  dcmCovenantAnalysis,
  dcmCreditSpreads,
  pmNormalizedEbitda,
  pmCustomerConcentration,
  pmLtmGrowthMargin,
  pmKeyPersonRisk,
  revenueAnalysis,
  creditAnalysis,
  profitability,
  cashFlow,
  riskFactors,
  managementGuidance,
  debtStructure,
  valuation,
  competitivePosition,
  fallbackGeneral,
  // Simulation responses
  simPreEarningsKpis,
  simPreEarningsConsensus,
  simPreEarningsNarrative,
  simPreEarningsGuidanceHistory,
  simPreEarningsPositioning,
  simEarningsBeatMiss,
  simEarningsVariance,
  simEarningsMargins,
  simEarningsGuidanceChanges,
  simEarningsOneTimeItems,
  simEarningsTonePressRelease,
  simCallEmphasis,
  simCallDeflection,
  simCallConsistency,
  simCallInitiatives,
  simCallToneComparison,
  simPost10qReveal,
  simPostPositionDecision,
  simPostThesisAssessment,
  simPostAnalystRevisions,
  simPostStockReaction,
  simPostSectorImplications,
  simPostCatalystPath,
  // Sell-Side Simulation responses
  ssPreEarningsConsensus,
  ssPreEarningsPublishedVsStreet,
  ssPreEarningsDebatePoints,
  ssPreEarningsDifferentiatedQuestion,
  ssPreEarningsClientPositioning,
  ssPreEarningsPriceDriver,
  ssEpBeatMissPublished,
  ssEpVsConsensus,
  ssEpVarianceDrivers,
  ssEpGuidanceUpdate,
  ssEpClientQuestions,
  ssEpRatingChange,
  ssEcQuestionsToAsk,
  ssEcToneConsistency,
  ssEcEmphasisDeflection,
  ssEcToneVsPrior,
  ssEcIncrementalInfo,
  ssEcTradingCatalysts,
  ssPeRatingDecision,
  ssPePriceTarget,
  ssPeThesisUpdate,
  ssPePeerImplications,
  ssPeValuationAssessment,
  ssPeCatalystPath,
  ssPeAnalystConsensus,
  // Credit Analyst Simulation responses
  crBsNetWorth,
  crBsWorkingCapital,
  crBsCurrentRatio,
  crBsAssetDeterioration,
  crBsDebtEquity,
  crIsRevenueTrend,
  crIsRevenueDrivers,
  crIsGrossMargins,
  crIsOpexControl,
  crIsProfitability,
  crIsIndustryComparison,
  crCfOperatingConsistency,
  crCfDebtService,
  crCfNegativeTrends,
  crCfVolatility,
  crCfFreeCashFlow,
  crCfCovenantCompliance,
  crCovDefinitions,
  crCovHeadroom,
  crCovEbitdaAddbacks,
  crCovDefaultTriggers,
  crCovBreachRisk,
  crCovCureProvisions,
  // DCM Analyst Simulation responses
  dcmBsDebtCapacity,
  dcmBsDebtEquityRatio,
  dcmBsCapitalStructure,
  dcmBsCreditRating,
  dcmBsComparableOfferings,
  dcmIsEbitdaSufficiency,
  dcmIsEarningsStability,
  dcmIsInterestCoverage,
  dcmIsPeerComparison,
  dcmIsCreditSpread,
  dcmCfUseOfProceeds,
  dcmCfMaturities,
  dcmCfDebtService,
  dcmCfCapitalNeeds,
  dcmCfRefinancing,
  dcmMtMaturity,
  dcmMtYield,
  dcmMtSecuredUnsecured,
  dcmMtCovenants,
  dcmMtMarketSize,
  dcmMtMakeWhole,
  dcmMtCapitalStructureFit,
  // Private Markets Analyst Simulation responses
  pmEddThesisFit,
  pmEddCompanySize,
  pmEddValuation,
  pmEddRedFlags,
  pmEddValueAdd,
  pmEddCompetitiveLandscape,
  pmFddNormalizedEbitda,
  pmFddHiddenLiabilities,
  pmFddRevenueRecurring,
  pmFddQualityOfEarnings,
  pmFddAccountingPractices,
  pmFddWorkingCapital,
  pmFddDebtCapacity,
] as MockResponse[];

// Simple string similarity (Dice coefficient) — replaces string-similarity package
function compareTwoStrings(a: string, b: string): number {
  const first = a.toLowerCase();
  const second = b.toLowerCase();
  if (first === second) return 1;
  if (first.length < 2 || second.length < 2) return 0;

  const firstBigrams = new Map<string, number>();
  for (let i = 0; i < first.length - 1; i++) {
    const bigram = first.substring(i, i + 2);
    firstBigrams.set(bigram, (firstBigrams.get(bigram) || 0) + 1);
  }

  let intersections = 0;
  for (let i = 0; i < second.length - 1; i++) {
    const bigram = second.substring(i, i + 2);
    const count = firstBigrams.get(bigram) || 0;
    if (count > 0) {
      firstBigrams.set(bigram, count - 1);
      intersections++;
    }
  }

  return (2 * intersections) / (first.length + second.length - 2);
}

function matchFromSubset(normalized: string, responses: MockResponse[]): MockResponse | null {
  // 1. Try direct keyword match
  for (const response of responses) {
    for (const keyword of response.matchKeywords) {
      if (normalized.includes(keyword.toLowerCase())) {
        return response;
      }
    }
  }

  // 2. Fuzzy similarity matching
  const scores = responses.map((r) => ({
    response: r,
    score: compareTwoStrings(normalized, r.matchKeywords.join(' ')),
  }));

  const best = scores.sort((a, b) => b.score - a.score)[0];
  if (best && best.score >= best.response.matchThreshold) {
    return best.response;
  }

  return null;
}

export function matchQuestion(question: string, simulationResponseIds?: string[]): MockResponse {
  const normalized = question.toLowerCase().replace(/[^\w\s]/g, '');

  // If simulation is active, try matching against simulation-scoped responses first
  if (simulationResponseIds && simulationResponseIds.length > 0) {
    const simResponses = responseLibrary.filter((r) => simulationResponseIds.includes(r.id));
    const simResult = matchFromSubset(normalized, simResponses);
    if (simResult) return simResult;
  }

  // Fall back to full library
  const result = matchFromSubset(normalized, responseLibrary);
  if (result) return result;

  // Final fallback
  const fallback = responseLibrary.find((r) => r.id === 'fallback-general');
  return fallback || responseLibrary[0];
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onMetadata: (metadata: any) => void;
  onDone: () => void;
}

export interface StreamOptions {
  companyName?: string;
  simulationResponseIds?: string[];
}

/** Replace all occurrences of default placeholder company names with the real company name */
export function rebrandText(text: string, companyName: string): string {
  return text
    .replace(/Apex Manufacturing Group/g, companyName)
    .replace(/Pinnacle Infrastructure Holdings/g, companyName)
    .replace(/Meridian Healthcare/g, companyName)
    .replace(/Salesforce Inc\./g, companyName)
    .replace(/Salesforce's/g, `${companyName}'s`)
    .replace(/Salesforce/g, companyName)
    .replace(/Acme Corporation/g, companyName)
    .replace(/Acme's/g, `${companyName}'s`)
    .replace(/Acme/g, companyName);
}

export function rebrandMetadata(metadata: any, companyName: string): any {
  const rebrand = (val: unknown): unknown => {
    if (typeof val === 'string') return rebrandText(val, companyName);
    if (Array.isArray(val)) return val.map(rebrand);
    if (val && typeof val === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val)) out[k] = rebrand(v);
      return out;
    }
    return val;
  };
  return rebrand(metadata);
}

/**
 * Simulate a streaming AI response entirely on the client.
 * Chunks the response text and delivers tokens at ~15ms intervals.
 */
export function streamMockResponse(
  question: string,
  callbacks: StreamCallbacks,
  options?: StreamOptions
): () => void {
  const response = matchQuestion(question, options?.simulationResponseIds);
  let fullText = `${response.summary}\n\n${response.detailedAnalysis}`;

  if (options?.companyName) {
    fullText = rebrandText(fullText, options.companyName);
  }

  // Split into small chunks (3-6 chars, word-boundary aware)
  const chunks: string[] = [];
  let i = 0;
  while (i < fullText.length) {
    const chunkSize = Math.floor(Math.random() * 4) + 3;
    let end = Math.min(i + chunkSize, fullText.length);
    if (end < fullText.length) {
      const nextSpace = fullText.indexOf(' ', end);
      if (nextSpace !== -1 && nextSpace - i < 10) {
        end = nextSpace + 1;
      }
    }
    chunks.push(fullText.slice(i, end));
    i = end;
  }

  let chunkIndex = 0;
  let cancelled = false;
  const intervalMs = 15;

  const interval = setInterval(() => {
    if (cancelled) {
      clearInterval(interval);
      return;
    }

    if (chunkIndex >= chunks.length) {
      let metadata = {
        citations: response.citations,
        calculations: response.calculations || [],
        sourceExcerpts: response.sourceExcerpts,
        confidence: response.confidence,
        confidenceReason: response.confidenceReason,
        assumptions: response.assumptions,
        relatedQuestions: response.relatedQuestions,
      };
      if (options?.companyName) {
        metadata = rebrandMetadata(metadata, options.companyName);
      }
      callbacks.onMetadata(metadata);
      callbacks.onDone();
      clearInterval(interval);
      return;
    }

    callbacks.onToken(chunks[chunkIndex]);
    chunkIndex++;
  }, intervalMs);

  // Return a cancel function
  return () => {
    cancelled = true;
    clearInterval(interval);
  };
}
