import { useMemo, useState } from 'react'
import {
  DATA_SOURCES,
  QUALIFIED_LEAD_DEFINITION,
  REPORTING_ROWS,
} from './data/reportingData'

type PageView = 'report' | 'methodology'

export default function App() {
  const [view, setView] = useState<PageView>('report')
  const [selectedDate, setSelectedDate] = useState<'all' | '2026-11-02' | '2026-11-03'>('all')
  const reportUrl = (import.meta.env.VITE_DATA_STUDIO_REPORT_URL ?? '').trim()

  const filteredRows = useMemo(() => {
    if (selectedDate === 'all') return REPORTING_ROWS
    return REPORTING_ROWS.filter((r) => r.date === selectedDate)
  }, [selectedDate])

  const totals = useMemo(() => {
    const spend = filteredRows.reduce((s, r) => s + r.spendUsd, 0)
    const leads = filteredRows.reduce((s, r) => s + r.leads, 0)
    const qualified = filteredRows.reduce((s, r) => s + r.qualifiedLeads, 0)
    const cpql = qualified > 0 ? spend / qualified : 0
    return { spend, leads, qualified, cpql }
  }, [filteredRows])

  const channelSummary = useMemo(() => {
    const map = new Map<string, { spend: number; leads: number; qualified: number }>()
    for (const r of filteredRows) {
      const prev = map.get(r.channel) ?? { spend: 0, leads: 0, qualified: 0 }
      map.set(r.channel, {
        spend: prev.spend + r.spendUsd,
        leads: prev.leads + r.leads,
        qualified: prev.qualified + r.qualifiedLeads,
      })
    }
    return Array.from(map.entries()).map(([channel, stats]) => ({
      channel,
      ...stats,
      cpql: stats.qualified > 0 ? stats.spend / stats.qualified : 0,
    }))
  }, [filteredRows])

  return (
    <div className="min-h-screen bg-[#f1f0ec] text-[#141515]">
      {/* Above-the-fold Example Data & Fictional Company Notice */}
      <div
        role="status"
        className="w-full bg-[#141515] text-white px-4 py-2 text-center text-[11.5px] leading-snug"
      >
        <span className="font-mono uppercase tracking-[0.1em] text-[#d6852c] mr-2">Example Data Notice</span>
        Ridgeline Heating &amp; Air is a fictional Charlotte HVAC company. Google Ads &amp; Meta figures are labeled Example data; GA4 events come from the Ridgeline demo site.
      </div>

      {/* tarn-inspired Header */}
      <header className="sticky top-0 z-40 bg-[#f1f0ec]/85 backdrop-blur-md border-b border-[#dedcd5]">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
              <path d="M4 22c5-8 9-12 12-12s7 4 12 12" stroke="#141515" strokeWidth="3" fill="none" strokeLinecap="round" />
              <circle cx="16" cy="25" r="2.2" fill="#d6852c" />
            </svg>
            <span className="font-semibold tracking-[-0.04em] text-[1.15rem]">
              ridgeline <span className="text-[#8d8b85] font-normal">insights</span>
            </span>
          </div>

          <nav className="flex items-center gap-2 text-[13px]" aria-label="Report navigation">
            <button
              type="button"
              onClick={() => setView('report')}
              className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                view === 'report' ? 'bg-[#141515] text-white' : 'text-[#5c5b57] hover:text-[#141515]'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setView('methodology')}
              className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                view === 'methodology' ? 'bg-[#141515] text-white' : 'text-[#5c5b57] hover:text-[#141515]'
              }`}
            >
              Methodology
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 md:px-10 py-10 md:py-14 space-y-10">
        {view === 'report' ? (
          <>
            {/* Hero / Question + Date Control */}
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b85]">
                  Fictional Demo • Cost per Qualified Lead (Example Data)
                </p>
                <h1 className="mt-3 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.06] tracking-[-0.04em] font-normal">
                  Spend, leads, and cost per qualified lead by channel
                </h1>
                <p className="mt-3 text-[14.5px] text-[#5c5b57] leading-relaxed">
                  <strong>Qualified lead definition:</strong> {QUALIFIED_LEAD_DEFINITION}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b85] mr-1">
                  Date Control:
                </span>
                {(['all', '2026-11-02', '2026-11-03'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] border transition-colors cursor-pointer ${
                      selectedDate === d
                        ? 'bg-[#141515] text-white border-[#141515]'
                        : 'bg-white/70 text-[#5c5b57] border-[#dedcd5] hover:border-[#8d8b85]'
                    }`}
                  >
                    {d === 'all' ? 'All Demo Dates' : d}
                  </button>
                ))}
              </div>
            </section>

            {/* Scorecards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-light rounded-2xl p-5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b85]">
                  Total Spend (Example data)
                </div>
                <div className="mt-2 text-[1.9rem] font-normal tracking-[-0.04em]">
                  ${totals.spend.toFixed(2)}
                </div>
              </div>
              <div className="glass-light rounded-2xl p-5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b85]">
                  Total Leads (Example data)
                </div>
                <div className="mt-2 text-[1.9rem] font-normal tracking-[-0.04em]">
                  {totals.leads}
                </div>
              </div>
              <div className="glass-light rounded-2xl p-5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b85]">
                  Qualified Leads
                </div>
                <div className="mt-2 text-[1.9rem] font-normal tracking-[-0.04em] text-[#b8661d]">
                  {totals.qualified}
                </div>
              </div>
              <div className="glass-light rounded-2xl p-5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b85]">
                  Blended CPQL (Example data)
                </div>
                <div className="mt-2 text-[1.9rem] font-normal tracking-[-0.04em]">
                  ${totals.cpql.toFixed(2)}
                </div>
              </div>
            </section>

            {/* Channel Comparison */}
            <section className="glass-light rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[18px] font-medium tracking-[-0.02em]">
                  Channel Comparison (Example data &amp; GA4 Demo Traffic)
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b85]">
                  CPQL = Spend / Qualified Leads
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {channelSummary.map((c) => (
                  <div key={c.channel} className="rounded-xl bg-white/70 border border-[#dedcd5] p-4">
                    <div className="text-[13.5px] font-medium text-[#141515]">{c.channel}</div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
                      <div>
                        <div className="text-[#8d8b85]">Spend</div>
                        <div className="font-medium">${c.spend.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-[#8d8b85]">Qual. Leads</div>
                        <div className="font-medium">{c.qualified}</div>
                      </div>
                      <div>
                        <div className="text-[#8d8b85]">CPQL</div>
                        <div className="font-medium text-[#b8661d]">${c.cpql.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Detail Table */}
            <section className="glass-light rounded-2xl p-6 overflow-x-auto">
              <h2 className="text-[18px] font-medium tracking-[-0.02em] mb-4">
                Daily Detail Table (Example data)
              </h2>
              <table className="w-full text-left text-[13px] border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#dedcd5] text-[#8d8b85] font-mono text-[11px] uppercase">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Channel</th>
                    <th className="py-2.5 pr-4">Spend (USD)</th>
                    <th className="py-2.5 pr-4">Clicks</th>
                    <th className="py-2.5 pr-4">Leads</th>
                    <th className="py-2.5 pr-4">Qualified Leads</th>
                    <th className="py-2.5">CPQL (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={`${row.date}-${row.channel}`} className="border-b border-[#dedcd5]/70">
                      <td className="py-3 pr-4 font-mono text-[12px]">{row.date}</td>
                      <td className="py-3 pr-4 font-medium">{row.channel}</td>
                      <td className="py-3 pr-4">${row.spendUsd.toFixed(2)}</td>
                      <td className="py-3 pr-4">{row.clicks ?? '—'}</td>
                      <td className="py-3 pr-4">{row.leads}</td>
                      <td className="py-3 pr-4">{row.qualifiedLeads}</td>
                      <td className="py-3 font-medium text-[#b8661d]">${row.cpqlUsd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Data Studio Link / Embed */}
            <section className="glass-light rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b85]">
                  Looker / Data Studio Report
                </div>
                <h2 className="mt-1 text-[17px] font-medium">
                  {reportUrl
                    ? 'Live Looker Studio report connected'
                    : 'Ready for Looker Studio connection (see README checklist)'}
                </h2>
                <p className="mt-1 text-[13px] text-[#5c5b57]">
                  Uses the Ridgeline GA4 property plus Google Sheets tabs starting with Example data. No personal, INHAUS, or real-client ad accounts connected.
                </p>
              </div>
              {reportUrl ? (
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#141515] text-white text-[13px] font-medium shrink-0"
                >
                  Open Data Studio
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('methodology')}
                  className="px-5 py-2.5 rounded-full bg-[#141515] text-white text-[13px] font-medium shrink-0 cursor-pointer"
                >
                  View Methodology
                </button>
              )}
            </section>
          </>
        ) : (
          /* Methodology Page */
          <section className="space-y-8 max-w-4xl">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b85]">
                Methodology &amp; Data Governance
              </p>
              <h1 className="mt-2 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.08] tracking-[-0.04em] font-normal">
                How Ridgeline Insights separates live demo traffic from Example data
              </h1>
            </div>

            <div className="glass-light rounded-2xl p-6 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b8661d]">
                Printed Definition
              </div>
              <h2 className="text-[18px] font-medium">Qualified Lead</h2>
              <p className="text-[14.5px] text-[#5c5b57]">{QUALIFIED_LEAD_DEFINITION}</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-[18px] font-medium">Connected Sources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DATA_SOURCES.map((src) => (
                  <div key={src.name} className="glass-light rounded-2xl p-5">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#b8661d]">
                      {src.type}
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-medium">{src.name}</h3>
                    <p className="mt-1.5 text-[12.5px] font-mono text-[#5c5b57]">{src.fields}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-light rounded-2xl p-6 text-[13.5px] text-[#5c5b57] space-y-2">
              <p>
                <strong>Why Google&rsquo;s public GA4 demo account is not used:</strong> Official Google documentation notes that the public GA4 Merchandise Store demo account cannot be used with the Analytics Data API, which Looker Studio depends on.
              </p>
              <p>
                <strong>Production client handoff:</strong> In a live client engagement, the Google Ads and Meta Sheets are replaced by native ad connectors using the client&rsquo;s own consented ad account.
              </p>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#dedcd5] py-8 px-5 md:px-10 text-[12.5px] text-[#5c5b57]">
        <div className="mx-auto max-w-[1280px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>Ridgeline Heating &amp; Air — Fictional Portfolio Demonstration</span>
          <span>Ad figures are labeled Example data • Not real advertising results</span>
        </div>
      </footer>
    </div>
  )
}
