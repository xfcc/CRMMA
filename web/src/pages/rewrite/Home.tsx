import { ArrowRight, Building2, CalendarClock, Tags, MapPinned } from "lucide-react"
import { Link } from "react-router-dom"
import { dataApi } from "@/data-v4"
import { useLanguage } from "@/layouts/AppShell"
import { copy } from "@/lib/site-copy"
import { formatWeekDateRange, formatWeek, meatByType } from "@shared/contracts/domain"
import { useData } from "@/lib/use-data"
import { ErrorState, LoadingState } from "@/components/rewrite/States"
import { PageHeader } from "@/components/rewrite/PageParts"

export function Home() {
  const language = useLanguage()
  const text = copy[language]
  const state = useData(dataApi.meatOverview, [])
  if (state.loading) return <LoadingState language={language} />
  if (state.error || !state.data) return <ErrorState language={language} retry={state.retry} />

  return <>
    <PageHeader eyebrow={language === "zh" ? "公开注册数据 · 周度观察" : "Public registration data · Weekly monitor"} title={language === "zh" ? "红肉" : "Red meat"} description={language === "zh" ? "以海关总署公开注册信息为基础，按周整理企业、具体产品（HS＋CIQ）与商品类别（HS）的当前状态和变更。" : "Weekly views of companies, products (HS + CIQ) and HS categories, based on public GACC registration information."} />
    <section className="grid gap-5 lg:grid-cols-3">
      {state.data.map((item) => {
        const meat = meatByType(item.register_type)
        if (!meat) return null
        return <Link key={item.register_type} to={`/meats/${meat.slug}/events`} className={`workspace-market-card workspace-market-card--${meat.slug}`}>
          <div className="workspace-market-cover">
            <div><span>{item.register_type} / MARKET</span><ArrowRight className="size-5" /></div>
            <em aria-hidden="true">{meat.slug.toUpperCase()}</em>
            <h2>{meat[language]}</h2><p>{formatWeek(item.latest_week_id, language)}</p>
          </div>
          <div className="grid grid-cols-2 gap-px bg-border">
            <Stat icon={<MapPinned />} label={text.countries} value={item.country_count} />
            <Stat icon={<Building2 />} label={text.companies} value={item.company_count} />
            <Stat icon={<Tags />} label={text.ciq} value={item.ciq_category_count} />
            <Stat icon={<CalendarClock />} label={text.recentChanges} value={item.recent_event_count} />
          </div>
          <p className="bg-card px-5 py-3 text-xs text-muted-foreground">{language === "zh" ? "报告周期" : "Reporting period"} · {formatWeekDateRange(item.latest_week_id, language)}</p>
        </Link>
      })}
    </section>
    <div id="weekly-report" className="mt-6 scroll-mt-24">
      <Link to="/weekly" className="ui-button ui-button--secondary">
        {language === "zh" ? "阅读最新周报" : "Read the latest weekly report"}<ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
    <section className="workspace-notes mt-10 grid gap-5 md:grid-cols-3">
      <div><p className="section-kicker">01</p><h2 className="section-title">{language === "zh" ? "从肉类或国家进入" : "Browse by meat or country"}</h2><p className="section-copy">{language === "zh" ? "选择肉类查看全部国家的信息，也可从国家入口查看各肉类。" : "Choose a meat to browse all countries, or start from a country to browse all meats."}</p></div>
      <div><p className="section-kicker">02</p><h2 className="section-title">{language === "zh" ? "事件是周度差异" : "Events are weekly differences"}</h2><p className="section-copy">{language === "zh" ? "每张事件卡对应一家企业在一周内发生的注册信息或产品范围变化。" : "Each event card groups one company’s registration or scope changes for a week."}</p></div>
      <div><p className="section-kicker">03</p><h2 className="section-title">{language === "zh" ? "当前状态与历史分开" : "Current state and history"}</h2><p className="section-copy">{language === "zh" ? "企业和分类列表展示当前快照，详情页同时保留最近事件。" : "Lists show the current snapshot; detail pages retain recent events."}</p></div>
    </section>
  </>
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return <div className="bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="[&>svg]:size-3.5">{icon}</span>{label}</div><strong className="mt-1 block text-xl tabular-nums">{value.toLocaleString()}</strong></div>
}
