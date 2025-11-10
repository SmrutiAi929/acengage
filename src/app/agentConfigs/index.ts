import { aceNgageScenario } from './acengage';

import type { RealtimeAgent } from '@openai/agents/realtime';

// Map of scenario key -> array of RealtimeAgent objects
export const allAgentSets: Record<string, RealtimeAgent[]> = {
  AceNgage: aceNgageScenario,
};

export const defaultAgentSetKey = 'AceNgage';
