'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'jp-invoice-calc.language';
const STATE_KEY = 'jp-invoice-calc.state.v1';
const INVOICE_KEY = 'jp-invoice-calc.invoice.v1';

const language = el('language');
const helpDialog = el('helpDialog');
const invoiceDialog = el('invoiceDialog');

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

const state = {
  mode: 'base',
  amount: 100000,
  taxRate: 10,
  rounding: 'floor',
  withholding: true,
  whBasis: 'base'
};

const invoiceData = {
  date: '',
  dueDate: '',
  no: '',
  client: '',
  subject: '',
  from: '',
  tNumber: '',
  bank: ''
};

let toastTimer = null;
let lastResult = null;
let userEditedAmount = false;
let lastResetSnapshot = null;
let lastClearedInvoice = null;

const defaults = { ...state };
const savedRevisions = new Map();
let shared = false;
let invalidAmount = '';

function safeGet(key) {
  try {
    const raw = localStorage.getItem(key);
    savedRevisions.set(key, raw);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  if (shared) return;
  const next = JSON.stringify(value);
  const warn = () => { el('saveError').hidden = false; };
  const commit = () => {
    try {
      if (localStorage.getItem(key) !== savedRevisions.get(key)) return warn();
      localStorage.setItem(key, next);
      savedRevisions.set(key, next);
    } catch { warn(); }
  };
  if (navigator.locks) navigator.locks.request(key, commit).catch(warn);
  else commit();
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtYen(n) {
  return '¥' + Math.round(Number(n) || 0).toLocaleString('en-US');
}

function fmtNegYen(n) {
  const val = Math.round(Number(n) || 0);
  return val > 0 ? '−¥' + val.toLocaleString('en-US') : '¥0';
}

function renderVersionLine() {
  const verEl = el('version');
  if (!verEl) return;
  verEl.textContent = '';
  const rel = typeof RELEASE === 'string' ? RELEASE : 'v001';
  verEl.append(document.createTextNode(rel + ' · Beta '));
  const authorSpan = document.createElement('span');
  authorSpan.style.opacity = '0.78';
  authorSpan.textContent = 'by TaiOne';
  verEl.append(authorSpan);
}

function renderRichParagraph(node, text) {
  node.textContent = '';
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      node.append(strong);
    } else {
      node.append(document.createTextNode(part));
    }
  }
}

function hideToast() {
  const toast = el('toast');
  if (!toast) return;
  if (typeof toast.hidePopover === 'function') {
    try { toast.hidePopover(); } catch {}
  }
  toast.hidden = true;
  toast.replaceChildren();
}

function showToast(msg, opts) {
  const toast = el('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  const textSpan = document.createElement('span');
  textSpan.textContent = msg;
  toast.append(textSpan);
  const hasUndo = opts && typeof opts.onUndo === 'function';
  if (hasUndo) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = opts.undoLabel || 'Undo';
    btn.onclick = () => {
      clearTimeout(toastTimer);
      hideToast();
      opts.onUndo();
    };
    toast.append(btn);
  }
  toast.hidden = false;
  if (typeof toast.showPopover === 'function') {
    try { toast.showPopover(); } catch {}
  }
  toastTimer = setTimeout(hideToast, hasUndo ? 5000 : 1800);
}

