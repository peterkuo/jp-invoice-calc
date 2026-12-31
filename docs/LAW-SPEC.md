# LAW-SPEC — `jp-invoice-calc` (Japan `JP` · 2026 Withholding Tax & Qualified Invoice System)

> **Truth-First Constitution (R274 r3 #3431)**:
> 1. **No verified real-world knowledge spec, no build.** (Must pass independent R0 dual-check and `check-law-spec.mjs jp-invoice-calc --require-r0-verified` before writing `descriptor.json`, rewriting code, or authoring Oracle expectations.)
> 2. **No confirmed real-world change, no modification to existing calculation rules.**
> 3. **Oracles derive strictly from Section 2–3 official primary sources**, never from legacy engine outputs.

---

## 1. Metadata & Effective Window

- **App Slug**: `jp-invoice-calc`
- **Primary Model / Region**: `A+B+G` · `JP` (`timeZone`: `Asia/Tokyo`)
- **Active Law Window**: `2023-10-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2026-12-31` · Dual-checked by independent read-only reviewer）
- **Rule pin**:
  - `JP.Withholding.Art204.2023-10` — Resident individual manuscript/lecture/freelance fees (`10.21%` up to `¥1,000,000`; `20.42%` on excess over `¥1,000,000`; `FLOOR` to integer JPY per single payment). Scope: `mode=base|gross|net`, `withholding=true`. Excludes non-residents, corporate payees, and salary/employment income.
  - `JP.Withholding.TaxBasis.2023-10` — NTA No. 6929 tax-inclusive default (`whBasis=gross`) vs clearly separated tax-excluded base fee (`whBasis=base`).
  - `JP.Invoice.Rounding.2023-10` — NTA Qualified Invoice System (`適格請求書等保存方式`) single-invoice consumption tax rounding (`10%` standard / `8%` reduced / `0%` exempt option; `FLOOR`, `HALF_UP`, or `CEIL` once per tax rate per invoice).
  - `JP.Invoice.RegNumber.2023-10` — Qualified Invoice registration number format `T` + 13 digits (advisory format check only; no check-digit rejection).
  - Product differences vs Consumption Tax Return: `jp-invoice-calc` is a single-invoice freelancer fee/withholding/take-home calculator and printable A4 simple invoice (NOT an annual Consumption Tax return calculator for `2割特例`/`3割特例` or non-invoice purchase transitional credits).
- **Review**: Author and an independent read-only R0 reviewer separately verified primary NTA pages S1–S5 and Reiwa 8 reform pamphlet S6 (`2027-01-01` Defense Special Income Tax `1.0%` + Reconstruction Special Income Tax `1.1%` = unchanged `2.1%` combined surcharge) and independently recomputed all 5 spot checks (including subcases `¥1,000,005`, `¥155`, `¥104`, `whBasis=gross`, `net=¥100,000`, and `net=¥99,999` gap/tie-break). Approved `R0-VERIFIED` on `2026-12-31`. Local conventions (discrete inverse tie-break policy `nearest-prefer-above`, non-blocking `T\d{13}` advisory check, and hiding T-number in `0%` exempt mode) are explicitly marked non-statutory. Note: once past `reviewDue: 2026-12-31`, UI/help wording should be checked separately for adding 「防衛特別所得税」 alongside 「復興特別所得税」.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | National Tax Agency (国税庁) — Tax Answer No. 2795「原稿料や講演料等を支払ったとき」 | `2013-01-01` – `2026-12-31` | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm |
| S2 | National Tax Agency (国税庁) — Tax Answer No. 2792「源泉徴収が必要な報酬・料金等とは」（含手取契約逆算公式） | `2013-01-01` – `2026-12-31` | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2792.htm |
| S3 | National Tax Agency (国税庁) — Tax Answer No. 6929「消費税等と源泉所得税および復興特別所得税」 | `2023-10-01` – `2026-12-31` | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6929.htm |
| S4 | National Tax Agency (国税庁) — 適格請求書等保存方式に関するQ&A 問57（端数処理：消令70の10・基通1-8-15） | `2023-10-01` – | `in-force` | https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/qa/57.pdf |
| S5 | National Tax Agency (国税庁) — Tax Answer No. 6498「適格請求書等保存方式（インボイス制度）」 | `2023-10-01` – | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6498.htm |
| S6 | National Tax Agency (国税庁) — 令和8年度税制改正：「防衛特別所得税及び復興特別所得税の源泉徴収のあらまし」（防衛特別所得税1.0%創設・復興特別所得税2.1%→1.1%、令和29年末まで延長） | `2027-01-01` – | `enacted-future`（合計付加税率2.1%不變；**不提前套用名稱變更於 2026 視窗**） | https://www.nta.go.jp/publication/pamph/pdf/0026005-024_02.pdf |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds
- **Currency & Input Domain**: Integer JPY (`¥`), non-negative, `0` to `999,999,999,999` (`MAX_YEN`, 12 digits). Strict whole-yen parsing accepts ASCII/full-width digits and valid 3-digit comma groups only; rejects signs (`-`, `−`, `+`), decimal points (`.`, `．`), scientific notation, malformed groups, whitespace between digits, and currency symbols (`JP-INVOICE-CALC-P0-001`).
- **Consumption Tax Rates (`taxRate`)**: `10` (10% standard rate, `標準税率`), `8` (8% reduced rate, `軽減税率`), `0` (0% exempt / out-of-scope option for non-taxable items or exempt suppliers).
- **Consumption Tax Rounding Modes (`rounding`, S4)**: `floor` (`切り捨て`, `FLOOR`), `round` (`四捨五入`, `HALF_UP`), `ceil` (`切り上げ`, `CEIL`), applied **once per tax rate per single invoice** (not per line item).
- **Withholding Tax Rates (S1, S2)**:
  | Single Payment Withholding Base (`whSubject`) | Marginal Rate | Exact Fraction | Rounding |
  |---|---|---|---|
  | `¥0` – `¥1,000,000` (inclusive) | `10.21%` (`10%` income + `0.21%` reconstruction surcharge) | `1021 / 10000` | `FLOOR` (`1円未満切り捨て`) |
  | Over `¥1,000,000` (`excess = whSubject - 1,000,000`) | `20.42%` (`20%` income + `0.42%` reconstruction surcharge) on excess + `¥102,100` | `102100 + floor(excess * 2042 / 10000)` | `FLOOR` (`1円未満切り捨て`) |
- **Withholding Tax Base (`whBasis`, S3)**:
  - `gross`: Consumption-tax-inclusive invoice total (statutory default when fee and consumption tax are NOT separately stated).
  - `base`: Tax-excluded base fee (permitted when fee and consumption tax are clearly separated on the invoice, unchanged under the Qualified Invoice System).
  - When `taxRate = 0`, `gross === base` so `whBasis` has no effect.
- **Qualified Invoice Registration Number (S5)**: Pattern `^T\d{13}$` (uppercase `T` normalized from `t`).

### 3.2 Formula, Calculation Order & Statutory Rounding
- **Forward (`mode = base`, exact integer math)**:
  1. `tax = (taxRate === 0) ? 0 : round_mode(base * taxRate / 100)` (`floor` → `FLOOR`, `round` → `HALF_UP`, `ceil` → `CEIL`).
  2. `gross = base + tax`.
  3. `whSubject = (whBasis === 'gross' && taxRate > 0) ? gross : base`.
  4. `withholding`: if disabled or `whSubject <= 0` → `tier1 = 0, tier2 = 0, total = 0`; else if `whSubject <= 1,000,000` → `tier1 = floor(whSubject * 1021 / 10000), tier2 = 0, total = tier1`; else → `tier1 = 102100, tier2 = floor((whSubject - 1,000,000) * 2042 / 10000), total = tier1 + tier2`.
  5. `net = gross - withholding`.
- **Reverse (`mode = gross` / `mode = net`)**:
  - Solve integer `base` in `[0, 999,999,999,999]` targeting `gross(base) = target` or `net(base) = target`.
  - Exact match takes priority (smallest integer `base` achieving exact equality when multiple exist).
  - **Product Assumption / Non-Statutory Tie-Break Convention**: When discrete 1-yen rounding causes a step jump (e.g., `net` jumps by `+2 JPY` skipping an integer target), select the candidate `base` minimizing `|actual - target|`, breaking exact equidistant ties by preferring `actual >= target` (`nearest-prefer-above`), and transparently surface the signed `diff` (`actual - target`).
  - If `mode = net` and `target > net(999,999,999,999)`, mark `tooHigh` (UI blocks output/print/copy/share).
- **Statutory Rules vs Product Assumptions / Conventions**:
  - Statutory: `10.21%` / `20.42%` rates, `¥1,000,000` per-payment threshold, `FLOOR` to `< 1 JPY` on withholding, tax-inclusive default vs separated tax-excluded option, once-per-rate invoice rounding with issuer choice of `FLOOR`/`HALF_UP`/`CEIL`, `T` + 13 digits format.
  - Product conventions (non-statutory): `12`-digit `MAX_YEN` cap (`999,999,999,999`), single-rate single-item simple A4 invoice, advisory-only `T\d{13}` check (no check-digit block), `nearest-prefer-above` equidistant tie-breaker for unachievable integer targets, default UI option `whBasis = base` (assuming separate consumption tax line on invoice).

### 3.3 Eligibility, Exceptions & Exclusions
- Applies strictly to Japanese tax rules (`JP`), resident individuals paid qualifying fees (`報酬・料金等`, e.g., manuscript, lecture, design fees).
- **Out of scope**: Consumption Tax return filings (`2割特例`, `3割特例`, `80% -> 70%` non-invoice purchase deduction credits, `簡易課税`), corporate payees, non-resident withholding (`20.42%` flat), employment salary withholding tables, multi-rate mixed-item invoices on a single sheet, and special statutory deductions (e.g., travel reimbursements or judicial scrivener `10,000 JPY` fixed deduction).
- **Product convention**: `0%` exempt mode hides T-number on the printed invoice and warns the user (assuming an exempt supplier; not a universal statutory prohibition for registered businesses issuing non-taxable items).

---

## 4. Independent Ground-Truth Spot Checks（5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text (independent of legacy engine execution):

1. **Case 1 (Default / Representative — 10% tax `FLOOR`, 10.21% withholding on tax-excluded base)**: `mode=base, amount=100000, taxRate=10, rounding=floor, withholding=true, whBasis=base` → `tax = floor(100000 * 10 / 100) = 10000`, `gross = 100000 + 10000 = 110000`, `wh = floor(100000 * 1021 / 10000) = 10210` (S1, S3), `net = 110000 - 10210` = **`99790`** (`tier1=10210, tier2=0`).
2. **Case 2 (Two-Tier Threshold Boundary — NTA No. 2795 official example `¥1,500,000` & seam `¥1,000,005`)**:
   - `mode=base, amount=1500000, taxRate=10, rounding=floor, withholding=true, whBasis=base` → `tax = 150000`, `gross = 1650000`, `tier1 = 1000000 * 1021 / 10000 = 102100`, `tier2 = floor((1500000 - 1000000) * 2042 / 10000) = 102100`, `withholding = 102100 + 102100` = **`204200`** (S1 exact example), `net = 1650000 - 204200` = **`1445800`**.
   - `mode=base, amount=1000005, taxRate=0, rounding=floor, withholding=true, whBasis=base` → `tier1 = 102100`, `tier2 = floor(5 * 2042 / 10000) = floor(1.021) = 1`, `withholding` = **`102101`**, `net` = **`897904`**.
3. **Case 3 (Qualified Invoice Once-Per-Rate Rounding & Tax-Inclusive Withholding Default, S3/S4)**:
   - `base=155, taxRate=10` → exact `15.5` → `floor` = **`15`**, `round (HALF_UP)` = **`16`**, `ceil` = **`16`**.
   - `base=104, taxRate=8` → exact `8.32` → `floor` = **`8`**, `round (HALF_UP)` = **`8`**, `ceil` = **`9`**.
   - `mode=base, amount=100000, taxRate=10, rounding=floor, withholding=true, whBasis=gross` → `gross = 110000`, `wh = floor(110000 * 1021 / 10000) = 11231`, `net = 110000 - 11231` = **`98769`**.
4. **Case 4 (Reverse Net-to-Base Exact Match, S1/S2)**: `mode=net, target=100000, taxRate=10, rounding=floor, withholding=true, whBasis=base` → check `base=100209`: `tax=10020, gross=110229, wh=floor(10231.3389)=10231, net=99998`; check `base=100210`: `tax=10021, gross=110231, wh=floor(10231.441)=10231, net=100000` → **`base=100210, exactMatch=true, diff=0`**.
5. **Case 5 (Discrete Step-Jump Gap & `nearest-prefer-above` Tie-Break)**: `mode=net, target=99999, taxRate=10, rounding=floor, withholding=true, whBasis=base` → `base=100209` yields `net=99998` (`diff=-1`); `base=100210` yields `net=100000` (`diff=+1`); no integer `base` yields `99999`; equidistant tie (`|-1| === |+1|`) breaks to `actual >= target` → **`base=100210, net=100000, exactMatch=false, diff=+1`**.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Initial backfill drafted Consumption Tax return (`2割特例`/`3割特例`/`80%->70%`) instead of app's withholding & single-invoice calculator | `misread-or-false-alarm` | S1, S2, S3, S4, S5 | Superseded wrong-domain backfill; preserved historical trace of mismatch finding |
| 2026-12-31 | Author re-audited actual `jp-invoice-calc` statutory scope (NTA No. 2795/2792/6929/6498 & Q&A 57) as `DRAFT` | `verified-enacted-in-force` | S1, S2, S3, S4, S5 | Rewrote Sections 1–4 with 5 independent hand-calculated spot checks |
| 2026-12-31 | Independent read-only second-party R0 review completed (`APPROVE`) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6 | All sources & 5 spot checks independently recomputed (`PASS`); flipped to `R0-VERIFIED` and cleared for migration |
| 2026-12-31 | Reiwa 8 (2026) Defense Special Income Tax (1.0%) + Reconstruction (2.1%→1.1%) effective `2027-01-01` | `enacted-future-scheduled` | S6 | Recorded as future enacted note; combined surcharge stays `2.1%` (`10.21%`/`20.42%` unchanged) |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
