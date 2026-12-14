import { ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import { Link } from "react-router-dom"
import { useRef, type ReactNode, type MouseEvent } from "react"
import type { Language } from "@shared/contracts/domain"
import { cn } from "@/lib/utils"

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return <nav aria-label="Breadcrumb" className="workspace-breadcrumbs mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{items.map((item, index) => <span className="flex items-center gap-2" key={`${item.label}-${index}`}>{index > 0 && <span>/</span>}{item.to ? <Link className="hover:text-primary" to={item.to}>{item.label}</Link> : <span>{item.label}</span>}</span>)}</nav>
}

export function PageHeader({ eyebrow, title, description, aside, variant = "default", className }: { eyebrow?: string; title: string; description?: string; aside?: ReactNode; variant?: "default" | "detail"; className?: string }) {
  return <div className={cn("workspace-page-header flex flex-col justify-between gap-4 md:flex-row", variant === "detail" ? "detail-page-header md:items-start" : "mb-7 border-b pb-6 md:items-end", className)}><div className="max-w-3xl">{eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>}<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>{description && <p className="mt-2 text-sm leading-6 text-muted-foreground md:text-base">{description}</p>}</div>{aside}</div>
}

export function Metric({ label, value, note, variant = "card" }: { label: string; value: ReactNode; note?: string; variant?: "card" | "detail" | "strip" }) {
  const className = variant === "detail" ? "detail-metric" : variant === "strip" ? "market-summary-metric" : "rounded-lg border bg-card p-4"
  return <div className={cn(className,"ui-metric")}><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{typeof value === "number" ? value.toLocaleString() : value}</p>{note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}</div>
}

export function DetailSection({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return <section className="detail-panel">
    <div className="detail-panel-header"><h2>{title}</h2>{aside}</div>
    <div className="detail-panel-body">{children}</div>
  </section>
}

export function FilterField({ label, value, onChange, children }: { label:string;value:string;onChange:(value:string)=>void;children:ReactNode }) {
  return <label className="ui-field"><span className="ui-field-label">{label}</span><select aria-label={label} value={value} onChange={event=>onChange(event.target.value)}>{children}</select></label>
}

export function SearchBox({ value, onChange, placeholder, language="zh" }: { value: string; onChange: (value: string) => void; placeholder: string; language?:Language }) {
  const input=useRef<HTMLInputElement>(null)
  return <label className="ui-field ui-search"><span className="ui-field-label">{language==="zh"?"搜索":"Search"}</span><span className="ui-input-wrap"><Search aria-hidden="true" className="ui-search-icon"/><input ref={input} type="search" value={value} onChange={event=>onChange(event.target.value)} aria-label={placeholder} placeholder={placeholder}/>{value&&<button type="button" className="ui-clear" aria-label={language==="zh"?"清空搜索":"Clear search"} onClick={()=>{onChange("");input.current?.focus()}}><X aria-hidden="true" size={16}/></button>}</span></label>
}

export function Pagination({ page, total, pageSize, language, onChange }: { page: number; total: number; pageSize: number; language: Language; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const changePage = (next:number,event:MouseEvent<HTMLButtonElement>) => {
    const region=event.currentTarget.closest(".detail-panel") ?? event.currentTarget.closest("main")?.querySelector(".ui-result-note")
    region?.scrollIntoView({block:"start",behavior:"instant"})
    window.dispatchEvent(new Event("crmma:scroll-position"))
    onChange(next)
  }
  if (pages <= 1 && page <= 1) return null
  return <nav className="ui-pagination" aria-label={language==="zh"?"分页":"Pagination"}><span>{language === "zh" ? `共 ${total.toLocaleString()} 条` : `${total.toLocaleString()} records`}</span><div>{page>pages&&<button className="ui-button ui-button--secondary" onClick={event=>changePage(1,event)}>{language==="zh"?"返回第一页":"Back to first page"}</button>}<button type="button" aria-label={language === "zh" ? "上一页" : "Previous page"} disabled={page <= 1} className="ui-button ui-button--icon" onClick={event => changePage(Math.min(page - 1,pages),event)}><ChevronLeft aria-hidden="true" size={18}/></button><span className="ui-page-number" aria-live="polite">{page} / {pages}</span><button type="button" aria-label={language === "zh" ? "下一页" : "Next page"} disabled={page >= pages} className="ui-button ui-button--icon" onClick={event => changePage(page + 1,event)}><ChevronRight aria-hidden="true" size={18}/></button></div></nav>
}