function applySavedState() {
  const params = new URLSearchParams(location.hash.slice(1));
  shared = ['mode', 'amount', 'tax', 'round', 'wh', 'basis'].some(k => params.has(k));
  el('sharedNotice').hidden = !shared;
  el('expired').hidden = Date.now() <= Date.parse(LAW_META.reviewDue + 'T23:59:59.999+09:00');
  const saved = shared ? null : safeGet(STATE_KEY);
  if (saved && saved.schemaVersion === 1) {
    if (['base', 'gross', 'net'].includes(saved.mode)) state.mode = saved.mode;
    if (typeof saved.amount === 'number' && parseYen(saved.amount) !== null) {
      state.amount = saved.amount;
      userEditedAmount = true;
    }
    if (typeof saved.invalidAmount === 'string' && parseYen(saved.invalidAmount) === null) {
      invalidAmount = saved.invalidAmount;
    }
    if ([0, 8, 10].includes(Number(saved.taxRate))) state.taxRate = Number(saved.taxRate);
    if (['floor', 'round', 'ceil'].includes(saved.rounding)) state.rounding = saved.rounding;
    if (typeof saved.withholding === 'boolean') state.withholding = saved.withholding;
    if (['base', 'gross'].includes(saved.whBasis)) state.whBasis = saved.whBasis;
  }

  // Hash parameters override calculation values cleanly (never personal invoice fields)
  if (shared) {
    const hashParams = new URLSearchParams(location.hash.slice(1));
    const hm = hashParams.get('mode');
    if (['base', 'gross', 'net'].includes(hm)) state.mode = hm;
    const ha = hashParams.get('amount');
    const value = parseYen(ha);
    if (value === null || hashParams.getAll('amount').length !== 1 || !ha.trim()) {
      invalidAmount = ha || '?';
      state.amount = 0;
    } else {
      state.amount = value;
      userEditedAmount = true;
    }
    const ht = hashParams.get('tax');
    if (ht !== null && [0, 8, 10].includes(Number(ht))) state.taxRate = Number(ht);
    const hr = hashParams.get('round');
    if (['floor', 'round', 'ceil'].includes(hr)) state.rounding = hr;
    const hw = hashParams.get('wh');
    if (hw === '0' || hw === '1') state.withholding = hw === '1';
    const hb = hashParams.get('basis');
    if (['base', 'gross'].includes(hb)) state.whBasis = hb;
  }

  const savedInv = shared ? null : safeGet(INVOICE_KEY);
  if (savedInv && savedInv.schemaVersion === 1) {
    for (const k of Object.keys(invoiceData)) {
      if (typeof savedInv[k] === 'string') invoiceData[k] = savedInv[k];
    }
  }
  if (!invoiceData.date) invoiceData.date = todayISO();
}

function persistState() {
  safeSet(STATE_KEY, { schemaVersion: 1, ...state, invalidAmount });
}

function persistInvoice() {
  safeSet(INVOICE_KEY, { schemaVersion: 1, ...invoiceData });
}

