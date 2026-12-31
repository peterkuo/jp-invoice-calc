# LAW-SPEC: Japan Qualified Invoice System & 2026 Transitional Measures (`jp-invoice-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `jp-invoice-calc`
- **Jurisdiction**: Japan (JP)
- **Statute / Scheme**: Consumption Tax Act (*Shōhizeihō*) & Reiwa 8 (2026) Tax Reform — 2割特例 (through Sep 30, 2026), 3割特例 (sole proprietors 2027–2028), & Non-Invoice Purchase Deduction Transitional Schedule (80% through Sep 30, 2026 -> 70% from Oct 1, 2026)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); tax amounts rounded down (`floor`) to integer yen per Japanese tax convention.
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | National Tax Agency (国税庁 / NTA) | インボイス制度特設サイト — 2割特例・3割特例及び免税事業者からの仕入れに係る経過措置（令和8年度税制改正） | https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice.htm |
| S2 | National Tax Agency (国税庁 / NTA) | 2割特例（インボイス発行事業者となる小規模事業者に対する負担軽減措置）の概要 | https://www.nta.go.jp/publication/pamph/shohi/kaisei/202304/01.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `salesTaxJpy` | integer | `>= 0` | `1000000` | Consumption tax collected on taxable sales (e.g., 10% of ¥10,000,000 = ¥1,000,000). |
| `taxablePurchaseTaxJpy` | integer | `>= 0` | `300000` | Consumption tax on qualified-invoice purchases. |
| `nonInvoicePurchaseTaxJpy` | integer | `>= 0` | `100000` | Consumption tax equivalent on purchases from tax-exempt (non-invoice) suppliers. |
| `period` | enum | `until_2026_09` \| `from_2026_10` | `until_2026_09` | `until_2026_09` = 80% non-invoice deduction & 2割特例 (20% of sales tax); `from_2026_10` = **70%** non-invoice deduction (Reiwa 8 reform, NOT 50%!). |

### 3.2 Core Statutory Constants (Reiwa 8 / 2026 Tax Reform)
1. **Seller Relief — 2割特例 & 3割特例** (S1, S2):
   - **2割特例** (until `2026-09-30` taxable periods): Payable tax = **`20%`** of `salesTaxJpy` (deemed 80% input credit).
   - **3割特例** (Reiwa 8 reform for sole proprietors in 2027–2028): Payable tax = **`30%`** of `salesTaxJpy`.
2. **Buyer Transitional Input Credit on Non-Invoice Suppliers** (Reiwa 8 Reform, S1):
   - `2023-10-01` – `2026-09-30`: **`80%`** deductible.
   - `2026-10-01` – `2028-09-30`: **`70%`** deductible (extended/softened from the original 50% cliff!).
   - `2028-10-01` – `2030-09-30`: `50%`; `2030-10-01` – `2031-09-30`: `30%`; `2031-10-01+`: `0%`.

### 3.3 Exact Calculation Algorithm
```text
nonInvRate = (period == 'until_2026_09') ? 0.80 : 0.70
standardPayable = max(0, salesTaxJpy - taxablePurchaseTaxJpy - floor(nonInvoicePurchaseTaxJpy * nonInvRate))
special20Payable = floor(salesTaxJpy * 0.20)
special30Payable = floor(salesTaxJpy * 0.30)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (¥1M sales tax under 2割特例 -> ¥200,000 payable)**: `salesTaxJpy=1000000, taxablePurchaseTaxJpy=300000, nonInvoicePurchaseTaxJpy=0, period=until_2026_09, standardPayable=700000, special20Payable=200000` (S2).
2. **Case 2 (Until 2026-09-30: ¥100k non-invoice purchase -> 80% = ¥80k credit -> standard ¥620,000)**: `salesTaxJpy=1000000, taxablePurchaseTaxJpy=300000, nonInvoicePurchaseTaxJpy=100000, period=until_2026_09, standardPayable=620000, special20Payable=200000` (S1).
3. **Case 3 (From 2026-10-01 Reiwa 8 reform: ¥100k non-invoice -> 70% = ¥70k credit -> standard ¥630,000)**: `salesTaxJpy=1000000, taxablePurchaseTaxJpy=300000, nonInvoicePurchaseTaxJpy=100000, period=from_2026_10, standardPayable=630000, special30Payable=300000` (S1).
4. **Case 4 (Sole proprietor 3割特例 on ¥1M sales tax -> ¥300,000)**: `salesTaxJpy=1000000, special30Payable=300000` (S1).
5. **Case 5 (High purchases ¥900k on ¥1M sales tax -> standard ¥100,000 beats 2割特例 ¥200,000)**: `salesTaxJpy=1000000, taxablePurchaseTaxJpy=900000, nonInvoicePurchaseTaxJpy=0, period=until_2026_09, standardPayable=100000, special20Payable=200000` (S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`MISMATCH`)**: `calc.js:6-85` implements a freelancer invoice & withholding tax calculator (`10.21%` / `20.42%` and single-invoice 10%/8% rounding) and does not implement Consumption Tax return calculations (`2割特例`, `3割特例`, or `80% -> 70%` non-invoice transitional credits).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified NTA Reiwa 8 (2026) Invoice System rules: 2割特例 (through Sep 2026), 3割特例 (2027–2028), and 80% -> 70% (Oct 1, 2026) buyer transitional credit across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b4 | `implementation-bug` | Read-only audit vs `calc.js`: app models single-invoice 10.21%/20.42% withholding tax billing rather than Consumption Tax 2割/3割特例 & 80%/70% transitional credits (`MISMATCH`). | S1, S2 |
