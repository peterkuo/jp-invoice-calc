# Japan Withholding & Invoice Calc (源泉10.21%＆インボイス速算)

A local, offline-ready two-way calculator for Japanese freelancers handling **10.21% / 20.42% withholding tax (源泉徴収税)** and **10% / 8% Qualified Invoice (インボイス制度)** consumption tax rounding rules, complete with an A4 printable simple invoice.

**Live site:** [https://peterkuo.github.io/jp-invoice-calc/](https://peterkuo.github.io/jp-invoice-calc/) · [Public Directory](https://peterkuo.github.io/webApps/)

> **Region & Disclaimer:** Designed specifically for Japanese tax rules (`JP`). Results are provided for local estimation convenience only and do not constitute formal tax or legal advice.

## Input and privacy

Enter whole yen up to 999,999,999,999. Full-width digits and correctly grouped commas are accepted. Invalid amounts pause calculation and output. The fee-only withholding basis assumes a separate consumption tax amount on the invoice. See [NTA No. 2795](https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2795.htm).

Shared calculations are temporary. Reloading restores the original link. Returning to your saved calculation discards shared-page edits. A shared page starts with blank invoice fields.

## Features

- **Two-way calculation:** Compute **From Base Fee (税抜)**, **From Gross (税込)**, or **From Net Take-Home (手取り逆算)** using exact integer-yen arithmetic and binary search for 1-yen rounding precision.
- **Withholding tax tiers:** Automatically applies **10.21%** up to ¥1,000,000 and **20.42%** on amounts exceeding ¥1,000,000 (floored to 1 JPY), with optional tax-excluded (standard) vs tax-inclusive basis or 0% exempt toggle.
- **Qualified Invoice rounding:** Supports **10% (Standard)**, **8% (Reduced)**, and **0% (Exempt)** rates with **Floor (切り捨て)**, **Round Half-Up (四捨五入)**, or **Ceil (切り上げ)** rounding.
- **Printable simple invoice:** Enter optional client, item, issuer, `T` + 13-digit registration number, and bank details to print or save a clean monochrome A4 PDF via your browser.
- **100% private & offline-ready:** Zero server uploads, zero external runtime CDNs. Share links encode only amount and tax settings in the URL hash—never personal invoice fields.
- **Languages:** Japanese (`ja`) and English (`en`), with safe fallback to English for unsupported browser locales.

## Updates and offline use

Browser tabs check for updates automatically on load. Installed home-screen apps use **? → Check for updates and install** to update manually without interrupting work in progress. Use **Ctrl+S**, **⌘S**, or **? → Download offline HTML** to save a standalone fixed single-file copy.

For iPhone and iPad, open in Safari and tap **Share → Add to Home Screen**. For Android, open in Chrome and tap **⋮ → Install / Add to Home screen**.

## Page views

On the official GitHub Pages site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page views under the fixed path `/jp-invoice-calc/`, excluding URL parameters, fragments, input values, local previews, and offline files.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
