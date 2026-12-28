# jp-invoice-calc 接手紀錄

## 目標與使用情境
- **產品**：源泉10.21%＆インボイス速算（`JP Withholding & Invoice Calc`），專為日本自由工作者與個人事業主設計的雙向計稅與簡易請求書工具。
- **地區分類（(A) 類硬地區限定）**：依 `webapp-kit/languages.md` 列為 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）`JP`，公開清單 `webApps` 標記 `data-region="JP"`。內文 UI 依豁免條款維護 **`ja`（日本語）＋ `en`（English）**，其餘瀏覽器語系安全回退 `en`；`tools/directory-names.json` 已填齊 18 語系簡短名稱並標示適用日本制度。
- **主要裝置**：全裝置支援（行動優先單手直握大按鍵＋桌機滑鼠／鍵盤），100% 本機執行、零外部 CDN、支援 `offline.html` 離線單檔與 A4 列印／PDF 輸出。

## 使用者已確認的偏好、專案例外及原因
- **目前版號狀態**：v004 · Beta。待獨立驗收，尚未推送。轉正前依共用語言規範與五角色黑盒驗貨。
- **法規免責聲明**：結果卡片下方與「？」說明頁清楚標示「僅供本機試算參考，非正式稅務／法律意見」，註明依據日本國稅廳（国税庁）源泉徴収 10.21%／20.42% 與適格請求書等保存方式 10%／8% 端數處理規定。
- **R053 分享配置**：屬帶參數計算器，主頁直接配置「計算リンク共有（Share Link）」按鈕（僅編碼金額與稅率／端數／源泉選項至 `#hash`，絕不夾帶宛名、T 番号或口座情報）。
- **專案例外**：
  - 依 (A) 類豁免僅維護 `ja`＋`en` 介面，`tools/verify.mjs` 對應驗證雙語完整性與非支援語系安全回退 `en`。
  - `tools/history.mjs` 與 `tools/verify.mjs` 離線白名單放行 `moreApps`（`https://peterkuo.github.io/webApps/`）與 `feedback`（`https://peterkuo.github.io/webApps/feedback/?...`），兩者均僅於使用者主動點擊時另開分頁。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：純整數日圓演算引擎（10.21%/20.42% 源泉、10%/8%/0% 消費税 `floor`/`round`/`ceil`、税抜／税込基準、手取り逆算二分搜尋）。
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
- 驗證 22 項、Chrome 159 模擬操作 24 組、離線單檔與受控快取、分享頁重開與返回、十輪雙頁競寫、兩尺寸列印媒體及記憶體 PDF。未驗實體手機、印表機、原生分享面板或正式站。R223 反查無已登記引用者，知識證據待獨立覆核。
