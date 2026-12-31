# jp-invoice-calc 接手紀錄

## 目標與使用情境
- **產品**：源泉10.21%＆インボイス速算（`JP Withholding & Invoice Calc`），專為日本自由工作者與個人事業主設計的雙向計稅與簡易請求書工具。
- **地區分類（(A) 類硬地區限定）**：依 `webapp-kit/languages.md` 列為 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）`JP`，公開清單 `webApps` 標記 `data-region="JP"`。內文 UI 依豁免條款維護 **`ja`（日本語）＋ `en`（English）**，其餘瀏覽器語系安全回退 `en`；`tools/directory-names.json` 已填齊 18 語系簡短名稱並標示適用日本制度。
- **主要裝置**：全裝置支援（行動優先單手直握大按鍵＋桌機滑鼠／鍵盤），100% 本機執行、零外部 CDN、支援 `offline.html` 離線單檔與 A4 列印／PDF 輸出。

## 使用者已確認的偏好、專案例外及原因
- **目前版號狀態**：v005 · Beta（已完成 R274 `R0-VERIFIED` 雙核與 `calculator-kit v1.1.0` 純 L1 JSON 同位取代，評審團 2.1 獨立實截圖複驗 **93/100 PASS**，0 P0 / 0 P1；轉正前仍須依 `PERSONA-QA.md` 進行五角色黑盒驗貨）。
- **法規免責聲明**：結果卡片下方與「？」說明頁清楚標示「僅供本機試算參考，非正式稅務／法律意見」，註明依據日本國稅廳（国税庁）源泉徴収 10.21%／20.42% 與適格請求書等保存方式 10%／8% 端數處理規定。
- **R053 分享配置**：屬帶參數計算器，主頁直接配置「計算リンク共有（Share Link）」按鈕（僅編碼金額與稅率／端數／源泉選項至 `#hash`，絕不夾帶宛名、T 番号或口座情報）。
- **專案例外**：
  - 依 (A) 類豁免僅維護 `ja`＋`en` 介面，`tools/verify.mjs` 對應驗證雙語完整性與非支援語系安全回退 `en`。
  - `tools/history.mjs` 與 `tools/verify.mjs` 離線白名單放行 `moreApps`（`https://peterkuo.github.io/webApps/`）與 `feedback`（`https://peterkuo.github.io/webApps/feedback/?...`），兩者均僅於使用者主動點擊時另開分頁。

## 檔案分工、資料保存、版本與快取機制
- `calc-kit.js` / `calc-descriptor.js`：由 `calculator-kit`（`engineVersion: 1.1.0` / `compilerVersion: 1.1.0`）編譯產出之單庫自足核心與 JP 制度描述檔（405 節點、深度 ≤ 32、純 L1 JSON：`tier.progressive`、`solve.monotoneLinear` `nearest-prefer-above`、三種消費稅取整與雙層源泉）；配套來源檔位於 `tools/calculator-kit/`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
- `calc.js`：薄轉接層（零重複數學公式），100% 委派 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 與 `parseStrictInputNumber`（僅先正規化 IME 全形逗號 `，` `\uFF0C`），維持既有匯出介面與 `LAW_META`。
- `app.js`：UI 狀態與 `localStorage` 安全讀寫（`jp-invoice-calc.language`、`jp-invoice-calc.state.v1`、`jp-invoice-calc.invoice.v1`，皆帶 `schemaVersion` 與 `try/catch` 降級）、簡易請求書與 `#printArea` A4 列印渲染、全域錯誤逃生橫幅。
- `locales.js`：`ja`／`en` 完整文案與 `detectLanguage` 安全回退。
- `sw.js` / `site.js` / `download.js` / `versions.js`：雙快取隔離（瀏覽器自動查版 vs 安裝版手動更新）、GoatCounter 線上計數、離線單檔 `Ctrl+S`/`⌘S`、按需讀取 `history/index.json`。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌 `style.css`、`version.js`、`locales.js`、`calc.js`、`app.js`，移除安裝與歷史區塊，保留 `MIT License` 與 `moreApps`/`feedback` 連結）。
- 授權：`MIT License`（`LICENSE`，© 2026 TaiOne）；圖示由 `tools/icons.mjs` 幾何演算法自產 `icons/app-{180,192,512}.png`；無外部素材。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ..\webapp-kit\tools\stability-lint.mjs jp-invoice-calc
node ..\webapp-kit\tools\stability-smoke.mjs jp-invoice-calc
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目
- **v002 評審團修繕摘要（2026-12-26，依 `docs/REVIEW.md`）**：
  - **Top 1 手機首屏與視覺主次**：`.presets` 精簡為單排 3 顆（`¥50,000`、`¥100,000`、`¥1,200,000`，全達 44px 熱區）；`#roundingGroup` 與 `#whBasisGroup` 收進預設收合之 `<details id="advancedRules">` 並於摘要列動態顯示目前設定；`.pill-btn[aria-pressed="true"]` 改為淺鼠尾草綠底（`#edf2ee`）配深綠框字以突顯主按鈕；優化英文標籤（`From Invoice Total`、`Incl. Tax (Combined)`）。
  - **Top 2 更新鎖死與列印邊界修正**：`app.js` 區分初始範例值與使用者手動編輯（`dataset.defaultValue`），`site.js` 的 `canApplyUpdate()` 在未編輯初始範例金額時允許安裝版更新自動重整；`renderPrintSheet()` 空白寄件人不再誤印欄位標題、金額為 `¥0` 按列印改以 Top Layer Toast（`popover="manual"`）提醒、`0%` 免稅時隱藏列印 T 番号並提示、税込基準時於列印表格標註 `(税込基準)` / `(Incl. Tax Base)`。
  - **Top 3 防誤觸 Undo 與雙段源泉明細**：`#outWhMeta` 於超過百萬円時直接顯示 `calc.js` 算出之 `tier1`/`tier2` 拆解金額；`#resetBtn` 獨立置於次要列並與 `#invClear` 皆補上 Top Layer Undo 復原 Toast；移除孤兒死碼 `el('openInvoice');`。
