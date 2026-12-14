import { methodology } from "@shared/presentation/methodology"
import { useEffect, useState } from "react"
import { ArrowRight, ArrowUpRight, BookOpenText, CalendarDays } from "lucide-react"
import { Link } from "react-router-dom"
import { useLanguage } from "@/layouts/AppShell"
import "./methodology.css"

const headings = {
  "source": "SOURCE RECORDS",
  "snapshots": "WEEKLY SNAPSHOTS",
  "companies": "COMPANY IDENTITY",
  "events": "FROM RECORDS TO EVENTS",
  "counts": "THE FIVE-WEEK WINDOW",
  "categories": "PRODUCT & TRADE CATEGORIES",
  "boundary": "READ WITH CONTEXT"
} as const

export function Methodology() {
  const zh = useLanguage() === "zh"
  const [active, setActive] = useState("source")
  const sections = methodology.map(({ id, zh: chinese, en: english }) => ({
    id, en: headings[id], ...(zh ? chinese : english),
  }))
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
    }, { rootMargin: "-100px 0px -55% 0px" })
    document.querySelectorAll(".method-article").forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return <div className="introduction methodology">
    <header className="method-cover intro-width">
      <div className="intro-edition"><Link to="/">{zh ? "介绍首页" : "Home"} / {zh ? "数据说明" : "Methodology"}</Link><span>CRMMA · READER’S GUIDE</span></div>
      <p className="intro-eyebrow">A NOTE ON OUR DATA</p>
      <h1>{zh ? "读懂数据，" : "Read the records."}<br /><mark>{zh ? "再理解变化。" : "Understand the changes."}</mark></h1>
      <p className="method-lead">{zh ? "一份关于来源、统计口径与使用边界的阅读说明。先知道数字如何形成，再判断它对你意味着什么。" : "A reading guide to sources, definitions and limitations. Understand how a number is formed before deciding what it means for you."}</p>
      <div className="method-meta"><span><BookOpenText size={15} />{zh ? "七节阅读说明" : "Seven reading notes"}</span><span><CalendarDays size={15} />{zh ? "按周观察" : "Weekly observations"}</span><Link to="/meats">{zh ? "查看红肉信息" : "Browse red meat"}<ArrowUpRight size={15} /></Link></div>
    </header>
    <div className="method-layout intro-width">
      <aside className="method-toc"><p className="intro-eyebrow">{zh ? "阅读目录" : "CONTENTS"}</p><nav aria-label={zh ? "数据说明目录" : "Methodology contents"}>{sections.map((s, i) => <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}><small>{String(i + 1).padStart(2, "0")}</small><span>{s.title}</span><ArrowRight size={13} /></a>)}</nav><p className="method-margin-note">{zh ? "名单告诉你现在，比较告诉你变化。" : "The register shows what is there. Comparisons show what changed."}</p></aside>
      <div>{sections.map((s, i) => <section key={s.id} id={s.id} className="method-article"><p className="intro-eyebrow">{String(i + 1).padStart(2, "0")} / {s.en}</p><h2>{s.title}</h2><p>{s.body}</p>
        {s.id === "events" && <div className="method-compound"><span>{zh ? "注册信息变更" : "Registration change"}</span><b>+</b><span>{zh ? "产品范围拓展" : "Scope expansion"}</span><ArrowRight size={16} /><strong>{zh ? "1 个企业周事件" : "1 company-week event"}</strong></div>}
        {s.id === "counts" && <figure className="method-window"><figcaption>{zh ? "示例 · 假设最新数据为第 35 周" : "Example · latest data is W35"}</figcaption><div>{[31, 32, 33, 34, 35].map(w => <span key={w}><small>{zh ? "第" : "WEEK"}</small><strong>{w}</strong><small>{w === 35 ? (zh ? "最新数据周" : "LATEST") : (zh ? "周" : "INCLUDED")}</small></span>)}</div><p>{zh ? "统计第 31—35 周，不是最近 5 次有数据的周。" : "Count W31–W35, not the last five available snapshots."}</p></figure>}
        <aside className="method-note">{s.note}</aside>
      </section>)}</div>
    </div>
    <section className="intro-signoff"><div className="intro-width"><BookOpenText size={28} /><p className="intro-eyebrow">FROM CONTEXT TO OBSERVATION</p><h2>{zh ? "带着口径，回到数据。" : "Back to the data, with context."}</h2><Link className="intro-button" to="/meats">{zh ? "查看红肉信息" : "Browse red meat"}<ArrowUpRight size={16} /></Link></div></section>
  </div>
}
