import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ChevronDown } from "lucide-react"
import type { MarketEvent } from "@shared/contracts/data"
import { useLanguage } from "@/layouts/AppShell"
import { useData } from "@/lib/use-data"
import { formatWeekWithRange, type Language } from "@shared/contracts/domain"
import { EventCard } from "@/components/rewrite/EventCard"
import { PageHeader } from "@/components/rewrite/PageParts"
import { EmptyState, ErrorState, LoadingState } from "@/components/rewrite/States"

import { readApplication } from "@/lib/application-read"

type ReportSummary = { body: string; body_en?: string | null; week_id: string; generated_release_id: string; event_count: number }
type ReportPage = { rows: ReportSummary[]; next: string | null }

export function WeeklyReports() {
  const language = useLanguage()
  const [params] = useSearchParams()
  const legacy = !params.has("report") && params.has("week")
  const week = params.get("report") ?? params.get("week") ?? ""
  return <>
    <PageHeader title={language === "zh" ? "周报" : "Weekly reports"} aside={week && <Link
      to="/weekly" className="ui-button ui-button--secondary">{language === "zh" ? "查看最新周报" : "View latest reports"}</Link>} />
    <WeeklyFeed key={String(legacy)+week} legacy={legacy} week={week} language={language} />
  </>
}

function WeeklyFeed({ legacy, week, language }: { legacy: boolean; week: string; language: Language }) {
  const initial = useData(() => readApplication<ReportPage>("weekly-reports", week ? { [legacy ? "archiveWeek" : "week"]:week } : {}), [legacy,week])
  const [older, setOlder] = useState<ReportPage[]>([])
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const zh = language === "zh"

  if (initial.loading) return <LoadingState language={language} />
  if (initial.error) return <ErrorState language={language} retry={initial.retry} />
  if (!initial.data?.rows.length) return <EmptyState language={language}
    message={week ? (zh ? "这一周没有周报。" : "No report is available for this week.") : (zh ? "暂无周报。" : "No reports yet.")} />

  const reports = [initial.data, ...older].flatMap(page => page.rows)
  const next = (older.at(-1) ?? initial.data).next
  async function loadOlder() {
    if (!next || loadingMore) return
    setLoadingMore(true)
    setLoadError(false)
    try {
      const page = await readApplication<ReportPage>("weekly-reports", { before: next })
      setOlder(pages => [...pages, page])
    } catch {
      setLoadError(true)
    } finally {
      setLoadingMore(false)
    }
  }

  return <div className="space-y-4">
    <div className="space-y-4" aria-label={zh ? "周报列表" : "Report feed"} aria-busy={loadingMore}>
      {reports.map(report => <ReportArticle key={report.week_id} report={report} language={language} />)}
    </div>
    <div className="flex justify-center py-4">
      {loadError ? <ErrorState language={language} retry={loadOlder} />
        : next ? <button type="button" disabled={loadingMore} className="ui-button ui-button--secondary" onClick={loadOlder}>
          {loadingMore ? (zh ? "正在加载…" : "Loading…") : (zh ? "加载更早的周报" : "Load earlier reports")}
        </button> : <p role="status" className="text-sm text-muted-foreground">{zh ? "已到最早一期" : "End of the archive"}</p>}
    </div>
  </div>
}

function ReportArticle({ report, language }: { report: ReportSummary; language: Language }) {
  const zh = language === "zh"
  const [eventsRequested, setEventsRequested] = useState(false)
  const title = `report-${report.week_id}`
  const english = report.body_en?.trim()
  const paragraphs = (zh ? report.body : english || "The English brief is not available yet. You can still view the recorded events.").split(/\n\s*\n/).filter(Boolean)
  return <article aria-labelledby={title} className="overflow-hidden rounded-lg border bg-card">
    <div className="px-5 py-5 md:px-7">
      <h2 id={title} className="text-xl font-semibold">
        <Link className="hover:text-primary" to={`/weekly?report=${report.week_id}`}>{formatWeekWithRange(report.week_id, language)}</Link>
      </h2>
      <div lang={zh ? "zh-CN" : "en"} className="mt-3 max-w-[80ch] space-y-2 text-sm leading-7">
        {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </div>
    {report.event_count > 0 && <details className="border-t group" onToggle={event => {
      if (event.currentTarget.open) setEventsRequested(true)
    }}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-semibold text-primary hover:bg-muted md:px-7">
        <span className="group-open:hidden">{zh ? `展开本周全部 ${report.event_count} 条事件` : `Show all ${report.event_count} events`}</span>
        <span className="hidden group-open:inline">{zh ? "收起本周事件" : "Hide this week's events"}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
      </summary>
      {eventsRequested && <ReportEvents week={report.week_id} language={language} />}
    </details>}
  </article>
}

function ReportEvents({ week, language }: { week: string; language: Language }) {
  const state = useData(() => readApplication<MarketEvent[]>("weekly-events", { week }), [week])
  return <div className="event-feed-list px-3 pb-4 pt-3 md:px-6">
    {state.loading ? <LoadingState language={language} />
      : state.error ? <ErrorState language={language} retry={state.retry} />
        : state.data?.length ? state.data.map(event =>
          <EventCard key={event.event_id} event={event} language={language} reportWeek={week} />)
          : <EmptyState language={language} />}
  </div>
}
