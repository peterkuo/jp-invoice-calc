'use strict';

// Thin adapter delegating 100% of parsing & statutory integer-yen math to the
// self-contained calculator-kit runtime + JP descriptor (R236 / R254 / R274).
const _kit = (typeof globalThis !== 'undefined' && globalThis.CalculatorKit)
  ? globalThis.CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _desc = (typeof globalThis !== 'undefined' && globalThis.CalculatorDescriptor)
  ? globalThis.CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);
if (!_kit || !_desc) {
  throw new Error('calculator-kit runtime or descriptor missing');
}

const _engine = _kit.createCalculatorEngine(_desc);
const _activeParams = _desc.params.jp2026;

const WH_THRESHOLD = Number(_activeParams.whTiers[0].upTo);
const MAX_YEN = Number(_activeParams.maxYen);
const WH_AT_THRESHOLD = Number(
  _engine.evaluate({
    mode: 'base',
    amount: String(WH_THRESHOLD),
    taxRate: '0',
    rounding: 'floor',
    withholding: true,
    whBasis: 'base'
  }).snapshot.outputs.withholding
);

const LAW_META = Object.freeze({
  region: _desc.LAW_META.region,
  taxYear: _desc.LAW_META.taxYear,
  effectiveFrom: _desc.LAW_META.effectiveFrom,
  reviewDue: _desc.LAW_META.reviewDue,
  authority: _desc.LAW_META.authority,
  officialUrl: _desc.LAW_META.officialUrl
});

// Normalize only IME full-width comma (U+FF0C); full-width digits are handled by
// parseStrictInputNumber. Signs, decimals, exponents, and malformed groups fail strictly.
function parseYen(raw) {
  const text = String(raw).trim().replaceAll('\uFF0C', ',');
  if (text === '') return 0;
  const parsed = _kit.parseStrictInputNumber(text, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    signed: false,
    min: 0n,
    max: BigInt(MAX_YEN)
  });
  if (parsed.status !== 'ok') return null;
  return _kit.toSafeIntegerOrThrow(parsed.value);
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

function evaluateViaKit(mode, rawAmount, rawOpts) {
  const opts = normalizeOptions(rawOpts);
  const amount = clampYen(rawAmount);
  const evalMode = mode === 'gross' || mode === 'net' ? mode : 'base';
  const res = _engine.evaluate({
    mode: evalMode,
    amount: String(amount),
    taxRate: String(opts.taxRate),
    rounding: opts.rounding,
    withholding: opts.withholding,
    whBasis: opts.whBasis
  });
  if (!res.actionsAllowed) {
    if (evalMode === 'net' && res.reason === 'above-hard-max') {
      const maxRes = evaluateViaKit('base', MAX_YEN, opts);
      return {
        ...maxRes,
        mode: 'net',
        exactMatch: false,
        diff: maxRes.net - amount,
        target: amount
      };
    }
    throw new Error(`Calculator engine rejected input: ${res.reason}`);
  }
  const o = res.snapshot.outputs;
  return {
    mode: evalMode,
    base: Number(o.base),
    tax: Number(o.tax),
    gross: Number(o.gross),
    withholding: Number(o.withholding),
    tier1: Number(o.tier1),
    tier2: Number(o.tier2),
    net: Number(o.net),
    whSubject: Number(o.whSubject),
    exactMatch: Boolean(o.exactMatch),
    diff: Number(o.diff),
    target: amount,
    options: opts
  };
}

function calcTax(base, taxRate, rounding) {
  return evaluateViaKit('base', base, { taxRate, rounding, withholding: false, whBasis: 'base' }).tax;
}

function calcWithholding(subject, enabled) {
  const r = evaluateViaKit('base', subject, { taxRate: 0, rounding: 'floor', withholding: Boolean(enabled), whBasis: 'base' });
  return { total: r.withholding, tier1: r.tier1, tier2: r.tier2 };
}

function computeFromBase(rawBase, rawOpts) {
  return evaluateViaKit('base', rawBase, rawOpts);
}

function solveFromGross(rawGross, rawOpts) {
  return evaluateViaKit('gross', rawGross, rawOpts);
}

function solveFromNet(rawNet, rawOpts) {
  return evaluateViaKit('net', rawNet, rawOpts);
}

function calculate(mode, amount, rawOpts) {
  return evaluateViaKit(mode, amount, rawOpts);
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
    parseYen,
    LAW_META,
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
