import type { McpToolDef } from '@mf/core/functions/api/_mcp';
import {
  calculateLlc5YearCost,
  compareWyDeNm,
  calculateNonResidentCompliance,
  calculateForeignQualificationPenalty,
  getAllStatesSummary,
  type FounderResidency,
  type RegisteredAgentMode,
  type BookkeepingMode,
} from './llc-engine';

export const SITE_MCP_QUERIES: string[] = [
  'US LLC formation fee annual report franchise tax 5-year total cost calculator',
  'Wyoming vs Delaware vs New Mexico LLC 5-year cost comparison for non-US founders',
  'Non-resident foreign-owned single-member LLC IRS Form 5472 compliance cost and $25,000 penalty',
  'Foreign LLC qualification double-fee trap calculator for out-of-state formation',
  'All 50 US states and DC 2026 Secretary of State LLC statutory fee schedule',
];

export const SITE_MCP_TOOLS: McpToolDef[] = [
  {
    name: 'calculate_llc_5_year_cost',
    description:
      'Calculate Year-1, Years 2-5 annual recurring, and 5-year total US LLC cost across all 50 states + DC, including Secretary of State fees, Registered Agent, bookkeeping/Form 5472 CPA, foreign qualification trap penalties, and comparisons against Wyoming, Delaware, New Mexico, and California.',
    inputSchema: {
      type: 'object',
      properties: {
        formationState: { type: 'string', description: 'Two-letter US state/DC code for LLC formation (e.g., WY, DE, NM, CA, TX, NY, FL).' },
        operatingState: { type: 'string', description: 'Two-letter US state code where physically operating, or REMOTE for non-US remote founders.' },
        founderType: { type: 'string', enum: ['us-resident', 'non-resident'], description: 'US resident vs. Non-US founder (triggers IRS Form 5472 + physical RA requirement).' },
        registeredAgentMode: { type: 'string', enum: ['self', 'budget', 'managed'], description: 'self ($0, US residents only), budget ($49/yr), or managed ($125/yr).' },
        bookkeepingMode: { type: 'string', enum: ['diy', 'software', 'cpa-5472'], description: 'diy ($0), software ($240/yr), or cpa-5472 ($800/yr).' },
        includeDomainEmail: { type: 'boolean', description: 'Add $15/yr custom domain and business email allocation (default false).' },
      },
      required: ['formationState'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateLlc5YearCost({
        formationState: String(args.formationState || 'WY'),
        operatingState: args.operatingState ? String(args.operatingState) : undefined,
        founderType: (String(args.founderType || 'us-resident') === 'non-resident' ? 'non-resident' : 'us-resident') as FounderResidency,
        registeredAgentMode: (['self', 'budget', 'managed'].includes(String(args.registeredAgentMode))
          ? String(args.registeredAgentMode)
          : 'budget') as RegisteredAgentMode,
        bookkeepingMode: (['diy', 'software', 'cpa-5472'].includes(String(args.bookkeepingMode))
          ? String(args.bookkeepingMode)
          : 'diy') as BookkeepingMode,
        includeDomainEmail: Boolean(args.includeDomainEmail),
      });
    },
  },
  {
    name: 'compare_wyoming_delaware_new_mexico',
    description:
      'Compare 5-year statutory and all-in LLC costs across Wyoming, Delaware, and New Mexico for US and Non-US founders, including privacy tier, charging-order protection, and Delaware VC C-Corp conversion caveats.',
    inputSchema: {
      type: 'object',
      properties: {
        founderType: { type: 'string', enum: ['us-resident', 'non-resident'], description: 'Founder residency status (default non-resident).' },
        registeredAgentMode: { type: 'string', enum: ['self', 'budget', 'managed'], description: 'Registered agent tier (default budget).' },
        bookkeepingMode: { type: 'string', enum: ['diy', 'software', 'cpa-5472'], description: 'Tax/bookkeeping tier (default cpa-5472).' },
        planningVcFundraise: { type: 'boolean', description: 'Whether founder plans to raise institutional US venture capital.' },
        priority: { type: 'string', enum: ['lowest-cost', 'asset-protection', 'vc-ready'], description: 'Primary decision objective (default asset-protection).' },
      },
    },
    handler: async (args: Record<string, unknown>) => {
      return compareWyDeNm({
        founderType: (String(args.founderType || 'non-resident') === 'us-resident' ? 'us-resident' : 'non-resident') as FounderResidency,
        registeredAgentMode: (['self', 'budget', 'managed'].includes(String(args.registeredAgentMode))
          ? String(args.registeredAgentMode)
          : 'budget') as RegisteredAgentMode,
        bookkeepingMode: (['diy', 'software', 'cpa-5472'].includes(String(args.bookkeepingMode))
          ? String(args.bookkeepingMode)
          : 'cpa-5472') as BookkeepingMode,
        planningVcFundraise: Boolean(args.planningVcFundraise),
        priority: (['lowest-cost', 'asset-protection', 'vc-ready'].includes(String(args.priority))
          ? String(args.priority)
          : 'asset-protection') as 'lowest-cost' | 'asset-protection' | 'vc-ready',
      });
    },
  },
  {
    name: 'calculate_non_resident_form_5472_cost',
    description:
      'Estimate Year-1 and 5-year compliance budgets for a foreign-owned US LLC (single-member disregarded Form 5472 + Pro-Forma 1120 vs. multi-member Form 1065 partnership) and quantify IRC § 6038A $25,000 late-filing penalty exposure.',
    inputSchema: {
      type: 'object',
      properties: {
        formationState: { type: 'string', description: 'Two-letter state code (default WY).' },
        entityStructure: { type: 'string', enum: ['single-member-disregarded', 'multi-member-partnership'], description: 'Tax classification (default single-member-disregarded).' },
        serviceTier: { type: 'string', enum: ['diy-ein-only', 'cpa-5472-bundle', 'full-managed-bundle'], description: 'Compliance handling tier (default cpa-5472-bundle).' },
        hasUsBankAndItin: { type: 'boolean', description: 'Whether founder already has US business address/banking.' },
        reportableTransactionCount: { type: 'number', description: 'Annual owner/foreign-affiliate capital transfers (1 to 200).' },
      },
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateNonResidentCompliance({
        formationState: String(args.formationState || 'WY'),
        entityStructure:
          String(args.entityStructure) === 'multi-member-partnership'
            ? 'multi-member-partnership'
            : 'single-member-disregarded',
        serviceTier: (['diy-ein-only', 'cpa-5472-bundle', 'full-managed-bundle'].includes(String(args.serviceTier))
          ? String(args.serviceTier)
          : 'cpa-5472-bundle') as 'diy-ein-only' | 'cpa-5472-bundle' | 'full-managed-bundle',
        hasUsBankAndItin: Boolean(args.hasUsBankAndItin),
        reportableTransactionCount: args.reportableTransactionCount !== undefined ? Number(args.reportableTransactionCount) : 4,
      });
    },
  },
  {
    name: 'calculate_foreign_qualification_penalty',
    description:
      'Quantify the 5-year double-filing cost penalty when a US resident forms an LLC out of state (e.g., Wyoming or Delaware) while physically operating in their home state (e.g., California, New York, Texas).',
    inputSchema: {
      type: 'object',
      properties: {
        homeState: { type: 'string', description: 'Two-letter code of the US state where the founder lives/operates.' },
        outOfStateFormation: { type: 'string', description: 'Two-letter code of the proposed out-of-state formation jurisdiction (e.g., WY, DE, NM).' },
        registeredAgentAnnual: { type: 'number', description: 'Annual registered agent fee per state in USD (default 125).' },
      },
      required: ['homeState', 'outOfStateFormation'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateForeignQualificationPenalty({
        homeState: String(args.homeState || 'CA'),
        outOfStateFormation: String(args.outOfStateFormation || 'WY'),
        registeredAgentAnnual: args.registeredAgentAnnual !== undefined ? Number(args.registeredAgentAnnual) : 125,
      });
    },
  },
  {
    name: 'list_us_llc_state_fees',
    description:
      'Return the verified 2026 Secretary of State LLC fee dataset for all 50 US states + District of Columbia (51 jurisdictions) with formation fee, annual/biennial report or franchise tax, 5-year statutory total, foreign qualification fee, and privacy tier.',
    inputSchema: {
      type: 'object',
      properties: {
        privacyTier: {
          type: 'string',
          enum: ['all', 'Anonymous / High', 'Moderate', 'Public Member Roster'],
          description: 'Optional filter by public-record privacy tier (default all).',
        },
      },
    },
    handler: async (args: Record<string, unknown>) => {
      const all = getAllStatesSummary();
      const tier = String(args.privacyTier || 'all');
      const filtered = tier === 'all' ? all : all.filter((s) => s.privacyTier === tier);
      return {
        asOf: '2026-12',
        count: filtered.length,
        jurisdictions: filtered,
      };
    },
  },
];
