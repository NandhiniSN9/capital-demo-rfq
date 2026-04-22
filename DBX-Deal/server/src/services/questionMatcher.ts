import { compareTwoStrings } from 'string-similarity';
import { readFileSync, readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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

let responseLibrary: MockResponse[] = [];

export function loadResponses(): void {
  const responsesDir = join(__dirname, '..', 'data', 'responses');
  try {
    const files = readdirSync(responsesDir).filter((f) => f.endsWith('.json'));
    responseLibrary = files.map((f) => {
      const content = readFileSync(join(responsesDir, f), 'utf-8');
      return JSON.parse(content) as MockResponse;
    });
    console.log(`Loaded ${responseLibrary.length} response templates`);
  } catch (err) {
    console.error('Failed to load responses:', err);
  }
}

export function matchQuestion(question: string, personaId?: string): MockResponse {
  const normalized = question.toLowerCase().replace(/[^\w\s]/g, '');

  // 1. Try direct keyword match (fast path)
  for (const response of responseLibrary) {
    for (const keyword of response.matchKeywords) {
      if (normalized.includes(keyword.toLowerCase())) {
        return response;
      }
    }
  }

  // 2. Fuzzy similarity matching
  const scores = responseLibrary.map((r) => ({
    response: r,
    score: compareTwoStrings(normalized, r.matchKeywords.join(' ')),
  }));

  const best = scores.sort((a, b) => b.score - a.score)[0];
  if (best && best.score >= best.response.matchThreshold) {
    return best.response;
  }

  // 3. Return fallback
  const fallback = responseLibrary.find((r) => r.id === 'fallback-general');
  if (fallback) return fallback;

  // Last resort: return first response
  return responseLibrary[0];
}

// Load on import
loadResponses();
