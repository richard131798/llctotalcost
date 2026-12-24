import {
  LLC_STATES,
  getStateByCode,
  getState5YrStatutory,
  type LlcStateRecord,
} from './llc-states-data.ts';

export type FounderResidency = 'us-resident' | 'non-resident';
export type RegisteredAgentMode = 'self' | 'budget' | 'managed';
export type BookkeepingMode = 'diy' | 'software' | 'cpa-5472';

export interface LlcCostInput {
  formationState: string;
  operatingState?: string; // 'SAME' | 'REMOTE' | 2-letter US state code
  founderType: FounderResidency;
  registeredAgentMode: RegisteredAgentMode;
  bookkeepingMode: BookkeepingMode;
  includeDomainEmail?: boolean;
}

export interface YearlyCostPoint {
  year: number;
  selected: number;
  wyoming: number;
  delaware: number;
  newMexico: number;
}

export interface Llc5YearResult {
  formationState: LlcStateRecord;
  operatingState: LlcStateRecord | null;
  founderType: FounderResidency;
  effectiveRaMode: RegisteredAgentMode;
  raClampedForNonResident: boolean;
  bookkeepingMode: BookkeepingMode;
  foreignQualificationTriggered: boolean;
  year1StateFees: number;
  annualStateFees: number;
  fiveYearStateStatutory: number;
  foreignYear1Cost: number;
  foreignAnnualCost: number;
  foreignFiveYearCost: number;
  annualRaCost: number;
  annualBookkeepingCost: number;
  annualDomainCost: number;
  year1Total: number;
  annualRecurring: number;
  fiveYearTotal: number;
  wyomingFiveYearTotal: number;
  delawareFiveYearTotal: number;
  newMexicoFiveYearTotal: number;
  californiaFiveYearTotal: number;
  savingsVsDelaware: number;
  savingsVsCalifornia: number;
  form5472Required: boolean;
  form5472LatePenaltyUsd: number;
  trajectory: YearlyCostPoint[];
  warnings: string[];
}

export const RA_ANNUAL_RATES: Record<RegisteredAgentMode, number> = {
  self: 0,
  budget: 49,
  managed: 125,
};

export const BOOKKEEPING_ANNUAL_RATES: Record<BookkeepingMode, number> = {
  diy: 0,
  software: 240,
  'cpa-5472': 800,
};

