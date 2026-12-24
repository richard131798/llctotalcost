#!/usr/bin/env node
/**
 * LLCTotalCost Deterministic Formula & 51-Jurisdiction Verification Suite
 * 16 assertions covering all 4 engines + all 51 US state/DC fee schedules.
 */
import assert from 'node:assert/strict';
import { LLC_STATES, getStateByCode, getState5YrStatutory } from '../src/lib/llc-states-data.ts';
import {
  calculateLlc5YearCost,
  compareWyDeNm,
  calculateNonResidentCompliance,
  calculateForeignQualificationPenalty,
  FORM_5472_PENALTY_USD,
} from '../src/lib/llc-engine.ts';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ [${String(passed).padStart(2, '0')}] ${name}`);
}

console.log('=== LLCTotalCost Formula & 51-Jurisdiction Verification ===');

// 1. Complete 51-jurisdiction coverage
test('Dataset contains all 50 US states + District of Columbia (51 unique codes & slugs)', () => {
  assert.equal(LLC_STATES.length, 51);
  assert.equal(new Set(LLC_STATES.map((s) => s.code)).size, 51);
  assert.equal(new Set(LLC_STATES.map((s) => s.slug)).size, 51);
  assert.ok(getStateByCode('DC').name === 'District of Columbia');
});

// 2. Wyoming statutory baseline ($400 over 5 years)
test('Wyoming DIY 5-year statutory total equals $400 ($100 + 5 × $60)', () => {
  const r = calculateLlc5YearCost({
    formationState: 'WY',
    operatingState: 'WY',
    founderType: 'us-resident',
    registeredAgentMode: 'self',
    bookkeepingMode: 'diy',
  });
  assert.equal(r.formationState.formationFee, 100);
  assert.equal(r.annualStateFees, 60);
  assert.equal(r.fiveYearStateStatutory, 400);
  assert.equal(r.year1Total, 160);
  assert.equal(r.annualRecurring, 60);
  assert.equal(r.fiveYearTotal, 400);
});

// 3. Delaware statutory baseline ($1,610 over 5 years)
test('Delaware DIY 5-year statutory total equals $1,610 ($110 + 5 × $300)', () => {
  const r = calculateLlc5YearCost({
    formationState: 'DE',
    operatingState: 'DE',
    founderType: 'us-resident',
    registeredAgentMode: 'self',
    bookkeepingMode: 'diy',
  });
  assert.equal(r.fiveYearStateStatutory, 1610);
  assert.equal(r.year1Total, 410);
  assert.equal(r.annualRecurring, 300);
  assert.equal(r.fiveYearTotal, 1610);
});

// 4. New Mexico statutory baseline ($50 over 5 years)
test('New Mexico DIY 5-year statutory total equals $50 ($50 + 5 × $0)', () => {
  const r = calculateLlc5YearCost({
    formationState: 'NM',
    operatingState: 'NM',
    founderType: 'us-resident',
    registeredAgentMode: 'self',
    bookkeepingMode: 'diy',
  });
  assert.equal(r.fiveYearStateStatutory, 50);
  assert.equal(r.fiveYearTotal, 50);
  assert.equal(r.savingsVsDelaware, 1560);
});

// 5. California $800 FTB Franchise Tax baseline ($4,070 over 5 years)
test('California DIY 5-year statutory total equals $4,070 ($70 + 5 × $800) with FTB warning', () => {
  const r = calculateLlc5YearCost({
    formationState: 'CA',
    operatingState: 'CA',
    founderType: 'us-resident',
    registeredAgentMode: 'self',
    bookkeepingMode: 'diy',
  });
  assert.equal(r.fiveYearStateStatutory, 4070);
  assert.equal(r.fiveYearTotal, 4070);
  assert.ok(r.warnings.some((w) => w.includes('$800/yr')));
});

// 6. Nevada bundled Year-1 ($425) + $350/yr renewal ($2,175 over 5 years)
test('Nevada statutory 5-year total reflects bundled $425 formation + $350/yr annual = $2,175', () => {
  const nv = getStateByCode('NV');
  assert.equal(nv.formationFee, 425);
  assert.equal(nv.annualizedStateFee, 350);
  assert.equal(getState5YrStatutory(nv), 2175);
});

// 7. Texas $300 upfront + $0 annual under $2.47M threshold
test('Texas statutory 5-year total equals $300 ($300 formation + $0 annual under $2.47M)', () => {
  const tx = getStateByCode('TX');
  assert.equal(tx.formationFee, 300);
  assert.equal(tx.annualizedStateFee, 0);
  assert.equal(getState5YrStatutory(tx), 300);
});

// 8. Non-US founder self-RA clamping & Form 5472 $25,000 flag
test('Non-US founder auto-clamps Self ($0) RA to Budget ($49/yr) and enables Form 5472 ($25,000 penalty)', () => {
  const r = calculateLlc5YearCost({
    formationState: 'WY',
    operatingState: 'REMOTE',
    founderType: 'non-resident',
    registeredAgentMode: 'self',
    bookkeepingMode: 'cpa-5472',
    includeDomainEmail: true,
  });
  assert.equal(r.raClampedForNonResident, true);
  assert.equal(r.effectiveRaMode, 'budget');
  assert.equal(r.annualRaCost, 49);
  assert.equal(r.form5472Required, true);
  assert.equal(r.form5472LatePenaltyUsd, 25000);
  // $100 + 5 * ($60 + $49 + $800 + $15) = $100 + 5 * $924 = $4,720
  assert.equal(r.fiveYearTotal, 4720);
});

// 9. Foreign Qualification trap when CA resident forms in Wyoming
test('US resident operating in CA while forming in WY triggers Foreign LLC double-fee warning', () => {
  const r = calculateLlc5YearCost({
    formationState: 'WY',
    operatingState: 'CA',
    founderType: 'us-resident',
    registeredAgentMode: 'budget',
    bookkeepingMode: 'software',
  });
  assert.equal(r.foreignQualificationTriggered, true);
  // Foreign CA: $70 foreignQual + 5*($800 + $49) = $70 + $4,245 = $4,315
  assert.equal(r.foreignFiveYearCost, 4315);
  assert.ok(r.fiveYearTotal > r.californiaFiveYearTotal);
  assert.ok(r.warnings.some((w) => w.includes('Foreign LLC Trap')));
});

// 10. Exact arithmetic invariant year1 + 4*annual === fiveYear across ALL 51 jurisdictions
test('Invariant year1Total + annualRecurring × 4 === fiveYearTotal holds across all 51 jurisdictions', () => {
  for (const st of LLC_STATES) {
    const r = calculateLlc5YearCost({
      formationState: st.code,
      operatingState: st.code,
      founderType: 'us-resident',
      registeredAgentMode: 'managed',
      bookkeepingMode: 'software',
      includeDomainEmail: true,
    });
    const recomputed = Math.round((r.year1Total + r.annualRecurring * 4) * 100) / 100;
    assert.equal(recomputed, r.fiveYearTotal, `Mismatch in ${st.code}`);
    assert.equal(r.trajectory.length, 5);
    assert.equal(r.trajectory[4].selected, r.fiveYearTotal);
  }
});

// 11. Compare WY vs DE vs NM ordering and savings
test('compareWyDeNm orders NM < WY < DE on 5-year cost and matches exact spreads', () => {
  const cmp = compareWyDeNm({
    founderType: 'non-resident',
    registeredAgentMode: 'budget',
    bookkeepingMode: 'cpa-5472',
    planningVcFundraise: false,
    priority: 'asset-protection',
  });
  assert.equal(cmp.recommendedCode, 'WY');
  assert.equal(cmp.savingsWyVsDe, 1210);
  assert.equal(cmp.savingsNmVsDe, 1560);
  const [nmRow, wyRow, deRow] = cmp.rows;
  assert.ok(nmRow.fiveYearAllIn < wyRow.fiveYearAllIn && wyRow.fiveYearAllIn < deRow.fiveYearAllIn);
});

// 12. Compare WY vs DE vs NM switches to DE with C-Corp caveat when raising VC
test('compareWyDeNm recommends DE with C-Corp conversion caveat when planningVcFundraise is true', () => {
  const cmp = compareWyDeNm({
    founderType: 'non-resident',
    registeredAgentMode: 'managed',
    bookkeepingMode: 'cpa-5472',
    planningVcFundraise: true,
    priority: 'lowest-cost',
  });
  assert.equal(cmp.recommendedCode, 'DE');
  assert.ok(cmp.vcConversionCaveat.includes('C-Corp'));
});

// 13. Non-Resident Form 5472 single-member disregarded calculation
test('calculateNonResidentCompliance models WY single-member CPA bundle & $75k 3-yr penalty exposure', () => {
  const nr = calculateNonResidentCompliance({
    formationState: 'WY',
    entityStructure: 'single-member-disregarded',
    serviceTier: 'cpa-5472-bundle',
    hasUsBankAndItin: false,
    reportableTransactionCount: 10,
  });
  assert.equal(nr.statutoryPenaltyPerMissedYear, FORM_5472_PENALTY_USD);
  assert.equal(nr.threeYearUnfiledExposure, 75000);
  // Year1: (100+60) + 125 + 150 + 800 + 120 = 1355; Annual: 60 + 125 + 800 + 120 = 1105; 5Yr: 1355 + 4420 = 5775
  assert.equal(nr.year1Total, 1355);
  assert.equal(nr.annualRecurring, 1105);
  assert.equal(nr.fiveYearTotal, 5775);
});

// 14. Non-Resident high transaction count adds $250/yr bookkeeping complexity adjustment
test('calculateNonResidentCompliance adds $250/yr when reportable transactions exceed 25/yr', () => {
  const low = calculateNonResidentCompliance({
    formationState: 'NM',
    entityStructure: 'single-member-disregarded',
    serviceTier: 'cpa-5472-bundle',
    reportableTransactionCount: 8,
  });
  const high = calculateNonResidentCompliance({
    formationState: 'NM',
    entityStructure: 'single-member-disregarded',
    serviceTier: 'cpa-5472-bundle',
    reportableTransactionCount: 40,
  });
  assert.equal(high.annualIrsFilingCost - low.annualIrsFilingCost, 250);
  assert.equal(high.fiveYearTotal - low.fiveYearTotal, 1250);
});

// 15. Foreign Qualification Penalty Calculator proves out-of-state WY wastes money for TX resident
test('calculateForeignQualificationPenalty quantifies TX resident forming in WY ($750 foreign fee trap)', () => {
  const fq = calculateForeignQualificationPenalty({
    homeState: 'TX',
    outOfStateFormation: 'WY',
    registeredAgentAnnual: 125,
  });
  assert.equal(fq.sameState, false);
  // Direct TX: 300 + 5*(0+125) = 925
  // WY + TX foreign: Year1 = (100+60+125) + (750+0+125) = 1160; Annual = (60+125) + (0+125) = 310; 5Yr = 1160 + 1240 = 2400
  // Extra 5-yr penalty: 2400 - 925 = 1475
  assert.equal(fq.homeDirect5Yr, 925);
  assert.equal(fq.outOfStateWithForeignQual5Yr, 2400);
  assert.equal(fq.extra5YrPenalty, 1475);
});

// 16. Same-state check & invalid state fallback safety
test('calculateForeignQualificationPenalty returns $0 penalty for same state and safe WY fallback on unknown code', () => {
  const same = calculateForeignQualificationPenalty({ homeState: 'FL', outOfStateFormation: 'FL' });
  assert.equal(same.sameState, true);
  assert.equal(same.extra5YrPenalty, 0);
  const fallback = getStateByCode('ZZ');
  assert.equal(fallback.code, 'WY');
});

console.log(`\nALL ${passed}/16 ASSERTIONS PASSED.\n`);
