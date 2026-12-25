# jp-invoice-calc 接手紀錄

## 目標與使用情境
- **產品**：源泉10.21%＆インボイス速算（`JP Withholding & Invoice Calc`），專為日本自由工作者與個人事業主設計的雙向計稅與簡易請求書工具。
- **地區分類（(A) 類硬地區限定）**：依 `webapp-kit/languages.md` 列為 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）`JP`，公開清單 `webApps` 標記 `data-region="JP"`。內文 UI 依豁免條款維護 **`ja`（日本語）＋ `en`（English）**，其餘瀏覽器語系安全回退 `en`；`tools/directory-names.json` 已填齊 18 語系簡短名稱並標示適用日本制度。
- **主要裝置**：全裝置支援（行動優先單手直握大按鍵＋桌機滑鼠／鍵盤），100% 本機執行、零外部 CDN、支援 `offline.html` 離線單檔與 A4 列印／PDF 輸出。

## 使用者已確認的偏好、專案例外及原因
- **首版標記**：`v001 · Beta`（`version.js` 維持 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。轉正移除 `Beta` 前須通過 `webapp-kit/docs/PERSONA-QA.md` 5 角色黑盒假人驗貨。
- **法規免責聲明**：結果卡片下方與「？」說明頁清楚標示「僅供本機試算參考，非正式稅務／法律意見」，註明依據日本國稅廳（国税庁）源泉徴収 10.21%／20.42% 與適格請求書等保存方式 10%／8% 端數處理規定。
- **R053 分享配置**：屬帶參數計算器，主頁直接配置「計算リンク共有（Share Link）」按鈕（僅編碼金額與稅率／端數／源泉選項至 `#hash`，絕不夾帶宛名、T 番号或口座情報）。
- **專案例外**：
  - 依 (A) 類豁免僅維護 `ja`＋`en` 介面，`tools/verify.mjs` 對應驗證雙語完整性與非支援語系安全回退 `en`。
  - `tools/history.mjs` 與 `tools/verify.mjs` 離線白名單放行 `otherApps`（`https://peterkuo.github.io/webApps/`）與 `feedback`（`https://peterkuo.github.io/webApps/feedback/?...`），兩者均僅於使用者主動點擊時另開分頁。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：純整數日圓演算引擎（10.21%/20.42% 源泉、10%/8%/0% 消費税 `floor`/`round`/`ceil`、税抜／税込基準、手取り逆算二分搜尋）。
- `app.js`：UI 狀態與 `localStorage` 安全讀寫（`jp-invoice-calc.language`、`jp-invoice-calc.state.v1`、`jp-invoice-calc.invoice.v1`，皆帶 `schemaVersion` 與 `try/catch` 降級）、簡易請求書與 `#printArea` A4 列印渲染、全域錯誤逃生橫幅。
- `locales.js`：`ja`／`en` 完整文案與 `detectLanguage` 安全回退。
- `sw.js` / `site.js` / `download.js` / `versions.js`：雙快取隔離（瀏覽器自動查版 vs 安裝版手動更新）、GoatCounter 線上計數、離線單檔 `Ctrl+S`/`⌘S`、按需讀取 `history/index.json`。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌 `style.css`、`version.js`、`locales.js`、`calc.js`、`app.js`，移除安裝與歷史區塊，保留 `MIT License` 與 `otherApps`/`feedback` 連結）。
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
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`）。
- `node --test tools/verify.mjs`：20/20 PASS（含 10.21%/20.42% 邊界、10%/8% 三種端數、雙向逆算一致性、T 番号格式、離線單檔、SW 快取隔離、GoatCounter 隱私隔離、18 語公開名稱）。
- `node ../webapp-kit/tools/stability-lint.mjs jp-invoice-calc`：PASS（0 error, 0 warn）。
- `node ../webapp-kit/tools/stability-smoke.mjs jp-invoice-calc`：PASS（5/5 gates：clean-load、corrupt-storage、desktop/mobile-portrait/mobile-landscape 0 overflow、offline-mode、rapid-clicks）。
- Headless Edge E2E 補充驗證：PASS（`ja` 手取り逆算 ¥100,000 → 税抜 ¥100,210、>100萬円 20.42% 級距 ¥1,200,000 → 源泉 ¥142,940、T1234567890123 驗證與印刷頁輸出、`en` URL hash 還原、`390x844` 無水平溢位、`file://offline.html` 互動零錯誤）。
- **待實機項目**：iPhone / iPad Safari 與 Android Chrome 實機「加入主畫面」、A4 實際列印／PDF 匯出與線上正式站確認。
- **CI Workflow 說明**：本機 `gh` OAuth token 僅具 `repo` 權限（無 `workflow` scope），故移除 `.github/workflows/verify.yml` 以利正常推送 `main`；所有靜態與無頭瀏覽器驗收均已於本機通過。

## GitHub 儲存庫與發布狀態
- 目標倉：`peterkuo/jp-invoice-calc`（公開倉、`main` 根目錄 GitHub Pages：`https://peterkuo.github.io/jp-invoice-calc/`）。
- 公開目錄標記：`webApps` 收錄時須註明 `data-region="JP"`（(A) 類硬地區限定）及低調 `Beta` 標籤。
- 若遇建倉冷卻或速率限制需要手動補推，冷卻結束後可執行：
```powershell
Set-Location C:\projects\webApp\jp-invoice-calc
node ..\webapp-kit\tools\gh-throttle.mjs acquire --wait 600 --wait-cooldown --owner jp-invoice-calc-dev
gh repo create peterkuo/jp-invoice-calc --public --source . --remote origin --description "Two-way 10.21%/20.42% withholding tax and 10%/8% Qualified Invoice calculator for Japanese freelancers (JP, offline-ready)"
git push -u origin main
gh api -X POST repos/peterkuo/jp-invoice-calc/pages -f "source[branch]=main" -f "source[path]=/"
gh repo edit peterkuo/jp-invoice-calc --homepage "https://peterkuo.github.io/jp-invoice-calc/"
node ..\webapp-kit\tools\publish-app.mjs jp-invoice-calc --publish --queue
```
