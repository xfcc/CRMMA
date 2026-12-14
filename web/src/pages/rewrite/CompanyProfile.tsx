import { useBrowseContext, useScopedLink } from "@/lib/use-scoped-link"
import { returnPath } from "@/lib/browse-state"
import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { dataApi } from "@/data-v4"
import { useLanguage } from "@/layouts/AppShell"
import type { CompanyDetail } from "@/lib/application-read"
import { categoryPath, formatDate, formatWeek, meatByType } from "@shared/contracts/domain"
import { useData } from "@/lib/use-data"
import { Breadcrumbs, DetailSection, Metric, PageHeader, SearchBox } from "@/components/rewrite/PageParts"
import { EmptyState, ErrorState, LoadingState } from "@/components/rewrite/States"
import { EventCard } from "@/components/rewrite/EventCard"
import { ProductName } from "@/components/rewrite/ProductName"

export function CompanyProfilePage() {
  const { companyKey = "" } = useParams()
  const language = useLanguage()
  const state = useData(() => dataApi.companyDetail(companyKey), [companyKey])
  if (state.loading) return <LoadingState language={language} />
  if (state.error) return <ErrorState language={language} retry={state.retry} />
  if (!state.data) return <EmptyState language={language} />
  return <CompanyView {...state.data} />
}

function CompanyView({ profile, registrations, scopes, events, representative }: CompanyDetail) {
  const language = useLanguage()
  const context = useBrowseContext(), link = useScopedLink()
  const [search, setSearch] = useState("")
  const filteredScopes = useMemo(() => {
    const term = search.trim().toLowerCase()
    return scopes.filter(scope => !term ||
      `${scope.hs_code}${scope.ciq_code} ${scope.hs_code_name} ${scope.ciq_code_name}`.toLowerCase().includes(term))
  }, [scopes, search])
  const meat = meatByType(profile.register_type)
  const marketPath = context.get("origin") ? returnPath(context) : meat ? `/meats/${meat.slug}/companies?country=${profile.country_code}` : "/meats"
  const backLabel = context.get("origin") === "weekly"
    ? (language === "zh" ? "返回周报" : "Back to weekly report")
    : (language === "zh" ? "返回信息列表" : "Back to list")

  return <div className="detail-page">
    <Breadcrumbs items={[{ label: backLabel, to: marketPath }, { label: `${meat?.[language] ?? ""} · ${profile.country_name}` }, { label: language === "zh" ? "企业详情" : "Company" }]} />
    <div className="detail-identity-card">
      <PageHeader variant="detail" eyebrow={`${profile.country_code} · ${profile.reg_co}`} title={profile.enterprise_name || profile.reg_co} description={profile.enterprise_address || undefined} aside={<div className="flex flex-wrap gap-2">
        {!profile.is_current && <span className="status-pill">{language === "zh" ? "仅历史记录" : "Historical record"}</span>}
        {profile.status_name && <span className="status-pill">{profile.is_current ? profile.status_name : (language === "zh" ? `末次可见状态 · ${profile.status_name}` : `Last recorded status · ${profile.status_name}`)}</span>}
        {profile.is_current && !profile.status_name && <span className="status-pill">{language === "zh" ? "当前收录" : "Currently listed"}</span>}
      </div>} />
      {registrations.length > 1 && <p className="text-sm text-muted-foreground">{language === "zh"
        ? "展示状态取自下方标注的代表申请。各申请的状态和产品范围请分别核对。"
        : "The marked application below supplies the displayed status. Check each application and its product coverage separately."}</p>}
      <div className="detail-metrics-grid"><Metric variant="detail" label={language === "zh" ? "首次出现" : "First seen"} value={<span className="text-base">{formatWeek(profile.first_seen_week_id, language)}</span>} /><Metric variant="detail" label={language === "zh" ? "最近出现" : "Last seen"} value={<span className="text-base">{formatWeek(profile.last_seen_week_id, language)}</span>} /><Metric variant="detail" label={language === "zh" ? "注册申请" : "Applications"} value={registrations.length} /><Metric variant="detail" label={language === "zh" ? "产品范围" : "Product scopes"} value={profile.scope_count.toLocaleString()} /></div>
    </div>
    <DetailSection title={language === "zh" ? "最近动态" : "Recent events"}>{events.length ? <div className="event-feed-list">{events.map((event) => <EventCard key={event.event_id} event={event} language={language} />)}</div> : <EmptyState language={language} />}</DetailSection>
    <DetailSection title={language === "zh" ? "注册申请" : "Registration applications"}><div className="grid gap-3 lg:grid-cols-2">{registrations.map((item) => <article className="rounded-lg border bg-surface p-4" key={item.app_seq_no}><div className="flex items-start justify-between gap-3"><div><p className="text-xs text-muted-foreground">{language === "zh" ? "申请编号" : "Application no."}</p><p className="mt-1 font-mono text-sm font-semibold">{item.app_seq_no}</p>
        {item.app_seq_no === representative && <p className="text-xs text-muted-foreground">{language === "zh" ? "企业展示状态取自此申请" : "Source of the displayed status"}</p>}</div><span className="status-pill">{item.status_name || "—"}</span></div><dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm"><Info label={language === "zh" ? "海外编号" : "Overseas no."} value={item.org_no} /><Info label={language === "zh" ? "范围数" : "Scopes"} value={String(item.scope_count)} /><Info label={language === "zh" ? "开始日期" : "Start date"} value={formatDate(item.start_date, language)} /><Info label={language === "zh" ? "结束日期" : "End date"} value={formatDate(item.end_date, language)} /></dl></article>)}</div></DetailSection>
    <DetailSection title={profile.is_current ? (language === "zh" ? "当前注册明细" : "Current registered scopes") : (language === "zh" ? "末次可见注册明细" : "Last recorded registered scopes")} aside={<SearchBox language={language} value={search} onChange={setSearch} placeholder={language === "zh" ? "搜索 CIQ、HS 编码或名称" : "Search CIQ, HS code or name"} />}>{filteredScopes.length === 0 ? <EmptyState language={language} /> : <div className="overflow-hidden rounded-lg border bg-card"><div tabIndex={0} role="region" aria-label={language === "zh" ? "数据表格，可横向滚动" : "Data table, horizontally scrollable"} className="table-scroll"><table className="data-table"><thead><tr><th>{language === "zh" ? "申请编号" : "Application"}</th><th>CIQ</th><th>{language === "zh" ? "CIQ 名称" : "CIQ name"}</th><th>HS</th><th>{language === "zh" ? "HS 名称" : "HS name"}</th></tr></thead><tbody>{filteredScopes.map((scope, index) => <tr key={`${scope.app_seq_no}-${scope.hs_code}-${scope.ciq_code}-${index}`}><td className="font-mono text-xs">{scope.app_seq_no}</td><td><Link className="font-mono text-xs font-semibold text-primary" to={link(categoryPath("ciq", profile.register_type, scope.ciq_code, scope.hs_code))}>{scope.ciq_code}</Link></td><td><ProductName source={scope.ciq_code_name} language={language} /></td><td><Link className="font-mono text-xs font-semibold text-primary" to={link(categoryPath("hs", profile.register_type, scope.hs_code))}>{scope.hs_code}</Link></td><td><ProductName source={scope.hs_code_name} language={language} /></td></tr>)}</tbody></table></div></div>}</DetailSection>
  </div>
}

function Info({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words">{value || "—"}</dd></div> }
