# Ridgeline Ads & Lead Reporting (`ridgeline-insights/`)

> **Fictional Business & Example Data Notice:** Ridgeline Heating & Air is a fictional Charlotte, North Carolina HVAC company created solely for portfolio demonstration. Google Ads and Meta figures in `data/` and on the public page are **Example data**—they are not advertising results for a real business.

## Qualified Lead Definition
**Qualified Lead:** A GoHighLevel opportunity in the `Qualified` stage, or a booked estimate.

## Cost per Qualified Lead (CPQL)
`CPQL = Spend (USD) / Qualified Leads`

## Data Sources
1. **GA4 Property (Live Demo Traffic):** Connected to the `ridgeline-hvac/` landing page (`sessions`, `form_submit`, `booking`). Never use Google's public GA4 Merchandise Store demo account.
2. **Google Sheets — `Example data - Google Ads`:** Daily synthetic spend, clicks, leads, and qualified leads (`data/Example data - Google Ads.csv`).
3. **Google Sheets — `Example data - Meta`:** Daily synthetic spend, clicks, leads, and qualified leads (`data/Example data - Meta.csv`).
4. **Google Sheets — `Example data - Demo CRM Opportunities`:** Exported demo GoHighLevel opportunities (`data/Example data - Demo CRM Opportunities.csv`).

## Looker / Data Studio Build Checklist
1. Sign in to Looker Studio (Data Studio) and create a new report titled **`Ridgeline Heating & Air — Ads & Lead Reporting (Example Data)`**.
2. Add a prominent header banner on every page: **`Fictional Demo — Ad Spend & Leads are Example Data`**.
3. Connect **4 data sources**:
   - Ridgeline GA4 property (live demo events: `form_submit`, `booking`).
   - Google Sheet tab: `Example data - Google Ads`.
   - Google Sheet tab: `Example data - Meta`.
   - Google Sheet tab: `Example data - Demo CRM Opportunities`.
   - *Do not connect any personal, INHAUS, or real-client ad account.*
4. Add a **Date Range Control** at the top of Page 1.
5. Add **Scorecards**: Total Spend (`Example data`), Total Leads, Qualified Leads, and Cost per Qualified Lead (CPQL).
6. Add a **Channel Comparison Bar Chart** (Google Ads vs. Meta vs. Organic/GA4 demo traffic).
7. Add a **Daily Trend Chart** and a **Detail Table** showing date, channel, spend, clicks, leads, qualified leads, and CPQL.
8. Add **Page 2: Methodology**, repeating the Qualified Lead definition and noting that a production client build uses the native Google Ads connector with a consented client ad account.
9. (Optional) Paste the Looker Studio embed URL into `VITE_DATA_STUDIO_REPORT_URL` in `.env` so the `tarn` shell links/embeds it directly.