- `node tools/prepare-preview.mjs`：PASS（`Preview v002`，已重建 `offline.html`）。
- `node --test tools/verify.mjs`：20/20 PASS（含 `canApplyUpdate()` 空白／初始範例／使用者編輯三情境驗證、10.21%/20.42% 邊界、雙向逆算一致性、T 番号格式、離線單檔、SW 快取隔離、GoatCounter 隱私隔離、18 語公開名稱）。
- `node ../webapp-kit/tools/stability-lint.mjs jp-invoice-calc`：PASS（0 error, 0 warn）。
- `node ../webapp-kit/tools/stability-smoke.mjs jp-invoice-calc`：PASS（5/5 gates：clean-load、corrupt-storage、desktop/mobile-portrait/mobile-landscape 0 overflow、offline-mode、rapid-clicks）。
- **待實機項目**：iPhone / iPad Safari 與 Android Chrome 實機「加入主畫面」、A4 實際列印／PDF 匯出與線上正式站確認。
- **CI Workflow 說明**：本機 `gh` OAuth token 僅具 `repo` 權限（無 `workflow` scope），故移除 `.github/workflows/verify.yml` 以利正常推送 `main`；所有靜態與無頭瀏覽器驗收均已於本機通過。

## GitHub 儲存庫與發布狀態
- **儲存庫**：`https://github.com/peterkuo/jp-invoice-calc`（公開倉，預設分支 `main`）
- **GitHub Pages**：`https://peterkuo.github.io/jp-invoice-calc/`（來源 `main` 根目錄，HTTPS 強制）
- **已推送部署**：首版 `v001`（`Beta`）提交 `6fba185688119fae8cefd9e0cf04f3b22f368290` 已啟用 Pages，GitHub Pages 部署 ID `8844643852` 回報 `state: "success"`（`2026-12-25T14:10:42Z`）。本機直連 `peterkuo.github.io:443` 逾時（`UND_ERR_CONNECT_TIMEOUT`），正式站實機畫面待使用者端網路確認。
- **公開目錄投遞**：已透過 `publish-app.mjs jp-invoice-calc --publish --queue` 投遞至 `directory_queue`（`id: 70`，待 `webApps` 公關窗口批次 `flush` 並標註 `data-region="JP"` 與 `Beta` 標籤）。
- **後續改版／補同步指令**：
```powershell
Set-Location C:\projects\webApp\jp-invoice-calc
node ..\webapp-kit\tools\publish-app.mjs jp-invoice-calc --publish --queue
```

## Wave 3 CSS 回補（v003，2026-12-27）
- 補齊全域 `[hidden] { display: none !important; }`（R105），並於 `body` / `.card` / `.amount-wrap` 補上 `grid-template-columns: minmax(0, 1fr)`（R170）修復手機 390px `section.card (376>360)` 水平溢位；升版 `v002 -> v003` 並重建 `offline.html`。
- 驗證：`node --test tools/verify.mjs` 20/20 PASS、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。

