import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowUpRight, ExternalLink } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TarnMossCanvas } from './components/TarnMossCanvas'
import {
  DATA_SOURCES,
  QUALIFIED_LEAD_DEFINITION,
  REPORTING_ROWS,
} from './data/reportingData'

gsap.registerPlugin(ScrollTrigger)

type PageView = 'report' | 'methodology'

export default function App() {
  const [view, setView] = useState<PageView>('report')
  const [selectedDate, setSelectedDate] = useState<'all' | '2026-11-02' | '2026-11-03'>('all')
  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  const heroCardRef = useRef<HTMLDivElement>(null)
  const heroSectionRef = useRef<HTMLElement>(null)
  const reportUrl = (import.meta.env.VITE_DATA_STUDIO_REPORT_URL ?? '').trim()

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (view !== 'report') return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || !heroCardRef.current || !heroSectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroCardRef.current,
        { y: 26 },
        {
          y: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
    })
    return () => ctx.revert()
  }, [view])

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
    const map = new Map<string, { spend: number; leads: number; qualified: number; isExample: boolean }>()
    for (const r of filteredRows) {
      const prev = map.get(r.channel) ?? { spend: 0, leads: 0, qualified: 0, isExample: r.isExampleData }
      map.set(r.channel, {
        spend: prev.spend + r.spendUsd,
        leads: prev.leads + r.leads,
        qualified: prev.qualified + r.qualifiedLeads,
        isExample: prev.isExample || r.isExampleData,
      })
    }
    return Array.from(map.entries()).map(([channel, stats]) => ({
      channel,
      ...stats,
      cpql: stats.qualified > 0 ? stats.spend / stats.qualified : 0,
    }))
  }, [filteredRows])

  const maxSpend = Math.max(1, ...channelSummary.map((c) => c.spend))
  const maxCpql = Math.max(1, ...channelSummary.map((c) => c.cpql))

  const cardThemeClasses = ['tarn-slate-card', 'tarn-amber-card', 'tarn-moss-card']

  return (
    <div className="min-h-screen bg-[#f1f0ec] text-[#141515] overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#141515] focus:text-white focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>
      {/* Above-the-fold Example Data & Fictional Company Notice (always visible) */}
      <div
        role="status"
        className="w-full bg-[#141515] text-white px-4 py-2 text-center text-[11.5px] leading-snug relative z-50"
      >
        <span className="font-mono uppercase tracking-[0.1em] text-[#d6852c] mr-2">Example Data Notice</span>
        Ridgeline Heating &amp; Air is a fictional Charlotte HVAC company. Google Ads &amp; Meta figures are labeled Example data; GA4 events come from the Ridgeline demo site.
      </div>

      {/* Tarn Sticky Header — light airy over hero, inverts to dark ink bar on scroll */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
          scrolledPastHero || view === 'methodology'
            ? 'bg-[#141515]/95 text-white border-white/10 backdrop-blur-md'
            : 'bg-[#f1f0ec]/82 text-[#141515] border-[#dedcd5] backdrop-blur-md'
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-3.5 sm:px-5 md:px-10 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" aria-hidden="true">
              <path
                d="M4 22c5-8 9-12 12-12s7 4 12 12"
                stroke={scrolledPastHero || view === 'methodology' ? '#f1f0ec' : '#141515'}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="16" cy="25" r="2.2" fill="#d6852c" />
            </svg>
            <span className="font-semibold tracking-[-0.04em] text-[0.98rem] sm:text-[1.15rem]">
              ridgeline <span className={scrolledPastHero || view === 'methodology' ? 'text-white/55 font-normal' : 'text-[#8d8b85] font-normal'}>insights</span>
            </span>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2 text-[11px] sm:text-[12px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.12em]" aria-label="Report">
            <button
              type="button"
              onClick={() => setView('report')}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                view === 'report'
                  ? scrolledPastHero
                    ? 'bg-white text-[#141515]'
                    : 'bg-[#141515] text-white'
                  : scrolledPastHero
                  ? 'text-white/70 hover:text-white'
                  : 'text-[#5c5b57] hover:text-[#141515]'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setView('methodology')}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                view === 'methodology'
                  ? 'bg-white text-[#141515]'
                  : scrolledPastHero
                  ? 'text-white/70 hover:text-white'
                  : 'text-[#5c5b57] hover:text-[#141515]'
              }`}
            >
              Methodology
            </button>
          </nav>

          <a
            href="#detail-table"
            onClick={() => setView('report')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-colors shrink-0 ${
              scrolledPastHero || view === 'methodology'
                ? 'bg-[#d6852c] text-[#141515]'
                : 'bg-[#141515] text-white'
            }`}
          >
            <span>Example Data</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {view === 'report' ? (
        <>
          {/* Tarn Alpine Hero with Granite Boulders + Cursor-Reactive WebGL/Canvas Moss */}
          <section
            ref={heroSectionRef}
            className="relative min-h-[82vh] flex flex-col justify-between overflow-hidden border-b border-[#dedcd5] bg-[#f1f0ec]"
          >
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <img
                src="/images/tarn-granite-bg.webp"
                alt=""
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover object-bottom opacity-95"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(241,240,236,0.92) 0%, rgba(241,240,236,0.58) 46%, rgba(241,240,236,0.08) 100%)',
                }}
              />
            </div>

            {/* Interactive Cursor-Reactive Lichen & Moss Layer over Granite Boulders */}
            <TarnMossCanvas />

            {/* Centered Tarn Headline */}
            <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 md:px-10 pt-14 md:pt-20 text-center">
              <p className="text-[12.5px] tracking-[0.04em] text-[#5c5b57] font-medium">
                Fictional Demo • Cost per Qualified Lead (Example Data)
              </p>
              <h1 className="mt-3 text-[clamp(2.2rem,4.9vw,3.9rem)] leading-[1.04] tracking-[-0.045em] font-normal">
                <span className="text-[#8d8b85] font-light">Spend &amp; leads, </span>
                <span className="text-[#141515]">clearly measured.</span>
              </h1>
              <p className="mt-4 mx-auto max-w-xl text-[14.5px] sm:text-[15.5px] text-[#5c5b57] leading-relaxed">
                <strong>Qualified lead definition:</strong> {QUALIFIED_LEAD_DEFINITION}
              </p>
              <p className="mt-2 text-[12.5px] text-[#61634c]">
                Move your cursor over the granite boulders to grow alpine moss.
              </p>
            </div>

            {/* Rising Frosted Executive Summary Card Framed Between Boulders */}
            <div className="relative z-10 mx-auto max-w-[920px] w-full px-5 md:px-10 pt-10 pb-10">
              <div ref={heroCardRef} className="glass-light rounded-3xl p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141515]/10 pb-4">
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8d8b85]">
                      Ridgeline Heating &amp; Air • Demo Ledger
                    </div>
                    <div className="mt-0.5 text-[15px] font-medium text-[#141515]">
                      Blended Performance Snapshot (Example data)
                    </div>
                  </div>

                  {/* Date Control */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['all', '2026-11-02', '2026-11-03'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`px-3 py-1.5 rounded-full text-[12px] border transition-colors cursor-pointer ${
                          selectedDate === d
                            ? 'bg-[#141515] text-white border-[#141515]'
                            : 'bg-white/75 text-[#5c5b57] border-[#dedcd5] hover:border-[#8d8b85]'
                        }`}
                      >
                        {d === 'all' ? 'All Demo Dates' : d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4 Executive Scorecards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <div className="rounded-2xl bg-white/70 border border-white/90 p-4">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8d8b85]">
                      Total Spend (Example)
                    </div>
                    <div className="mt-1.5 text-[1.65rem] font-normal tracking-[-0.04em] tabular-nums">
                      ${totals.spend.toFixed(2)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/70 border border-white/90 p-4">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8d8b85]">
                      Total Leads (Example)
                    </div>
                    <div className="mt-1.5 text-[1.65rem] font-normal tracking-[-0.04em] tabular-nums">
                      {totals.leads}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/70 border border-white/90 p-4">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8d8b85]">
                      Qualified Leads
                    </div>
                    <div className="mt-1.5 text-[1.65rem] font-normal tracking-[-0.04em] text-[#b8661d] tabular-nums">
                      {totals.qualified}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/70 border border-white/90 p-4">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8d8b85]">
                      Blended CPQL (Example)
                    </div>
                    <div className="mt-1.5 text-[1.65rem] font-normal tracking-[-0.04em] tabular-nums">
                      ${totals.cpql.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#5c5b57]">
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>Scroll to explore channel breakdown</span>
                </div>
              </div>
            </div>
          </section>

          <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1280px] px-5 md:px-10 py-12 md:py-16 space-y-12">
            {/* Tarn 3-Column Channel Bento */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b85]">
                    Channel Breakdown
                  </span>
                  <h2 className="mt-1 text-[clamp(1.5rem,3vw,2.2rem)] font-normal tracking-[-0.03em]">
                    See every channel in your pipeline
                  </h2>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b85]">
                  CPQL = Spend / Qualified Leads
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {channelSummary.map((c, idx) => (
                  <div
                    key={c.channel}
                    className={`${cardThemeClasses[idx % cardThemeClasses.length]} rounded-2xl p-6 flex flex-col justify-between space-y-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-white/70 text-[#5c5b57]">
                        {c.isExample ? 'Example data' : 'GA4 Demo'}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[16px] font-medium text-[#141515]">{c.channel}</h3>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-[12.5px]">
                        <div>
                          <div className="text-[#5c5b57]">Spend</div>
                          <div className="font-medium text-[#141515] tabular-nums">${c.spend.toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="text-[#5c5b57]">Qual. Leads</div>
                          <div className="font-medium text-[#141515] tabular-nums">{c.qualified}</div>
                        </div>
                        <div>
                          <div className="text-[#5c5b57]">CPQL</div>
                          <div className="font-medium text-[#b8661d] tabular-nums">${c.cpql.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive SVG Channel Comparison Bar Chart + Tarn Dark Amber Insight Card */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 glass-light rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8d8b85]">
                      Visual Comparison (Example Data &amp; GA4)
                    </div>
                    <h2 className="mt-1 text-[18px] font-medium tracking-[-0.02em]">
                      Spend vs. CPQL by channel
                    </h2>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-[#5c5b57]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#141515]" />
                      Spend
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#d6852c]" />
                      CPQL
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {channelSummary.map((c) => {
                    const spendPct = Math.round((c.spend / maxSpend) * 100)
                    const cpqlPct = Math.round((c.cpql / maxCpql) * 100)
                    return (
                      <div key={c.channel} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#141515]">{c.channel}</span>
                          <span className="font-mono text-[12px] text-[#5c5b57] tabular-nums">
                            {c.qualified} qual. • ${c.cpql.toFixed(2)} CPQL
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-2.5 w-full rounded-full bg-[#e7e5df] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#141515] transition-all duration-500"
                              style={{ width: `${Math.max(c.spend > 0 ? 4 : 0, spendPct)}%` }}
                            />
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#e7e5df] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#d6852c] transition-all duration-500"
                              style={{ width: `${Math.max(c.cpql > 0 ? 4 : 0, cpqlPct)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Tarn Signature Dark Warm-Amber Insight Card */}
              <div className="lg:col-span-5 tarn-obsidian-insight rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between space-y-6">
                <div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#d6852c]">
                    Governance &amp; Attribution
                  </span>
                  <h2 className="mt-2 text-[22px] font-normal tracking-[-0.02em] text-white">
                    Qualified Lead Definition
                  </h2>
                  <p className="mt-3 text-[14.5px] text-[#f4e6c4]/85 leading-relaxed">
                    {QUALIFIED_LEAD_DEFINITION}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2 text-[12.5px] text-white/75">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-white/55">FORMULA</span>
                    <span className="text-[#f4e6c4]">CPQL = Spend ÷ Qualified Leads</span>
                  </div>
                  <p className="text-white/60">
                    Synthetic ad rows are strictly labeled Example data; live traffic events originate from the Ridgeline demo site.
                  </p>
                </div>
              </div>
            </section>

            {/* Detail Table */}
            <section id="detail-table" className="glass-light rounded-2xl p-6 overflow-x-auto scroll-mt-24">
              <h2 className="text-[18px] font-medium tracking-[-0.02em] mb-4">
                Daily Detail Table (Example data)
              </h2>
              <table className="w-full text-left text-[13px] border-collapse min-w-[640px]">
                <caption className="sr-only">
                  Daily channel spend, leads, qualified leads, and cost per qualified lead (Example data)
                </caption>
                <thead>
                  <tr className="border-b border-[#dedcd5] text-[#8d8b85] font-mono text-[11px] uppercase">
                    <th scope="col" className="py-2.5 pr-4">Date</th>
                    <th scope="col" className="py-2.5 pr-4">Channel</th>
                    <th scope="col" className="py-2.5 pr-4">Spend (USD)</th>
                    <th scope="col" className="py-2.5 pr-4">Clicks</th>
                    <th scope="col" className="py-2.5 pr-4">Leads</th>
                    <th scope="col" className="py-2.5 pr-4">Qualified Leads</th>
                    <th scope="col" className="py-2.5">CPQL (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={`${row.date}-${row.channel}`} className="border-b border-[#dedcd5]/70">
                      <td className="py-3 pr-4 font-mono text-[12px]">{row.date}</td>
                      <td className="py-3 pr-4 font-medium">{row.channel}</td>
                      <td className="py-3 pr-4 tabular-nums">${row.spendUsd.toFixed(2)}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.clicks ?? '—'}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.leads}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.qualifiedLeads}</td>
                      <td className="py-3 font-medium text-[#b8661d] tabular-nums">${row.cpqlUsd.toFixed(2)}</td>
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
                  Uses the Ridgeline GA4 property plus Google Sheets tabs starting with Example data. No personal or real-client ad accounts connected.
                </p>
              </div>
              {reportUrl ? (
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141515] text-white text-[13px] font-medium shrink-0"
                >
                  <span>Open Data Studio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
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
          </main>
        </>
      ) : (
        /* Methodology Page */
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1280px] px-5 md:px-10 py-12 md:py-16">
          <section className="space-y-8 max-w-4xl">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b85]">
                Methodology &amp; Data Governance
              </p>
              <h1 className="mt-2 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.08] tracking-[-0.04em] font-normal">
                How Ridgeline Insights separates live demo traffic from Example data
              </h1>
            </div>

            <div className="tarn-obsidian-insight rounded-2xl p-6 space-y-2 text-white">
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#d6852c]">
                Printed Definition
              </div>
              <h2 className="text-[18px] font-medium">Qualified Lead</h2>
              <p className="text-[14.5px] text-[#f4e6c4]/85">{QUALIFIED_LEAD_DEFINITION}</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-[18px] font-medium">Connected Sources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DATA_SOURCES.map((src, idx) => (
                  <div key={src.name} className="glass-light rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#b8661d]">
                        {src.type}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#8d8b85]">[0{idx + 1}]</span>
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
        </main>
      )}

      <footer className="border-t border-[#dedcd5] py-8 px-5 md:px-10 text-[12.5px] text-[#5c5b57]">
        <div className="mx-auto max-w-[1280px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>Ridgeline Heating &amp; Air — Fictional Portfolio Demonstration</span>
          <span>Ad figures are labeled Example data • Not real advertising results</span>
        </div>
      </footer>
    </div>
  )
}
