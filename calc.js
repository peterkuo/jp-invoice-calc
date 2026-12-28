'use strict';

// Exact integer yen calculation engine for Japanese freelance withholding tax (源泉徴収税)
// and Qualified Invoice System (インボイス制度) consumption tax rounding.
// Reference: National Tax Agency (国税庁) No.2792 & Qualified Invoice rules.
const WH_THRESHOLD = 1000000;
const WH_LOW_NUM = 1021;   // 10.21% (10% + 0.21% reconstruction special income tax)
const WH_HIGH_NUM = 2042;  // 20.42% (20% + 0.42% reconstruction special income tax)
const WH_DENOM = 10000;
const WH_AT_THRESHOLD = 102100; // 1,000,000 * 10.21%
const MAX_YEN = 999999999999; // < 1 trillion yen, keeps all integer products well within Number.MAX_SAFE_INTEGER

const LAW_META = Object.freeze({
  region: 'JP', taxYear: 2026, effectiveFrom: '2023-10-01', reviewDue: '2026-12-31',
  authority: '国税庁', officialUrl: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm'
});

// Only normalize full-width digits and commas. Signs, decimal points,
// exponent notation, malformed groups and other characters are errors.
function parseYen(raw) {
  const text = String(raw).trim().replace(/[０-９，]/g,
    c => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (text === '') return 0;
  if (!/^(?:[0-9]{1,12}|[0-9]{1,3}(?:,[0-9]{3}){1,3})$/.test(text)) return null;
  return Number(text.replaceAll(',', ''));
}

function normalizeOptions(raw) {
  const opts = raw && typeof raw === 'object' ? raw : {};
  const taxRate = [0, 8, 10].includes(Number(opts.taxRate)) ? Number(opts.taxRate) : 10;
  const rounding = ['floor', 'round', 'ceil'].includes(opts.rounding) ? opts.rounding : 'floor';
  const withholding = opts.withholding === false ? false : true;
  const whBasis = opts.whBasis === 'gross' ? 'gross' : 'base';
  return { taxRate, rounding, withholding, whBasis };
}

function clampYen(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(MAX_YEN, Math.floor(num));
}

function calcTax(base, taxRate, rounding) {
  if (!base || !taxRate) return 0;
  const numerator = base * taxRate;
  if (rounding === 'round') return Math.floor((numerator + 50) / 100);
  if (rounding === 'ceil') return Math.floor((numerator + 99) / 100);
  return Math.floor(numerator / 100);
}

function calcWithholding(subject, enabled) {
  if (!enabled || subject <= 0) return { total: 0, tier1: 0, tier2: 0 };
  if (subject <= WH_THRESHOLD) {
    const total = Math.floor((subject * WH_LOW_NUM) / WH_DENOM);
    return { total, tier1: total, tier2: 0 };
  }
  const excess = subject - WH_THRESHOLD;
  const tier2 = Math.floor((excess * WH_HIGH_NUM) / WH_DENOM);
  return {
    total: WH_AT_THRESHOLD + tier2,
    tier1: WH_AT_THRESHOLD,
    tier2
  };
}

function computeFromBase(rawBase, rawOpts) {
  const opts = normalizeOptions(rawOpts);
  const base = clampYen(rawBase);
  const tax = calcTax(base, opts.taxRate, opts.rounding);
  const gross = base + tax;
  const whSubject = opts.whBasis === 'gross' && opts.taxRate > 0 ? gross : base;
  const wh = calcWithholding(whSubject, opts.withholding);
  const net = gross - wh.total;
  return {
    mode: 'base',
    base,
    tax,
    gross,
    withholding: wh.total,
    tier1: wh.tier1,
    tier2: wh.tier2,
    net,
    whSubject,
    exactMatch: true,
    diff: 0,
    target: base,
    options: opts
  };
}

function pickClosest(candidates, target, field) {
  let best = candidates[0];
  let bestAbs = Math.abs(best[field] - target);
  for (let i = 1; i < candidates.length; i++) {
    const c = candidates[i];
    const abs = Math.abs(c[field] - target);
    const cDiff = c[field] - target;
    const bDiff = best[field] - target;
    if (abs < bestAbs || (abs === bestAbs && cDiff >= 0 && bDiff < 0)) {
      best = c;
      bestAbs = abs;
    }
  }
  return {
    ...best,
    exactMatch: best[field] === target,
    diff: best[field] - target,
    target
  };
}

function solveFromGross(rawGross, rawOpts) {
  const opts = normalizeOptions(rawOpts);
  const targetGross = clampYen(rawGross);
  if (targetGross === 0) {
    return { ...computeFromBase(0, opts), mode: 'gross', target: 0 };
  }
  let lo = 0;
  let hi = targetGross;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    if (mid + calcTax(mid, opts.taxRate, opts.rounding) <= targetGross) lo = mid;
    else hi = mid - 1;
  }
  const candidates = [];
  for (let b = Math.max(0, lo - 2); b <= Math.min(MAX_YEN, lo + 2); b++) {
    candidates.push(computeFromBase(b, opts));
  }
  const exact = candidates.find(c => c.gross === targetGross);
  if (exact) {
    return { ...exact, mode: 'gross', exactMatch: true, diff: 0, target: targetGross };
  }
  return { ...pickClosest(candidates, targetGross, 'gross'), mode: 'gross' };
}

function solveFromNet(rawNet, rawOpts) {
  const opts = normalizeOptions(rawOpts);
  const targetNet = clampYen(rawNet);
  if (targetNet === 0) {
    return { ...computeFromBase(0, opts), mode: 'net', target: 0 };
  }
  // Smallest slope is at >1M with 0% tax & 20.42% WH (~0.7958), so targetNet / 0.7 is always a safe upper bound.
  let lo = 0;
  let hi = Math.min(MAX_YEN, Math.ceil(targetNet / 0.7) + 100);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const val = computeFromBase(mid, opts).net;
    if (val < targetNet) lo = mid + 1;
    else hi = mid;
  }
  const candidates = [];
  const start = Math.max(0, lo - 3);
  const end = Math.min(MAX_YEN, lo + 3);
  for (let b = start; b <= end; b++) {
    candidates.push(computeFromBase(b, opts));
  }
  const exact = candidates.find(c => c.net === targetNet);
  if (exact) {
    return { ...exact, mode: 'net', exactMatch: true, diff: 0, target: targetNet };
  }
  return { ...pickClosest(candidates, targetNet, 'net'), mode: 'net' };
}

function calculate(mode, amount, rawOpts) {
  if (mode === 'gross') return solveFromGross(amount, rawOpts);
  if (mode === 'net') return solveFromNet(amount, rawOpts);
  return computeFromBase(amount, rawOpts);
}

function validateTNumber(value) {
  const cleaned = String(value || '').trim().toUpperCase();
  if (!cleaned) return { valid: true, empty: true, normalized: '' };
  const ok = /^T\d{13}$/.test(cleaned);
  return { valid: ok, empty: false, normalized: cleaned };
}

if (typeof module !== 'undefined') {
  module.exports = {
    WH_THRESHOLD,
    WH_AT_THRESHOLD,
    MAX_YEN,
    parseYen, LAW_META,
    normalizeOptions,
    calcTax,
    calcWithholding,
    computeFromBase,
    solveFromGross,
    solveFromNet,
    calculate,
    validateTNumber
  };
}