function syncControlsUI() {
  const t = messages[currentLang()];
  for (const btn of document.querySelectorAll('.seg-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
  }
  for (const btn of document.querySelectorAll('[data-tax]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.tax) === state.taxRate));
  }
  for (const btn of document.querySelectorAll('[data-round]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.round === state.rounding));
  }
  for (const btn of document.querySelectorAll('[data-wh]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.wh === '1') === state.withholding));
  }
  for (const btn of document.querySelectorAll('[data-basis]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.basis === state.whBasis));
  }

  const hideRounding = state.taxRate === 0;
  const hideWhBasis = !state.withholding || state.taxRate === 0;
  el('roundingGroup').hidden = hideRounding;
  el('whBasisGroup').hidden = hideWhBasis;
  const advRules = el('advancedRules');
  if (advRules) {
    advRules.hidden = hideRounding && hideWhBasis;
    const roundLabel = state.rounding === 'round' ? t.roundRound : state.rounding === 'ceil' ? t.roundCeil : t.roundFloor;
    const basisLabel = state.whBasis === 'gross' ? t.advancedBasisGrossShort : t.advancedBasisBaseShort;
    const parts = [];
    if (!hideRounding) parts.push(`${t.advancedRoundTag} ${roundLabel}`);
    if (!hideWhBasis) parts.push(`${t.advancedBasisTag} ${basisLabel}`);
    const sep = currentLang() === 'ja' ? '：' : ': ';
    el('advancedSummary').textContent = `${t.advancedPrefix}${sep}${parts.join(' · ')}`;
  }

  const hintKey = state.mode === 'gross' ? 'amountHintGross' : state.mode === 'net' ? 'amountHintNet' : 'amountHintBase';
  el('amountHint').dataset.text = hintKey;
  el('amountHint').textContent = t[hintKey];

  const amountInput = el('amount');
  const expectedText = state.amount > 0 ? state.amount.toLocaleString('en-US') : '';
  if (document.activeElement !== amountInput) {
    amountInput.value = invalidAmount || expectedText;
  }
  amountInput.dataset.defaultValue = userEditedAmount ? '0' : '1';
  el('clearAmount').hidden = !amountInput.value;
}

function renderCalculation() {
  const t = messages[currentLang()];
  const tooHigh = state.mode === 'net' && state.amount > computeFromBase(MAX_YEN, state).net;
  const error = invalidAmount ? t.amountError : tooHigh ? t.tooHigh : '';
  el('amountError').hidden = !error;
  el('amountError').textContent = error;
  el('amount').setAttribute('aria-invalid', String(Boolean(error)));
  for (const id of ['copyBtn', 'shareBtn', 'invoiceBtn', 'invPrint']) el(id).disabled = Boolean(error);
  if (error) {
    lastResult = null;
    el('nearResult').textContent = '';
    for (const id of ['outBase', 'outTax', 'outGross', 'outWh', 'outNet', 'outWhMeta', 'outTaxMeta',
      'invPrevBase', 'invPrevTax', 'invPrevGross', 'invPrevWh', 'invPrevNet']) el(id).textContent = '—';
    el('diffNote').hidden = true;
    el('diffNote').textContent = '';
    el('printArea').textContent = error;
    return;
  }
  const res = calculate(state.mode, state.amount, state);
  lastResult = res;
  const shortGross = t.resGross.replace(/\s*[（(][^）)]*[）)]$/, '');
  const shortNet = t.resNet.replace(/\s*[（(][^）)]*[）)]$/, '');
  const nearGap = !res.exactMatch && res.diff !== 0
    ? (currentLang() === 'ja'
      ? ` · 目標比 ${res.diff > 0 ? '+' : ''}${res.diff}円`
      : ` · ${res.diff > 0 ? '+' : ''}${res.diff} JPY vs target`)
    : '';
  el('nearResult').textContent = `${shortGross} ${fmtYen(res.gross)} · ${shortNet} ${fmtYen(res.net)}${nearGap}`;

  el('outBase').textContent = fmtYen(res.base);
  el('outTax').textContent = fmtYen(res.tax);
  el('outGross').textContent = fmtYen(res.gross);
  el('outWh').textContent = fmtNegYen(res.withholding);
  el('outNet').textContent = fmtYen(res.net);

  const roundName = state.rounding === 'round' ? t.roundRound : state.rounding === 'ceil' ? t.roundCeil : t.roundFloor;
  el('outTaxMeta').textContent = state.taxRate > 0 ? `${state.taxRate}% · ${roundName}` : '0%';

  if (!state.withholding) {
    el('outWhMeta').textContent = t.resWhNoteNone;
  } else {
    const tierNote = res.tier2 > 0
      ? `10.21% ${fmtYen(res.tier1)} ＋ 20.42% ${fmtYen(res.tier2)}`
      : t.resWhNoteLow;
    el('outWhMeta').textContent = state.whBasis === 'gross' && state.taxRate > 0
      ? `${tierNote} (${t.resWhGrossNote})`
      : tierNote;
  }

  const diffNote = el('diffNote');
  if (!res.exactMatch && res.diff !== 0) {
    const signed = res.diff > 0 ? `+${res.diff}` : `${res.diff}`;
    diffNote.textContent = t.roundingDiffNote.replace('{diff}', signed);
    diffNote.hidden = false;
  } else {
    diffNote.hidden = true;
    diffNote.textContent = '';
  }

  // Update invoice preview box & print area
  el('invPrevBase').textContent = fmtYen(res.base);
  el('invPrevTax').textContent = fmtYen(res.tax);
  el('invPrevGross').textContent = fmtYen(res.gross);
  el('invPrevWh').textContent = fmtNegYen(res.withholding);
  el('invPrevNet').textContent = fmtYen(res.net);
  renderPrintSheet(res);
}

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderPrintSheet(res) {
  const t = messages[currentLang()];
  const area = el('printArea');
  if (!area) return;
  area.replaceChildren();

  const head = makeEl('div', 'p-head');
  head.append(makeEl('h1', 'p-title', t.printDocTitle));
  const meta = makeEl('div', 'p-meta');
  if (invoiceData.no.trim()) meta.append(makeEl('div', '', `${t.printNoLabel}: ${invoiceData.no.trim()}`));
  meta.append(makeEl('div', '', `${t.printDateLabel}: ${invoiceData.date || todayISO()}`));
  if (invoiceData.dueDate) meta.append(makeEl('div', '', `${t.printDueLabel}: ${invoiceData.dueDate}`));
  head.append(meta);

  const parties = makeEl('div', 'p-parties');
  const clientName = invoiceData.client.trim() || (currentLang() === 'ja' ? '＿＿＿＿＿＿＿＿＿＿ 御中' : 'Client Name');
  parties.append(makeEl('div', 'p-client', clientName));
  const fromBox = makeEl('div', 'p-from');
  const fromText = invoiceData.from.trim();
  if (fromText) {
    fromBox.append(makeEl('div', '', fromText));
  }
  const tCheck = validateTNumber(invoiceData.tNumber);
  if (!tCheck.empty && state.taxRate > 0) {
    fromBox.append(makeEl('div', '', `${t.printTLabel}: ${tCheck.normalized}`));
  }
  parties.append(fromBox);

  const lead = makeEl('p', '', t.printSummaryLead);
  const summaryBox = makeEl('div', 'p-summary-box');
  summaryBox.append(
    makeEl('span', '', state.withholding ? t.printNetLabel : t.printGrossLabel),
    makeEl('strong', '', fmtYen(state.withholding ? res.net : res.gross))
  );

  const table = makeEl('table', 'p-table');
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  hr.append(
    makeEl('th', '', t.printColItem),
    makeEl('th', 'num', t.printColRate),
    makeEl('th', 'num', t.printColAmount)
  );
  thead.append(hr);
  const tbody = document.createElement('tbody');
  const addRow = (label, rate, amt) => {
    const tr = document.createElement('tr');
    tr.append(makeEl('td', '', label), makeEl('td', 'num', rate), makeEl('td', 'num', amt));
    tbody.append(tr);
  };
  addRow(invoiceData.subject.trim() || t.printDefaultItem, `${state.taxRate}%`, fmtYen(res.base));
  addRow(t.resTax, `${state.taxRate}%`, fmtYen(res.tax));
  addRow(t.resGross, '—', fmtYen(res.gross));
  if (state.withholding) {
    const whLabel = state.whBasis === 'gross' && state.taxRate > 0
      ? `${t.resWh} (${t.printWhGrossTag})`
      : t.resWh;
    addRow(whLabel, res.whSubject > WH_THRESHOLD ? '10.21%/20.42%' : '10.21%', fmtNegYen(res.withholding));
    addRow(t.resNet, '—', fmtYen(res.net));
  }
  table.append(thead, tbody);

  const subtable = makeEl('table', 'p-subtable');
  const stHead = document.createElement('thead');
  const stHr = document.createElement('tr');
  const stTitle = makeEl('th', '', t.printBreakdownTitle);
  stTitle.colSpan = 2;
  stHr.append(stTitle);
  stHead.append(stHr);
  const stBody = document.createElement('tbody');
  const tr1 = document.createElement('tr');
  tr1.append(makeEl('td', '', `${state.taxRate}% ${t.resBase}`), makeEl('td', 'num', fmtYen(res.base)));
  const tr2 = document.createElement('tr');
  tr2.append(makeEl('td', '', `${state.taxRate}% ${t.resTax}`), makeEl('td', 'num', fmtYen(res.tax)));
  stBody.append(tr1, tr2);
  subtable.append(stHead, stBody);

  area.append(head, parties, lead, summaryBox, table, subtable);

  if (invoiceData.bank.trim()) {
    const bank = makeEl('div', 'p-bank');
    bank.append(makeEl('strong', '', t.printBankTitle + '\n'), document.createTextNode(invoiceData.bank.trim()));
    area.append(bank);
  }
  area.append(makeEl('p', 'p-foot', t.printFooterNote));
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;

  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    if (el(id)) el(id).setAttribute('aria-label', t[id]);
  }
  el('invClose').setAttribute('aria-label', t.close);
  el('clearAmount').setAttribute('aria-label', t.clearAmount);

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-rich]')) {
    const key = node.dataset.rich;
    if (Object.hasOwn(t, key)) renderRichParagraph(node, t[key]);
  }
  for (const node of document.querySelectorAll('[data-ph]')) {
    const key = node.dataset.ph;
    if (Object.hasOwn(t, key)) node.placeholder = t[key];
  }

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'jp-invoice-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  syncControlsUI();
  renderCalculation();
  updateTNumberFeedback();
}

