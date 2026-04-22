import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts';
import type { SimulationDefinitionBO } from '@/types/simulation/SimulationBO.ts';

// Hardcoded simulation definitions per persona
export const PERSONA_SIMULATIONS: Record<PersonaTypeENUM, SimulationDefinitionBO[]> = {
  CREDIT_TRADER_SELL: [
    {
      id: 'ct-pre-market',
      label: 'Pre-Market Preparation',
      timeRange: "Review yesterday's losses and calibrate today's strategy",
      persona: 'CREDIT_TRADER_SELL',
      questions: [
        'Why did I lose 8 RFQs to BlackRock yesterday?',
        'Is my 10-year pricing model still competitive?',
        'Which clients should I be more aggressive with today?',
        "What's my win rate trending over the last week?",
        'Do I have room to take on more inventory?',
      ],
    },
    {
      id: 'ct-rfq-quoting',
      label: 'RFQ Quoting',
      timeRange: 'Monitor live win rates and adjust spreads in real time',
      persona: 'CREDIT_TRADER_SELL',
      questions: [
        "What's my win rate so far today?",
        'Am I losing to the same client repeatedly?',
        'Should I tighten my spreads?',
        'Am I on track for my P&L target?',
      ],
    },
    {
      id: 'ct-trade-execution',
      label: 'Trade Execution',
      timeRange: 'Analyze individual trade outcomes and competitor pricing',
      persona: 'CREDIT_TRADER_SELL',
      questions: [
        'Why did I lose that trade?',
        'Was I off by 1bp or 10bps?',
        'Who won it—JPM or Goldman?',
        'Should I adjust my next quote to this client?',
      ],
    },
    {
      id: 'ct-end-of-day',
      label: 'End Of Day Analysis',
      timeRange: 'Evaluate daily performance and identify improvement areas',
      persona: 'CREDIT_TRADER_SELL',
      questions: [
        'What was my actual win rate today?',
        'Which clients am I consistently losing to?',
        'Am I less competitive on 10Y vs 5Y bonds?',
        'What should I change tomorrow?',
        'How do I compare to competitors?',
      ],
    },
  ],
  SALES_TRADER_SELL: [
    {
      id: 'st-pre-market',
      label: 'Pre-Market Preparation',
      timeRange: 'Identify key clients and plan proactive outreach',
      persona: 'SALES_TRADER_SELL',
      questions: [
        'Which clients are at risk of reducing wallet share?',
        "What's our win rate with Wellington vs. other top 10 clients?",
        'Which clients should I call proactively today?',
        'Generate a TCA report for BlackRock',
      ],
    },
    {
      id: 'st-client-interaction',
      label: 'Client Interaction & RFQ Routing',
      timeRange: 'Assess pricing competitiveness and guide trader quotes',
      persona: 'SALES_TRADER_SELL',
      questions: [
        'How competitive are our quotes compared to the street?',
        'Which traders should I route this RFQ to?',
        'What guidance should I give the desk on pricing?',
        'Are we winning or losing on this client segment?',
      ],
    },
    {
      id: 'st-post-trade',
      label: 'Post-Trade Follow-Up',
      timeRange: 'Investigate lost trades and benchmark execution quality',
      persona: 'SALES_TRADER_SELL',
      questions: [
        'Why did we lose that trade to the client?',
        'How did our execution quality compare?',
        'What feedback should I share with the client?',
        'Are there any client complaints to address?',
      ],
    },
    {
      id: 'st-end-of-day',
      label: 'End Of Day Client Review',
      timeRange: 'Summarize client activity and prioritize for tomorrow',
      persona: 'SALES_TRADER_SELL',
      questions: [
        'How did my top clients perform today?',
        'Which clients should I follow up with tomorrow?',
        'What were the key wins and losses today?',
        'Are there any urgent client issues to address?',
      ],
    },
    {
      id: 'st-relationship',
      label: 'Client Relationship Management',
      timeRange: 'Track wallet share trends and prove value to clients',
      persona: 'SALES_TRADER_SELL',
      questions: [
        'Which clients have reduced activity this month?',
        'Who are my most profitable clients?',
        'What new products should I pitch to existing clients?',
        'Are there cross-sell opportunities I should pursue?',
      ],
    },
  ],
  PORTFOLIO_MANAGER_BUY: [
    {
      id: 'pm-portfolio-review',
      label: 'Portfolio Review & Investment Decisions',
      timeRange: 'Assess risk exposure and identify rebalancing needs',
      persona: 'PORTFOLIO_MANAGER_BUY',
      questions: [
        'What is my current portfolio risk exposure?',
        'Which positions need rebalancing?',
        'Are there any concentration risks I should address?',
        'How does my portfolio compare to benchmark?',
      ],
    },
    {
      id: 'pm-rfq-initiation',
      label: 'RFQ Initiation',
      timeRange: 'Select optimal dealers and launch competitive RFQs',
      persona: 'PORTFOLIO_MANAGER_BUY',
      questions: [
        'Which dealers should I include in my next RFQ?',
        'What spread should I expect for this trade?',
        'How have similar trades performed recently?',
        'Which dealers have the best fill rates for this asset class?',
      ],
    },
    {
      id: 'pm-quote-comparison',
      label: 'Quote Comparison & Execution',
      timeRange: 'Compare dealer quotes and validate execution quality',
      persona: 'PORTFOLIO_MANAGER_BUY',
      questions: [
        'Which dealer is offering the best price?',
        'How do these quotes compare to market mid?',
        'Should I wait for better pricing?',
        'What is the historical fill rate for each dealer?',
      ],
    },
    {
      id: 'pm-post-trade',
      label: 'Post-Trade Review',
      timeRange: 'Evaluate dealer performance and optimize trading costs',
      persona: 'PORTFOLIO_MANAGER_BUY',
      questions: [
        'Which dealer gave me best execution yesterday?',
        'Compare JPM vs. Mizuho on IG corporate bonds this week',
        'Did I beat market benchmarks yesterday?',
        'Show me wallet share breakdown by dealer',
      ],
    },
    {
      id: 'pm-compliance',
      label: 'Compliance & Reporting',
      timeRange: 'Generate best execution reports for auditors',
      persona: 'PORTFOLIO_MANAGER_BUY',
      questions: [
        'Generate compliance TCA report for Q1 2026',
        'Show me best execution documentation for recent trades',
        'Are there any trades that need additional justification?',
        'What is my overall execution quality score?',
      ],
    },
  ],
  TRADER_BUY: [
    {
      id: 'tb-portfolio-review',
      label: 'Portfolio Review & Investment Decisions',
      timeRange: 'Assess risk exposure and identify rebalancing needs',
      persona: 'TRADER_BUY',
      questions: [
        'What is my current portfolio risk exposure?',
        'Which positions need rebalancing?',
        'Are there any concentration risks I should address?',
        'How does my portfolio compare to benchmark?',
      ],
    },
    {
      id: 'tb-rfq-initiation',
      label: 'RFQ Initiation',
      timeRange: 'Select optimal dealers and launch competitive RFQs',
      persona: 'TRADER_BUY',
      questions: [
        'Which dealers should I include in my next RFQ?',
        'What spread should I expect for this trade?',
        'How have similar trades performed recently?',
        'Which dealers have the best fill rates for this asset class?',
      ],
    },
    {
      id: 'tb-quote-comparison',
      label: 'Quote Comparison & Execution',
      timeRange: 'Compare dealer quotes and validate execution quality',
      persona: 'TRADER_BUY',
      questions: [
        'Which dealer is offering the best price?',
        'How do these quotes compare to market mid?',
        'Should I wait for better pricing?',
        'What is the historical fill rate for each dealer?',
      ],
    },
    {
      id: 'tb-post-trade',
      label: 'Post-Trade Review',
      timeRange: 'Evaluate dealer performance and optimize trading costs',
      persona: 'TRADER_BUY',
      questions: [
        "What's my average execution cost by dealer this week?",
        'Show me fill rate by dealer',
        'Which dealers are underperforming on BBB 7-10Y bonds?',
        'Did I achieve best execution on recent trades?',
      ],
    },
    {
      id: 'tb-compliance',
      label: 'Compliance & Reporting',
      timeRange: 'Generate best execution reports for auditors',
      persona: 'TRADER_BUY',
      questions: [
        'Generate compliance TCA report for Q1 2026',
        'Show me best execution documentation for recent trades',
        'Are there any trades that need additional justification?',
        'What is my overall execution quality score?',
      ],
    },
  ],
};

export function getSimulationsForPersona(persona: PersonaTypeENUM): SimulationDefinitionBO[] {
  return PERSONA_SIMULATIONS[persona] || [];
}

export function getSimulationQuestions(persona: PersonaTypeENUM, simId: string): string[] {
  const simulations = getSimulationsForPersona(persona);
  const sim = simulations.find((s) => s.id === simId);
  return sim?.questions ?? [];
}
