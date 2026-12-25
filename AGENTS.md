# jp-invoice-calc 專案規則

此為獨立的 GitHub Pages Web App。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文（台灣）溝通。

## 本專案特有規格與例外

- **地區與分類**：依 `webapp-kit/languages.md` 歸類為 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`JP`**，公開清單 `webApps` 應標註 `data-region="JP"`。
- **語系豁免**：適用 (A) 類「免硬翻 18 語系 UI」豁免條款。產品內文 UI 僅提供目標國母語 **`ja`（日本語）** 與 **`en`（English）**，其餘瀏覽器語系依 `languages.md` 安全回退至 `en`；`tools/directory-names.json` 仍完整提供 18 語系簡短名稱並標示適用日本制度。
- **目前版號狀態**：首版標記為 **`v001 · Beta`**（`version.js` 維持 `v001`，頁首顯示 `v001 · Beta by TaiOne`）；正式移除 `Beta` 前須通過 `webapp-kit/docs/PERSONA-QA.md` 五角色黑盒假人驗貨。
- **法規與試算免責**：結果區與「？」說明頁清楚標示「僅供本機試算參考，非正式稅務／法律意見」，並註明依據日本國稅廳（国税庁）源泉徴収税額 10.21%／20.42% 與適格請求書等保存方式（インボイス制度）10%／8% 端数処理規定。
- **發布與驗證指令**：
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`
  - `node ../webapp-kit/tools/stability-lint.mjs jp-invoice-calc`
  - `node ../webapp-kit/tools/stability-smoke.mjs jp-invoice-calc`