function updateTNumberFeedback() {
  const t = messages[currentLang()];
  const statusEl = el('invTStatus');
  const check = validateTNumber(invoiceData.tNumber);
  statusEl.className = 'field-hint';
  if (check.empty) {
    statusEl.textContent = '';
  } else if (!check.valid) {
    statusEl.classList.add('bad');
    statusEl.textContent = t.invTInvalid;
  } else if (state.taxRate === 0) {
    statusEl.classList.add('bad');
    statusEl.textContent = t.invTExemptWarn;
  } else {
    statusEl.classList.add('ok');
    statusEl.textContent = t.invTValid;
  }
}

function buildSummaryText() {
  const t = messages[currentLang()];
  const res = lastResult || calculate(state.mode, state.amount, state);
  const lines = [
    t.appTitle,
    `${t.resBase}: ${fmtYen(res.base)}`,
    `${t.resTax} (${state.taxRate}%): ${fmtYen(res.tax)}`,
    `${t.resGross}: ${fmtYen(res.gross)}`
  ];
  if (state.withholding) {
    lines.push(`${t.resWh}: ${fmtNegYen(res.withholding)}`);
  }
  lines.push(`${t.resNet}: ${fmtYen(res.net)}`);
  return lines.join('\n');
}

function buildShareURL() {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/jp-invoice-calc/'
    : location.origin + location.pathname;
  const params = new URLSearchParams({
    mode: state.mode,
    amount: String(state.amount),
    tax: String(state.taxRate),
    round: state.rounding,
    wh: state.withholding ? '1' : '0',
    basis: state.whBasis
  });
  return base + '#' + params.toString();
}