export const DOMAIN_EMAIL_ANNUAL_USD = 15;
export const FORM_5472_PENALTY_USD = 25000;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatUsd(n: number): string {
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Calculator 1: Core US LLC Formation, Annual Fee & 5-Year Total Cost Engine
 * Reconciles identically: year1Total + annualRecurring * 4 === fiveYearTotal.
 */
export function calculateLlc5YearCost(input: LlcCostInput): Llc5YearResult {
  const formationSt = getStateByCode(input.formationState);
  const founderType: FounderResidency =
    input.founderType === 'non-resident' ? 'non-resident' : 'us-resident';

  // Non-US founders cannot legally act as their own registered agent in a US state
  const raClampedForNonResident =
    founderType === 'non-resident' && input.registeredAgentMode === 'self';
  const effectiveRaMode: RegisteredAgentMode = raClampedForNonResident
    ? 'budget'
    : input.registeredAgentMode;

  const annualRaCost = RA_ANNUAL_RATES[effectiveRaMode] ?? 49;
  const annualBookkeepingCost = BOOKKEEPING_ANNUAL_RATES[input.bookkeepingMode] ?? 0;
  const annualDomainCost = input.includeDomainEmail ? DOMAIN_EMAIL_ANNUAL_USD : 0;

  // Determine whether operating state triggers Foreign LLC qualification double-fees
  const rawOp = String(input.operatingState || (founderType === 'non-resident' ? 'REMOTE' : formationSt.code))
    .trim()
    .toUpperCase();
  const hasDomesticOperatingNexus = rawOp !== 'REMOTE' && rawOp !== 'NONE' && rawOp !== 'SAME' && rawOp !== '';
  const operatingSt = hasDomesticOperatingNexus ? getStateByCode(rawOp) : null;
  const foreignQualificationTriggered = Boolean(
    operatingSt && operatingSt.code !== formationSt.code
  );

  // If you live/operate in State B but form in State A, you owe State B's foreign qualification + State B's annual report
  // AND you must maintain a commercial Registered Agent in State A (minimum $49/yr even if you tried Self $0 at home).
  const foreignStateInit = foreignQualificationTriggered && operatingSt ? operatingSt.foreignQualFee : 0;
  const foreignStateAnnual = foreignQualificationTriggered && operatingSt ? operatingSt.annualizedStateFee : 0;
  const extraOutOfStateRaAnnual = foreignQualificationTriggered
    ? effectiveRaMode === 'self'
      ? RA_ANNUAL_RATES.budget
      : RA_ANNUAL_RATES.budget
    : 0;

  const foreignYear1Cost = round2(foreignStateInit + foreignStateAnnual + extraOutOfStateRaAnnual);
  const foreignAnnualCost = round2(foreignStateAnnual + extraOutOfStateRaAnnual);
  const foreignFiveYearCost = round2(foreignYear1Cost + foreignAnnualCost * 4);

  const year1StateFees = round2(formationSt.formationFee + formationSt.annualizedStateFee);
  const annualStateFees = round2(formationSt.annualizedStateFee);
  const fiveYearStateStatutory = getState5YrStatutory(formationSt);

  const nonStateAnnual = annualRaCost + annualBookkeepingCost + annualDomainCost;

  const year1Total = round2(year1StateFees + nonStateAnnual + foreignYear1Cost);
  const annualRecurring = round2(annualStateFees + nonStateAnnual + foreignAnnualCost);
  const fiveYearTotal = round2(year1Total + annualRecurring * 4);

  // Benchmark curves (same founder profile & operating overhead, domestic single-state formation in WY/DE/NM/CA)
  const calcBenchmark5Yr = (code: string): number => {
    const st = getStateByCode(code);
    return round2(st.formationFee + (st.annualizedStateFee + nonStateAnnual) * 5);
  };

  const wySt = getStateByCode('WY');
  const deSt = getStateByCode('DE');
  const nmSt = getStateByCode('NM');

  const wyomingFiveYearTotal = calcBenchmark5Yr('WY');
  const delawareFiveYearTotal = calcBenchmark5Yr('DE');
  const newMexicoFiveYearTotal = calcBenchmark5Yr('NM');
  const californiaFiveYearTotal = calcBenchmark5Yr('CA');

  const savingsVsDelaware = round2(delawareFiveYearTotal - fiveYearTotal);
  const savingsVsCalifornia = round2(californiaFiveYearTotal - fiveYearTotal);

  const trajectory: YearlyCostPoint[] = [1, 2, 3, 4, 5].map((yr) => {
    const sel = round2(year1Total + annualRecurring * (yr - 1));
    const wy = round2(wySt.formationFee + (wySt.annualizedStateFee + nonStateAnnual) * yr);
    const de = round2(deSt.formationFee + (deSt.annualizedStateFee + nonStateAnnual) * yr);
    const nm = round2(nmSt.formationFee + (nmSt.annualizedStateFee + nonStateAnnual) * yr);
    return { year: yr, selected: sel, wyoming: wy, delaware: de, newMexico: nm };
  });

  const warnings: string[] = [];
  if (raClampedForNonResident) {
    warnings.push(
      'Non-US founders must maintain a physical Registered Agent in the formation state; Self ($0) was automatically upgraded to Budget RA ($49/yr).'
    );
  }
  if (foreignQualificationTriggered && operatingSt) {
    warnings.push(
      `Foreign LLC Trap: Forming in ${formationSt.name} while physically operating in ${operatingSt.name} adds ${formatUsd(foreignFiveYearCost)} over 5 years (${formatUsd(operatingSt.foreignQualFee)} foreign registration + ${formatUsd(operatingSt.annualizedStateFee)}/yr ${operatingSt.code} annual fees + $49/yr second RA).`
    );
  }
  if (founderType === 'non-resident') {
    warnings.push(
      'IRS Form 5472 + Pro-Forma Form 1120 mandatory every April 15 for foreign-owned single-member disregarded LLCs (IRC § 6038A late-filing penalty: $25,000 per missed return).'
    );
    if (input.bookkeepingMode === 'diy') {
      warnings.push(
        'DIY filing ($0) for Form 5472 carries high rejection risk because pro-forma Form 1120 + Form 5472 must be paper-mailed or faxed to the IRS Ogden unit—budgeting $800/yr for a Non-Resident CPA reduces $25,000 penalty exposure.'
      );
    }
  }
  if (formationSt.code === 'CA' || operatingSt?.code === 'CA') {
    warnings.push(
      'California Franchise Tax Board mandates $800/yr minimum LLC tax every year (first-year exemption expired Dec 31, 2023) plus $20 biennial Statement of Information.'
    );
  }
  if (formationSt.code === 'NY' || operatingSt?.code === 'NY') {
    warnings.push(
      'New York LLC Law § 206 requires 6-week county newspaper publication within 120 days ($200 upstate to $1,200+ in NYC) plus $50 Certificate of Publication.'
    );
  }

  return {
    formationState: formationSt,
    operatingState: operatingSt,
    founderType,
    effectiveRaMode,
    raClampedForNonResident,
    bookkeepingMode: input.bookkeepingMode,
    foreignQualificationTriggered,
    year1StateFees,
    annualStateFees,
    fiveYearStateStatutory,
    foreignYear1Cost,
    foreignAnnualCost,
    foreignFiveYearCost,
    annualRaCost,
    annualBookkeepingCost,
    annualDomainCost,
    year1Total,
    annualRecurring,
    fiveYearTotal,
    wyomingFiveYearTotal,
    delawareFiveYearTotal,
    newMexicoFiveYearTotal,
    californiaFiveYearTotal,
    savingsVsDelaware,
    savingsVsCalifornia,
    form5472Required: founderType === 'non-resident',
    form5472LatePenaltyUsd: founderType === 'non-resident' ? FORM_5472_PENALTY_USD : 0,
    trajectory,
    warnings,
  };
}

/**
 * Calculator 2: Head-to-Head Wyoming vs. Delaware vs. New Mexico 5-Year Comparison
 */
export interface WyDeNmInput {
  founderType: FounderResidency;
  registeredAgentMode: RegisteredAgentMode;
  bookkeepingMode: BookkeepingMode;
  planningVcFundraise: boolean;
  priority: 'lowest-cost' | 'asset-protection' | 'vc-ready';
}

export interface WyDeNmRow {
  code: 'WY' | 'DE' | 'NM';
  name: string;
  formationFee: number;
  annualStateFee: number;
  fiveYearStatutory: number;
  year1AllIn: number;
  annualAllIn: number;
  fiveYearAllIn: number;
  privacyTier: string;
  chargingOrderStrength: string;
  bestFor: string;
}

export interface WyDeNmResult {
  rows: WyDeNmRow[];
  recommendedCode: 'WY' | 'DE' | 'NM';
  recommendationTitle: string;
  recommendationReason: string;
  vcConversionCaveat: string;
  savingsNmVsDe: number;
  savingsWyVsDe: number;
}

export function compareWyDeNm(input: WyDeNmInput): WyDeNmResult {
  const baseParams = {
    founderType: input.founderType,
    registeredAgentMode: input.registeredAgentMode,
    bookkeepingMode: input.bookkeepingMode,
    operatingState: 'REMOTE',
    includeDomainEmail: false,
  };

  const wy = calculateLlc5YearCost({ ...baseParams, formationState: 'WY' });
  const de = calculateLlc5YearCost({ ...baseParams, formationState: 'DE' });
  const nm = calculateLlc5YearCost({ ...baseParams, formationState: 'NM' });

  const rows: WyDeNmRow[] = [
    {
      code: 'NM',
      name: 'New Mexico',
      formationFee: nm.formationState.formationFee,
      annualStateFee: nm.annualStateFees,
      fiveYearStatutory: nm.fiveYearStateStatutory,
      year1AllIn: nm.year1Total,
      annualAllIn: nm.annualRecurring,
      fiveYearAllIn: nm.fiveYearTotal,
      privacyTier: 'Anonymous (No member names on Articles)',
      chargingOrderStrength: 'Moderate (Standard ULLCA)',
      bestFor: 'Ultra-bootstrapped solo & non-US founders minimizing fixed state overhead ($50 over 5 yrs)',
    },
    {
      code: 'WY',
      name: 'Wyoming',
      formationFee: wy.formationState.formationFee,
      annualStateFee: wy.annualStateFees,
      fiveYearStatutory: wy.fiveYearStateStatutory,
      year1AllIn: wy.year1Total,
      annualAllIn: wy.annualRecurring,
      fiveYearAllIn: wy.fiveYearTotal,
      privacyTier: 'Anonymous (Members omitted from public registry)',
      chargingOrderStrength: 'Strongest (Explicit single-member charging-order statute)',
      bestFor: 'Most non-US SaaS, e-commerce, & consulting founders wanting low fees + strong privacy',
    },
    {
      code: 'DE',
      name: 'Delaware',
      formationFee: de.formationState.formationFee,
      annualStateFee: de.annualStateFees,
      fiveYearStatutory: de.fiveYearStateStatutory,
      year1AllIn: de.year1Total,
      annualAllIn: de.annualRecurring,
      fiveYearAllIn: de.fiveYearTotal,
      privacyTier: 'Anonymous (No member names on Certificate)',
      chargingOrderStrength: 'Strong (Court of Chancery corporate jurisprudence)',
      bestFor: 'Venture-track startups planning institutional funding or complex multi-class equity',
    },
  ];

  let recommendedCode: 'WY' | 'DE' | 'NM' = 'WY';
  let recommendationTitle = 'Wyoming LLC — Best Overall Balance for Bootstrapped & Non-US Founders';
  let recommendationReason = `Wyoming saves ${formatUsd(de.fiveYearTotal - wy.fiveYearTotal)} over Delaware across 5 years ($400 vs. $1,610 statutory) while providing anonymous public records and explicit single-member charging-order protection.`;

  if (input.planningVcFundraise || input.priority === 'vc-ready') {
    recommendedCode = 'DE';
    recommendationTitle = 'Delaware — Required Only If Raising Institutional VC (Consider C-Corp Directly)';
    recommendationReason =
      'Institutional US venture funds and accelerators expect Delaware Court of Chancery governance. However, most VCs require a Delaware C-Corp rather than an LLC, so skip forming an LLC first if raising priced equity within 12 months.';
  } else if (input.priority === 'lowest-cost') {
    recommendedCode = 'NM';
    recommendationTitle = 'New Mexico LLC — Lowest 5-Year Statutory Cost ($50 Total)';
    recommendationReason = `New Mexico eliminates annual state reports completely ($0/yr), saving ${formatUsd(wy.fiveYearTotal - nm.fiveYearTotal)} vs. Wyoming and ${formatUsd(de.fiveYearTotal - nm.fiveYearTotal)} vs. Delaware over 5 years while keeping member names off public filings.`;
  }

  return {
    rows,
    recommendedCode,
    recommendationTitle,
    recommendationReason,
    vcConversionCaveat:
      'VC Fundraising Caveat: Converting a Delaware LLC into a Delaware C-Corp later costs $1,500–$4,500 in legal fees and statutory conversion filings. If you plan to issue SAFE notes or raise venture capital, incorporate directly as a Delaware C-Corp instead of paying $300/yr for a Delaware LLC.',
    savingsNmVsDe: round2(de.fiveYearTotal - nm.fiveYearTotal),
    savingsWyVsDe: round2(de.fiveYearTotal - wy.fiveYearTotal),
  };
}

/**
 * Calculator 3: Non-Resident Foreign-Owned Disregarded LLC & IRS Form 5472 Compliance Budget
 */
export interface NonResidentComplianceInput {
  formationState: string;
  entityStructure: 'single-member-disregarded' | 'multi-member-partnership';
  serviceTier: 'diy-ein-only' | 'cpa-5472-bundle' | 'full-managed-bundle';
  hasUsBankAndItin?: boolean;
  reportableTransactionCount?: number;
}

export interface NonResidentComplianceResult {
  state: LlcStateRecord;
  year1StateFormation: number;
  annualStateFee: number;
  annualRaFee: number;
  einSetupCost: number;
  annualIrsFilingCost: number;
  itinOrAddressCost: number;
  year1Total: number;
  annualRecurring: number;
  fiveYearTotal: number;
  requiredIrsForms: string[];
  statutoryPenaltyPerMissedYear: number;
  threeYearUnfiledExposure: number;
  complianceRatioPct: number;
}

export function calculateNonResidentCompliance(
  input: NonResidentComplianceInput
): NonResidentComplianceResult {
  const st = getStateByCode(input.formationState);
  const isSingleMember = input.entityStructure === 'single-member-disregarded';
  const txCount = Math.max(1, Math.min(200, Number(input.reportableTransactionCount || 4)));

  let annualRaFee = 49;
  let einSetupCost = 0; // Free via IRS Form SS-4 fax/phone DIY
  let annualIrsFilingCost = 0;
  let itinOrAddressCost = input.hasUsBankAndItin ? 0 : 120; // Virtual US business address ($10/mo equiv)

  if (input.serviceTier === 'diy-ein-only') {
    annualRaFee = 49;
    einSetupCost = 0;
    annualIrsFilingCost = isSingleMember ? 0 : 350; // Partnership 1065 + K-1 rarely feasible at $0
  } else if (input.serviceTier === 'cpa-5472-bundle') {
    annualRaFee = 125;
    einSetupCost = 150;
    annualIrsFilingCost = isSingleMember ? 800 : 1400;
  } else {
    // Full managed formation + compliance bundle (e.g., doola Total Compliance style)
    annualRaFee = 125;
    einSetupCost = 197;
    annualIrsFilingCost = isSingleMember ? 1200 : 1850;
    itinOrAddressCost = 0; // Typically bundled with US business address
  }

  // Extra bookkeeping surcharge if high volume of owner/foreign-affiliate transfers (>25/yr)
  const complexityAddOn = txCount > 25 ? 250 : 0;
  const totalAnnualIrs = annualIrsFilingCost + complexityAddOn;

  const year1StateFormation = round2(st.formationFee + st.annualizedStateFee);
  const annualStateFee = round2(st.annualizedStateFee);

  const year1Total = round2(
    year1StateFormation + annualRaFee + einSetupCost + totalAnnualIrs + itinOrAddressCost
  );
  const annualRecurring = round2(annualStateFee + annualRaFee + totalAnnualIrs + itinOrAddressCost);
  const fiveYearTotal = round2(year1Total + annualRecurring * 4);

  const requiredIrsForms = isSingleMember
    ? [
        'IRS Form 5472 (Information Return of a 25% Foreign-Owned US Corporation / Disregarded LLC)',
        'Pro-Forma IRS Form 1120 (Cover return with Name, Address, EIN, and Item B/E checkmarks)',
        'IRS Form SS-4 (EIN Application — obtained via fax/phone without SSN)',
        'FinCEN BOI Report (Check current 2026 Treasury/FinCEN domestic vs. foreign-entity status)',
      ]
    : [
        'IRS Form 1065 (US Return of Partnership Income)',
        'Schedule K-1 / K-2 / K-3 for each foreign partner',
        'IRS Form 8804 / 8805 (if Effectively Connected Income / ECI withholding applies)',
        'IRS Form W-7 (ITIN application for foreign partners with US-source ECI)',
      ];

  const statutoryPenaltyPerMissedYear = isSingleMember ? FORM_5472_PENALTY_USD : 245 * 12 * 2; // $25,000 IRC §6038A vs Form 1065 late penalty (~$245/partner/mo up to 12 mos)
  const threeYearUnfiledExposure = statutoryPenaltyPerMissedYear * 3;
  const complianceRatioPct = round2((annualRecurring / statutoryPenaltyPerMissedYear) * 100);

  return {
    state: st,
    year1StateFormation,
    annualStateFee,
    annualRaFee,
    einSetupCost,
    annualIrsFilingCost: totalAnnualIrs,
    itinOrAddressCost,
    year1Total,
    annualRecurring,
    fiveYearTotal,
    requiredIrsForms,
    statutoryPenaltyPerMissedYear,
    threeYearUnfiledExposure,
    complianceRatioPct,
  };
}

/**
 * Calculator 4: Foreign Qualification Penalty Calculator
 * Proves when forming out-of-state (e.g., WY or DE) while physically living/operating in a Home State costs MORE.
 */
export interface ForeignQualPenaltyInput {
  homeState: string;
  outOfStateFormation: string;
  registeredAgentAnnual?: number;
}

export interface ForeignQualPenaltyResult {
  homeState: LlcStateRecord;
  outOfState: LlcStateRecord;
  sameState: boolean;
  homeDirect5Yr: number;
  outOfStateWithForeignQual5Yr: number;
  extra5YrPenalty: number;
  extraYear1Penalty: number;
  extraAnnualPenalty: number;
  verdict: string;
}

export function calculateForeignQualificationPenalty(
  input: ForeignQualPenaltyInput
): ForeignQualPenaltyResult {
  const home = getStateByCode(input.homeState);
  const out = getStateByCode(input.outOfStateFormation);
  const raAnnual = Math.max(0, Number(input.registeredAgentAnnual ?? 125));

  if (home.code === out.code) {
    const direct = round2(home.formationFee + (home.annualizedStateFee + raAnnual) * 5);
    return {
      homeState: home,
      outOfState: out,
      sameState: true,
      homeDirect5Yr: direct,
      outOfStateWithForeignQual5Yr: direct,
      extra5YrPenalty: 0,
      extraYear1Penalty: 0,
      extraAnnualPenalty: 0,
      verdict: `Forming directly in your home state (${home.name}) avoids double state filings and second-state registered agent fees.`,
    };
  }

  // Path A: Form directly in Home State (1 formation fee, 1 state annual fee, 1 optional RA)
  const homeDirect5Yr = round2(home.formationFee + (home.annualizedStateFee + raAnnual) * 5);

  // Path B: Form in Out-of-State (e.g. WY/DE) + Foreign Qualify in Home State (2 state filings + 2 annual fees + mandatory out-of-state RA)
  const mandatoryOutRa = Math.max(49, raAnnual);
  const outYear1 = round2(
    out.formationFee +
      out.annualizedStateFee +
      mandatoryOutRa +
      home.foreignQualFee +
      home.annualizedStateFee +
      raAnnual
  );
  const outAnnual = round2(out.annualizedStateFee + mandatoryOutRa + home.annualizedStateFee + raAnnual);
  const outOfStateWithForeignQual5Yr = round2(outYear1 + outAnnual * 4);

  const homeYear1 = round2(home.formationFee + home.annualizedStateFee + raAnnual);
  const homeAnnual = round2(home.annualizedStateFee + raAnnual);

  const extraYear1Penalty = round2(outYear1 - homeYear1);
  const extraAnnualPenalty = round2(outAnnual - homeAnnual);
  const extra5YrPenalty = round2(outOfStateWithForeignQual5Yr - homeDirect5Yr);

  const verdict = `Forming in ${out.name} while physically operating in ${home.name} wastes ${formatUsd(extra5YrPenalty)} over 5 years because you still owe ${home.name}'s ${formatUsd(home.foreignQualFee)} foreign registration and ${formatUsd(home.annualizedStateFee)}/yr annual fees PLUS ${out.name}'s fees and a second Registered Agent.`;

  return {
    homeState: home,
    outOfState: out,
    sameState: false,
    homeDirect5Yr,
    outOfStateWithForeignQual5Yr,
    extra5YrPenalty,
    extraYear1Penalty,
    extraAnnualPenalty,
    verdict,
  };
}

export function getAllStatesSummary() {
  return LLC_STATES.map((st) => ({
    ...st,
    fiveYearStatutory: getState5YrStatutory(st),
  }));
}