## v004 · Beta

[核心任務與裝置矩陣](../tools/test-profile.json)（R219）。

- 2026-12-28。整數日圓支援全形數字及分組逗號。金額錯誤時保留原值，停止計算、複製、分享、發票及列印。手取り超出本金範圍會提示。聚焦不改寫內容，輸入旁同步總額與手取り。
- 個人試算與請求書各用原本機鍵。分享頁為明示暫時試算，重載還原分享值，返回載入個人資料。另一分頁修改後不覆寫該筆本機值。日英介面語言移至「？」。
## v005 · Beta — R274 R0 雙核＋`calculator-kit` 同位取代（2026-12-31）

- **R274 法規書雙核修正**：修正前次回填誤判（原 `codex-law-backfill` 誤寫消費稅申報 `2割/3割特例`），改以實際產品範圍（NTA No. 2795 / No. 2792 / No. 6929 / No. 6498 / Q&A 問57）與令和 8 年度未來法（S6：`2027-01-01` 防衛特別所得税 `1.0%` + 復興特別所得税 `1.1%` = 合計 `2.1%` 不變，`enacted-future`）重寫 [LAW-SPEC.md](LAW-SPEC.md)，經獨立唯讀 R0 覆核者雙核通過並標 `R0-VERIFIED`（`check-law-spec.mjs jp-invoice-calc --require-r0-verified` exit 0）。
- **Parity Matrix（零功能閹割）**：
  - `JP-01`（`JP-INVOICE-CALC-P0-001` 整數日圓與全形數字／逗號解析、阻斷小數負號錯分組）：`preserved`
  - `JP-02`（10.21%/20.42% 超過百萬円兩段源泉＋10%/8%/0% 三種取整與税抜/税込基準）：`preserved`
  - `JP-03`（含稅／實拿逆算、`nearest-prefer-above` 等距策略與 `±1 円` 揭露）：`preserved`＋`improved`（`#nearResult` 同步揭露 `±1 JPY` 差額）
  - `JP-04`（A4 簡易請求書、零個資 `#hash` 分享、既有 `jp-invoice-calc.state.v1` / `invoice.v1` 儲存鍵延續）：`preserved`＋`improved`（`if (shared)` 防無關 hash 誤報、`data-role="share"`、`.toast-undo` 44px）
- **版面打磨**：補 `@media (min-width: 760px)` 桌機／橫屏雙欄一屏（`1280×800` `scrollH=800` 零捲動，`main .rules-grid` 單欄對稱排版、`#invoiceDialog` 寬版雙欄）；手機 `390×844` 首屏完整顯示 `#rowNet` 與 `#copyBtn`（含跨年黃條 `#expired`，因 JST 已跨 `2027-01-01 00:00` 觸發 R196 黃條提示，保留開放試算）。
- **完整驗證結果**：
  - 三方對拍（舊版 `41e34a7:calc.js` × 新 `calculator-kit` × 獨立 Oracle）：**15,011 / 15,011** 全符、`0` 退步、`0` 未決、**60,044** 性質斷言全過。
  - 故意破壞突變測試（`mutation-test.mjs`）：**14 / 14** 攔截。
  - 雙向資料遷移與回退演練（`jp-invoice-calc.state.v1`、`jp-invoice-calc.invoice.v1`）：**PASS**。
  - `node tools/verify-calc-app.mjs jp-invoice-calc --require-law-spec --smoke`：**PASS**（11/11 獨立 Oracle、5/5 R230 探針、22/22 `verify.mjs`、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - 獨立評審團 2.1（R221 隔離無頭 Chrome 雙端 6 態實截圖）：第 1 輪 `87/100` → 修繕 2 項 P1＋5 項 P2 後增量複驗 **`93/100 PASS`（0 P0 / 0 P1）**，六大合規底線全綠。
  - 後續可順手打磨（非阻塞）：`desktop-invoice-dialog` 底部 `#invPrint` / `#invClear` 微調 `max-height` 免捲動、`.inv-form label` 補 `align-content: start;` 齊平 `invNo` / `invTNumber`、2027 年度標籤覆核時評估補註「防衛特別所得税」並更新 `reviewDue`。
  - 鎖定雜湊（`calculator-kit.lock.json`）：`runtime=c6f05ac0…`、`descriptor=b00f2679…`、`oracles=2e554a0f…`、`probes=622e0573…`。