async function copyText(text, successMsg) {
  const t = messages[currentLang()];
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? successMsg : t.copyFailToast);
  } catch {
    showToast(t.copyFailToast);
  }
}

function switchCalculation() {
  hideToast();
  if (invoiceDialog.open) invoiceDialog.close();
  for (const field of invoiceDialog.querySelectorAll('input,textarea')) field.value = '';
  for (const key of Object.keys(invoiceData)) invoiceData[key] = '';
  Object.assign(state, defaults);
  invalidAmount = '';
  userEditedAmount = false;
  lastResetSnapshot = lastClearedInvoice = null;
  el('saveError').hidden = true;
  el('amount').blur();
  applySavedState();
  translate();
}

function wireEvents() {
  window.addEventListener('hashchange', switchCalculation);
  el('personal').onclick = () => {
    history.replaceState(null, '', location.pathname + location.search);
    switchCalculation();
  };
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  el('help').onclick = () => helpDialog.showModal();
  el('fatalReload').onclick = () => {
    invalidAmount = '';
    state.mode = 'base';
    state.amount = 100000;
    state.taxRate = 10;
    state.rounding = 'floor';
    state.withholding = true;
    state.whBasis = 'base';
    el('fatalError').hidden = true;
    syncControlsUI();
    renderCalculation();
  };

  for (const btn of document.querySelectorAll('.seg-btn')) {
    btn.onclick = () => {
      state.mode = btn.dataset.mode;
      persistState();
      syncControlsUI();
      renderCalculation();
    };
  }

  const amountInput = el('amount');
  amountInput.oninput = () => {
    const parsed = parseYen(amountInput.value);
    invalidAmount = parsed === null ? amountInput.value : '';
    state.amount = parsed ?? 0;
    userEditedAmount = Boolean(amountInput.value);
    amountInput.dataset.defaultValue = userEditedAmount ? '0' : '1';
    el('clearAmount').hidden = !amountInput.value;
    persistState();
    renderCalculation();
  };
  amountInput.onblur = () => {
    if (invalidAmount) return;
    amountInput.value = state.amount > 0 ? state.amount.toLocaleString('en-US') : '';
    el('clearAmount').hidden = !amountInput.value;
  };
  // Do not replace the value on focus: autofill and select-all own the selection.
  amountInput.onfocus = () => {
    if (!userEditedAmount && !invalidAmount) amountInput.select();
  };

  el('clearAmount').onclick = () => {
    invalidAmount = '';
    state.amount = 0;
    userEditedAmount = false;
    amountInput.value = '';
    amountInput.dataset.defaultValue = '1';
    el('clearAmount').hidden = true;
    persistState();
    renderCalculation();
    amountInput.focus();
  };

  for (const btn of document.querySelectorAll('.preset-btn')) {
    btn.onclick = () => {
      invalidAmount = '';
      state.amount = Number(btn.dataset.amount) || 0;
      userEditedAmount = true;
      amountInput.value = state.amount.toLocaleString('en-US');
      amountInput.dataset.defaultValue = '0';
      el('clearAmount').hidden = false;
      persistState();
      renderCalculation();
    };
  }

  for (const btn of document.querySelectorAll('[data-tax]')) {
    btn.onclick = () => {
      state.taxRate = Number(btn.dataset.tax);
      persistState();
      syncControlsUI();
      updateTNumberFeedback();
      renderCalculation();
    };
  }

  for (const btn of document.querySelectorAll('[data-round]')) {
    btn.onclick = () => {
      state.rounding = btn.dataset.round;
      persistState();
      syncControlsUI();
      renderCalculation();
    };
  }

  for (const btn of document.querySelectorAll('[data-wh]')) {
    btn.onclick = () => {
      state.withholding = btn.dataset.wh === '1';
      persistState();
      syncControlsUI();
      renderCalculation();
    };
  }

  for (const btn of document.querySelectorAll('[data-basis]')) {
    btn.onclick = () => {
      state.whBasis = btn.dataset.basis;
      persistState();
      syncControlsUI();
      renderCalculation();
    };
  }

  el('copyBtn').onclick = () => {
    const t = messages[currentLang()];
    copyText(buildSummaryText(), t.copiedToast);
  };

  el('shareBtn').onclick = async () => {
    const t = messages[currentLang()];
    const url = buildShareURL();
    if (navigator.share && location.protocol !== 'file:') {
      try {
        await navigator.share({ title: t.appTitle, text: buildSummaryText(), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyText(url, t.sharedToast);
  };

  el('resetBtn').onclick = () => {
    const t = messages[currentLang()];
    lastResetSnapshot = {
      state: { ...state },
      userEditedAmount,
      invalidAmount
    };
    state.mode = 'base';
    state.amount = 0;
    state.taxRate = 10;
    state.rounding = 'floor';
    state.withholding = true;
    state.whBasis = 'base';
    userEditedAmount = false;
    amountInput.value = '';
    invalidAmount = '';
    persistState();
    syncControlsUI();
    updateTNumberFeedback();
    renderCalculation();
    showToast(t.resetToast, {
      undoLabel: t.undo,
      onUndo: () => {
        if (!lastResetSnapshot) return;
        Object.assign(state, lastResetSnapshot.state);
        userEditedAmount = lastResetSnapshot.userEditedAmount;
        invalidAmount = lastResetSnapshot.invalidAmount;
        lastResetSnapshot = null;
        persistState();
        syncControlsUI();
        updateTNumberFeedback();
        renderCalculation();
      }
    });
  };

  el('invoiceBtn').onclick = () => {
    el('invDate').value = invoiceData.date || todayISO();
    el('invDueDate').value = invoiceData.dueDate;
    el('invNo').value = invoiceData.no;
    el('invClient').value = invoiceData.client;
    el('invSubject').value = invoiceData.subject;
    el('invFrom').value = invoiceData.from;
    el('invTNumber').value = invoiceData.tNumber;
    el('invBank').value = invoiceData.bank;
    updateTNumberFeedback();
    renderCalculation();
    invoiceDialog.showModal();
  };

  const bindInv = (id, key) => {
    el(id).oninput = () => {
      invoiceData[key] = el(id).value;
      if (key === 'tNumber') updateTNumberFeedback();
      persistInvoice();
      renderPrintSheet(lastResult || calculate(state.mode, state.amount, state));
    };
  };
  bindInv('invDate', 'date');
  bindInv('invDueDate', 'dueDate');
  bindInv('invNo', 'no');
  bindInv('invClient', 'client');
  bindInv('invSubject', 'subject');
  bindInv('invFrom', 'from');
  bindInv('invTNumber', 'tNumber');
  bindInv('invBank', 'bank');

  el('invPrint').onclick = () => {
    if (state.amount <= 0) {
      const t = messages[currentLang()];
      showToast(t.invZeroAmountToast);
      return;
    }
    renderPrintSheet(lastResult || calculate(state.mode, state.amount, state));
    window.print();
  };

  el('invClear').onclick = () => {
    const t = messages[currentLang()];
    lastClearedInvoice = { ...invoiceData };
    for (const k of Object.keys(invoiceData)) invoiceData[k] = '';
    invoiceData.date = todayISO();
    el('invDate').value = invoiceData.date;
    el('invDueDate').value = '';
    el('invNo').value = '';
    el('invClient').value = '';
    el('invSubject').value = '';
    el('invFrom').value = '';
    el('invTNumber').value = '';
    el('invBank').value = '';
    persistInvoice();
    updateTNumberFeedback();
    renderPrintSheet(lastResult || calculate(state.mode, state.amount, state));
    showToast(t.invClearedToast, {
      undoLabel: t.undo,
      onUndo: () => {
        if (!lastClearedInvoice) return;
        Object.assign(invoiceData, lastClearedInvoice);
        lastClearedInvoice = null;
        el('invDate').value = invoiceData.date || todayISO();
        el('invDueDate').value = invoiceData.dueDate;
        el('invNo').value = invoiceData.no;
        el('invClient').value = invoiceData.client;
        el('invSubject').value = invoiceData.subject;
        el('invFrom').value = invoiceData.from;
        el('invTNumber').value = invoiceData.tNumber;
        el('invBank').value = invoiceData.bank;
        persistInvoice();
        updateTNumberFeedback();
        renderPrintSheet(lastResult || calculate(state.mode, state.amount, state));
      }
    });
  };

  document.addEventListener('keydown', event => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !helpDialog.open && !invoiceDialog.open) {
        event.preventDefault();
        helpDialog.showModal();
      }
    }
  });
}

function initErrorBoundary() {
  const showFatal = err => {
    const banner = el('fatalError');
    if (banner) {
      el('fatalMsg').textContent = (err && err.message) ? String(err.message).slice(0, 140) : 'Unexpected error.';
      banner.hidden = false;
    }
  };
  window.addEventListener('error', e => showFatal(e.error || new Error(e.message)));
  window.addEventListener('unhandledrejection', e => showFatal(e.reason));
}

function init() {
  initErrorBoundary();
  renderVersionLine();
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));
  applySavedState();
  wireEvents();
  translate();
}

init();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
