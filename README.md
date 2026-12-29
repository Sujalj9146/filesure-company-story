# Company Story — Tarangini Packaging Private Limited

A responsive, client-side filing dashboard for FileSure's take-home task. The supplied company and amounts are fictional. The original dataset is retained unchanged apart from file-ending whitespace.

**Live demo:** https://tarangini-company-story.basicdace32768.chatgpt.site

## Run locally (Node.js 24 recommended)

```bash
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite. `npm run build` generates the deployable `dist/` folder. `npm run preview` previews the production build.

## User experience

- Quick overview: first and latest usable revenue, latest profit and margin, financial coverage, and data concerns.
- Side-by-side revenue and profit/loss charts; a tabular alternative with source IDs, margins and missing values.
- Chronological event history with filter and search; includes funding, directors, annual returns and original/revised accounts.
- Data-quality report with eight findings for the supplied dataset, explicit treatment and affected filing identifiers.
- JSON upload, raw dataset download, empty and invalid-input handling. Processing happens in the browser; uploaded datasets are not sent to a server.

## Architecture

```text
public/filings.json or uploaded JSON
     ↓ JSON.parse
src/model.ts (analyze)
     ↓ strict record/date/FY validation
     ↓ normalize units; deduplicate; quarantine conflicts
     ↓ select explicit latest revisions; mark missing years
     ↓ flag suspect revenue and loan chronology
     → typed Model (filings, years, issues, source IDs)
src/main.tsx → overview / charts / timeline / data quality
src/style.css → responsive layout and styling
Original source → raw JSON download
```

The model is independent of React. No backend, API key, database, LLM API or runtime network dependency is necessary. The app fetches its bundled sample once.

## Data decisions and evidence

| Problem | Treatment |
|---|---|
| Mixed date formats (S1081) | Parse only ISO YYYY-MM-DD and DD/MM/YYYY; validate calendar dates, normalize ISO |
| Duplicate S1081 | Collapse an exact normalized match; quarantine conflicting duplicates |
| Out-of-order records | Sort by normalized filing date, never reorder the source file |
| Mixed rupees, lakhs, crores | Convert to integer rupees using 1 / 100,000 / 10,000,000 |
| Missing FY 2020-21 | Gap, no fabricated values or zeros |
| Revised FY 2021-22 | Choose explicitly marked later S1171; retain S1166 in history as superseded |
| S1239 FY 2023-24 | Flag possible unit error using a documented >10x comparison with both adjacent years; retain values as filed (₹8.91 lakh and ₹77,000), exclude unverified figure from overview trend |
| S1190/S1102 | Repayment precedes registration for matching lender/amount; show both, no definitive loan status |

Negative profit is a real reported loss, not a data error. Fiscal year is distinct from calendar filing date. FY 2024-25 latest revenue is ₹11.246 crore with profit ₹1.023 crore; margin ~9.1%. Financial statements are not summed across years or revisions.

## Verification

`npm test` uses Node's native test runner and TypeScript support (Node 24): six tests cover deduplication, ordering, currency, revisions, missing FY, anomaly flags, source immutability, malformed/empty data, dates and large input. The TypeScript production build is also checked. To run the optional Chromium browser smoke test, install Playwright and its browser then run `npm run preview` in a separate terminal and `node tests/browser-smoke.cjs`. Alternatively set CHROMIUM_PATH to a local Chromium binary.

## Deploy

GitHub Pages: build with `npm run build`. Publish `dist/` via GitHub Actions or copy its contents to `docs/` and choose main /docs in Settings → Pages. Vite uses relative asset URLs so the same build works under a repository path. Vercel/Netlify: framework Vite, build command `npm run build`, output directory `dist`.

## AI chats and video

The applicant must export the actual complete, unedited project conversations as Markdown into `ai-chats/`. Do not manufacture a transcript. The applicant must record their own 5-minute screen-and-camera walkthrough and submit its link with the live page and public repository. This repository includes no invented chats or video.
