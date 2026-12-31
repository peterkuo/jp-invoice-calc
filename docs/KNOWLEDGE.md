# jp-invoice-calc 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `jp-invoice-calc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 專為日本自由工作者（フリーランス／個人事業主）打造的極簡雙向計稅與簡易請求書工具：一秒完成「税抜／税込／手取り逆算」，精確處理 10.21%／20.42% 源泉徴収與インボイス 10%／8% 端數，並可直接印出乾淨 A4 請求書，100% 本機零上傳。

### 🏛️ 不可動憲法原則
- **(A) 硬地區限定 `JP`**：專注日本國稅制，內文 UI 只維護 `ja`＋`en`（其餘語系回退 `en`），`directory-names.json` 保留 18 語公開名稱；公開清單標註 `data-region="JP"`。
- **整數精確算術**：日圓計算禁止使用浮點乘除造成 1 円誤差，稅額與源泉一律採精確整數分子／分母演算；逆算考慮「每 1 円階梯可能跳 2 円」並透明揭露 `±1 円` 差額。
- **隱私隔離**：個人請求書欄位（宛名、請求元、T 番号、銀行口座）僅存 `localStorage`，絕不編入分享連結 `#hash` 或統計請求。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-25`：「Two-way net-to-gross calculator for Japanese freelancers handling 10.21%/20.42% withholding tax (源泉徴収) and 10%/8% Qualified Invoice (インボイス T-number) rounding rules, plus printable simple invoice.」
- `2026-12-25`：「無印良品式實體工具極簡美學、零廉價 emoji 按鈕、等寬數字防抖動、100% 本機零上傳、離線單檔完整可用、手機單手直覺操作。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **為何「手取り逆算」偶爾會出現 ±1 円提示**：當消費税率 10% 與源泉 10.21% 同時存在且各自取整時，報酬本体每加 1 円，實拿手取り有時維持不變、有時會跳 +2 円，因此數學上少數目標整數（如跳過的單數円）不存在完全相等的税抜整數。App 會顯示最接近的整數報酬並明確提示差額，不靠「給小數点」糊弄。
- **為何 A4 印刷版放在 `#printArea` 而非直接印 `<dialog>`**：手機／桌面瀏覽器列印設定為 `max-height: 86dvh; overflow: auto` 的 `<dialog>` 時常會截斷第二頁或只印出視窗捲動範圍。將 `#printArea` 獨立置於 `<body>` 下並用 `@media print` 切換顯示，能確保各瀏覽器穩定輸出完整 A4 單頁。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策（為何這樣做）
- `2026-12-25`｜計算核心獨立為 `calc.js`｜同時供瀏覽器 `app.js`、`offline.html` 打包與 Node.js `tools/verify.mjs` 直接單元測試，確保前後端演算法零分叉。
- `2026-12-25`｜`site.js` 更新彈窗檢查改為 `document.getElementById('helpDialog') || document.querySelector('dialog')`｜因新增 `#invoiceDialog`，避免 `querySelector('dialog')` 誤判與破壞原本安裝版更新守衛。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-25`｜**不做多品項複雜明細表與顧客資料庫**：守住 80/20 極簡定位，單次簡易請求書對應單一主品目與單一適用稅率，避免主畫面膨脹成複雜會計軟體。
- `2026-12-25`｜**不強制檢查法人番号 Check Digit 並拒絕輸入**：個人事業主的インボイス登録番号雖多為 T＋13 碼，但採寬鬆格式提示 `^T\d{13}$` 而不阻擋印刷，避免極端個案被誤擋。
- `2026-12-25`｜**不硬翻 18 語系產品內文 UI**：依 (A) 類豁免只維護日英雙語，避免非日語母語者讀到生硬機翻日本稅制術語。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

## 領域與參考關係

```knowledge-links
{"app":"jp-invoice-calc","domain":"財務／稅務／法規試算","secondary":["發票"],"families":["docs/KNOWLEDGE-CALC-FINANCE.md"],"links":[]}
```

### v004 · 2026-12-28
- [国税庁 No.2795](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm) 適用日本居住者原稿、演講費等。原則含稅，明確分列時可用未稅報酬。100 萬円以下 10.21%，超額部分 20.42%，不足 1 円捨去。150 萬円對應 204,200 円。非所有收款均適用。
- [適格請求書端數](https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/qa/57.pdf) 每張每種稅率處理一次。本工具一次試算單一稅率。反推先驗 12 位本金上限，離散差額另顯。
- 金額驗完整字串後才去分組。不能移除所有非數字，聚焦時不可重寫內容造成全選失效。只顯示合法值的結果，分享不含請求書欄位。分享頁不讀寫本機個人資料，編輯僅留該畫面，重新載入回到連結原值。

### v005 · 2026-12-31（R274 R0 雙核＋`calculator-kit` 純 L1 同位取代）
- **誤判更正**：`codex-law-backfill` 曾將本案誤填為消費稅申報（`2割特例`/`3割特例`/`80%->70%`）；實際核對 NTA No. 2795 / No. 2792 / No. 6929 / No. 6498 / Q&A 問57 後完成雙核並標記 `R0-VERIFIED`。
- **2027-01-01 未來法確認**：令和 8 年度稅制改正創設防衛特別所得税 `1.0%`、復興特別所得税調降為 `1.1%`（延長至 `2047-12-31`），合計付加税率維持 `2.1%`，故 `10.21%` / `20.42%` 費率與計算式不變。本輪換代依遷移守則保留 `reviewDue: 2026-12-31`（JST 跨年後正常顯示 R196 淡黃提示條），待後續年度文案覆核獨立處理是否補註防衛特別所得税名稱。
- **純 L1 JSON 實作關鍵**：`calculator-kit` 註冊的 `solver.monotone` 無法自 JSON 傳入 `forwardFn`，故本案改以 `solve.monotoneLinear`（`nearest-prefer-above`）＋ `tier.progressive` ＋ packed-score `agg.min`（`max(32*d, -32*d+16)+i`）平行投影（DAG 405 節點、深度 ≤ 32）精確承接全部模式（含 `whBasis='gross'` 嵌套取整）並通過 15,011 組對拍零誤差。
- **IME 全形逗號邊界**：`numeric.mjs` 目前僅將 `[０-９]` 正規化，尚未轉譯全形逗號 `，`（`\uFF0C`）；暫由 `calc.js` 薄轉接先做 `replaceAll('\uFF0C', ',')` 再交 `parseStrictInputNumber`，並已透過 `audit.mjs submit` 回報共用庫。
- **CSS 級聯踩坑**：`@media (min-width: 760px)` 的 `.rules-grid` 覆寫若置於基礎 `.rules-grid` 之前會因同權重失效，需提高選擇器為 `main .rules-grid` 或移至後方。
- **評審團 2.1**：修畢桌機雙欄對稱與手機 `#rowNet`＋`#nearResult` `±1 JPY` 提示後達 **93/100 PASS（0 P0 / 0 P1）**。
