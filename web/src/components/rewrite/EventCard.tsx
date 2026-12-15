import { useScopedLink } from "@/lib/use-scoped-link"
import { useId, useState } from "react"
import { ArrowRight, CalendarRange, ChevronDown } from "lucide-react"
import { Link } from "react-router-dom"
import type { MarketEvent, ScopeChange } from "@shared/contracts/data"
import { describeEvent } from "@shared/presentation/event-presentation"
import { EventMark } from "./EventMark"
import { ProductName } from "./ProductName"
import { categoryPath, companyPath, eventTypeLabel, fieldLabel, formatWeek, formatWeekDateRange, meatLabel, type Language } from "@shared/contracts/domain"
import { cn } from "@/lib/utils"

export function EventCard({ event, language, reportWeek }: { event: MarketEvent; language: Language; reportWeek?: string }) {
  const link = useScopedLink(reportWeek)
  const [expanded, setExpanded] = useState(false)
  const detailId = useId()
  const detailCount = event.profile_changes.length + event.scopes_added.length + event.scopes_removed.length
  const collapsible = detailCount > 3
  const showDetails = detailCount > 0 && (!collapsible || expanded)
  const presentation = describeEvent(event, language)

  return <article className="event-feed-entry">
    <div className="event-feed-rail" aria-hidden="true">
      <div className={cn("event-feed-avatar", `event-feed-avatar--${presentation.visualType}`)}>
        <EventMark type={presentation.visualType} />
      </div>
    </div>
    <div className="event-feed-card">
      <div className="event-period-bar">
        <div className="event-period-primary">
          <span className="event-period-icon" aria-hidden="true">
            <CalendarRange />
          </span>
          <div>
            <span className="event-period-label">{language === "zh" ? "报告周期" : "Reporting period"}</span>
            <WeekPeriod weekId={event.week_id} language={language} className="event-period-value" />
          </div>
        </div>
        {event.previous_week_id && <div className="event-period-comparison">
          <span>{language === "zh" ? "对比周期" : "Comparison period"}</span>
          <WeekPeriod weekId={event.previous_week_id} language={language} />
        </div>}
      </div>

      <header className="event-feed-header">
        <div className="min-w-0">
          <div className="text-[15px] leading-6">
          <Link to={link(companyPath(event.company_key))} className="font-semibold text-foreground hover:text-primary">
            {event.enterprise_name || event.reg_co}
          </Link>
          <span className="text-muted-foreground"> {presentation.lead}</span>
          </div>
          <div className="event-feed-meta">
            <span>{language === "zh" ? "注册编号" : "Registration no."}</span>
            <span className="font-mono">{event.reg_co}</span><span>{meatLabel(event.register_type, language)} · {event.country_name || event.country_code}</span>
          </div>
        </div>
      </header>

      <div className="event-feed-body">
        <p className="event-feed-summary">{presentation.summary}</p>

        <div className="event-type-list" aria-label={language === "zh" ? "事件类型" : "Event types"}>
          {event.event_types.map((type) => <span key={type}><EventMark type={type} />{eventTypeLabel(type, language)}</span>)}
        </div>

        {collapsible && <button
          type="button"
          className="event-detail-toggle"
          aria-expanded={expanded}
          aria-controls={detailId}
          onClick={() => setExpanded((value) => !value)}
        >
          <span>{expanded
            ? (language === "zh" ? "收起变更明细" : "Hide change details")
            : (language === "zh" ? `展开 ${detailCount} 项变更明细` : `Show ${detailCount} change details`)}</span>
          <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
        </button>}

        {showDetails && <div id={detailId} className="event-detail-panel">
          <ProfileChanges event={event} language={language} link={link} />
          <ScopeList rows={event.scopes_added} action="added" language={language} registerType={event.register_type} link={link} />
          <ScopeList rows={event.scopes_removed} action="removed" language={language} registerType={event.register_type} link={link} />
        </div>}
      </div>
    </div>
  </article>
}

function WeekPeriod({ weekId, language, className }: { weekId: string; language: Language; className?: string }) {
  const dateRange = formatWeekDateRange(weekId, language)
  return <time className={className} dateTime={weekId}>
    <span>{formatWeek(weekId, language)}</span>
    {dateRange && <span className="event-period-date">{language === "zh" ? `（${dateRange}）` : `(${dateRange})`}</span>}
  </time>
}

function ProfileChanges({ event, language, link }: { event: MarketEvent; language: Language; link: (path: string) => string }) {
  if (!event.profile_changes.length) return null
  return <section>
    <h3 className="event-section-title">{event.profile_changes.some(change => change.product)
      ? (language === "zh" ? "字段变更明细" : "Field changes")
      : (language === "zh" ? "注册信息" : "Registration details")}</h3>
    <div className="divide-y overflow-hidden rounded-md border bg-card">
      {event.profile_changes.map((change, index) => <div key={`${change.field}-${index}`} className="grid gap-1.5 px-3 py-2.5 text-sm md:grid-cols-[140px_1fr]">
        <span className="text-muted-foreground">{fieldLabel(change.field, language)}
          {change.applicationNo && <small className="block font-mono">{language === "zh" ? "申请" : "Application"} {change.applicationNo}</small>}
          {change.product && <Link className="block font-mono text-primary" to={link(categoryPath("ciq", event.register_type, change.product.ciqCode, change.product.hsCode))}>
            {change.product.hsCode} + {change.product.ciqCode}
          </Link>}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <del className="break-words text-muted-foreground">{change.oldValue || "—"}</del>
          <ArrowRight className="size-3.5 shrink-0" />
          <ins className="break-words text-foreground no-underline">{change.newValue || "—"}</ins>
        </span>
      </div>)}
    </div>
  </section>
}

function ScopeList({ rows, action, language, registerType, link }: { rows: ScopeChange[]; action: "added" | "removed"; language: Language; registerType: string; link: (path: string) => string }) {
  if (!rows.length) return null
  const added = action === "added"
  return <section>
    <h3 className="event-section-title">{added ? (language === "zh" ? "拓展产品范围" : "Scopes added") : (language === "zh" ? "收窄产品范围" : "Scopes removed")}</h3>
    <div className="divide-y overflow-hidden rounded-md border bg-card">
      {rows.map((scope, index) => <div key={`${scope.hsCode}-${scope.ciqCode}-${index}`} className="flex gap-3 px-3 py-2.5 text-sm">
        <EventMark type={added ? "scope_added" : "scope_removed"} />
        <div className="min-w-0">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <Link className="font-mono font-medium hover:text-primary" to={link(categoryPath("ciq", registerType, scope.ciqCode, scope.hsCode))}>CIQ {scope.ciqCode}</Link>
            <Link className="font-mono font-medium hover:text-primary" to={link(categoryPath("hs", registerType, scope.hsCode))}>HS {scope.hsCode}</Link>
            {scope.applicationNo && <span className="font-mono text-muted-foreground">{language === "zh" ? "申请" : "Application"} {scope.applicationNo}</span>}
          </div>
          <div className="mt-1 text-xs text-muted-foreground"><ProductName source={scope.ciqCodeName || scope.hsCodeName} language={language} /></div>
        </div>
      </div>)}
    </div>
  </section>
}
