export interface ChannelDailyRow {
  date: string
  channel: string
  isExampleData: boolean
  spendUsd: number
  clicks: number | null
  leads: number
  qualifiedLeads: number
  cpqlUsd: number
}

export const QUALIFIED_LEAD_DEFINITION =
  'A GoHighLevel opportunity in the Qualified stage, or a booked estimate.'

export const REPORTING_ROWS: ChannelDailyRow[] = [
  {
    date: '2026-11-02',
    channel: 'Google Ads (example data)',
    isExampleData: true,
    spendUsd: 120.0,
    clicks: 80,
    leads: 6,
    qualifiedLeads: 3,
    cpqlUsd: 40.0,
  },
  {
    date: '2026-11-02',
    channel: 'Meta (example data)',
    isExampleData: true,
    spendUsd: 90.0,
    clicks: 110,
    leads: 8,
    qualifiedLeads: 2,
    cpqlUsd: 45.0,
  },
  {
    date: '2026-11-02',
    channel: 'Organic / GA4 demo traffic',
    isExampleData: false,
    spendUsd: 0.0,
    clicks: null,
    leads: 2,
    qualifiedLeads: 1,
    cpqlUsd: 0.0,
  },
  {
    date: '2026-11-03',
    channel: 'Google Ads (example data)',
    isExampleData: true,
    spendUsd: 115.0,
    clicks: 74,
    leads: 5,
    qualifiedLeads: 2,
    cpqlUsd: 57.5,
  },
  {
    date: '2026-11-03',
    channel: 'Meta (example data)',
    isExampleData: true,
    spendUsd: 95.0,
    clicks: 102,
    leads: 7,
    qualifiedLeads: 3,
    cpqlUsd: 31.67,
  },
]

export const DATA_SOURCES = [
  {
    name: 'GA4 Property — Ridgeline Demo Site',
    type: 'Live demo traffic (not Google Merchandise Store)',
    fields: 'sessions, form_submit, booking',
  },
  {
    name: 'Google Sheets — Example data - Google Ads',
    type: 'Example data (synthetic fixture)',
    fields: 'date, spend_usd, clicks, leads, qualified_leads, cpql_usd',
  },
  {
    name: 'Google Sheets — Example data - Meta',
    type: 'Example data (synthetic fixture)',
    fields: 'date, spend_usd, clicks, leads, qualified_leads, cpql_usd',
  },
  {
    name: 'Google Sheets — Example data - Demo CRM Opportunities',
    type: 'Demo CRM export',
    fields: 'date, source_channel, opportunity_name, pipeline_stage, is_qualified_lead',
  },
]
