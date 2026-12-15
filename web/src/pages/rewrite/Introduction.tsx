import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenText, Building2, CalendarDays, Check, Files, Globe2, Leaf, Search, Tags } from "lucide-react"
import { Link } from "react-router-dom"
import { useLanguage } from "@/layouts/AppShell"
import { CountryFlag } from "@/components/rewrite/CountryFlag"
import { EventMark, eventTypes } from "@/components/rewrite/EventMark"
import { formatWeekWithRange } from "@shared/contracts/domain"
import { useData } from "@/lib/use-data"
import { readApplication } from "@/lib/application-read"

const chapters = ["changes", "features", "coverage", "sources"]

export function Introduction() {
  const language = useLanguage()
  const zh = language === "zh"
  const updates = useData(() => readApplication<string | null>("latest-week"), [])
  const latestWeek = updates.data
  const [chapter, setChapter] = useState("changes")
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)
  const [preview, setPreview] = useState(0)
  const demo = useRef<HTMLDivElement>(null)
  const labels = zh ? ["看见变化", "查看信息", "选择市场", "理解数据"] : ["Changes", "Information", "Markets", "Sources"]
  const steps = zh ? ["两周记录", "标出变化", "形成事件", "查看详情"] : ["Two snapshots", "Find changes", "One event", "View details"]

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => { setReduced(query.matches); if (query.matches) setPlaying(false) }
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setChapter(entry.target.id)
    }, { rootMargin: "-20% 0px -55% 0px" })
    chapters.forEach(id => { const element = document.getElementById(id); if (element) observer.observe(element) })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || reduced) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      const rect = demo.current?.getBoundingClientRect()
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return
      setStep(current => (current + 1) % 4)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [playing, reduced, step])

  return <div className="introduction">
    <section className="intro-hero intro-width">
      <div className="intro-edition"><span>{zh ? "一份持续更新的红肉市场观察手册" : "A living field guide to red meat market access"}</span><span>CRMMA / FIELD NOTES</span></div>
      <div className="intro-cover">
        <p className="intro-eyebrow"><span className="intro-live-dot" /> CHINA RED MEAT MARKET ACCESS</p>
        <h1>Market <em>in view.</em><span className="intro-period">*</span></h1>
        <h2>{zh ? "看清准入名录，" : "Understand market access."}<br /><mark>{zh ? "也看见每周变化。" : "See what changes each week."}</mark></h2>
        <p className="intro-lead">{zh ? "从牛肉、猪肉到羊肉。把公开注册信息，整理成可以查阅、对比和追踪的周度记录。" : "Beef, pork and lamb. Public registration information, organized into weekly records you can explore and compare."}</p>
        <p className="intro-latest-update">{zh ? "最新报告周：" : "Latest reporting week: "}<strong>{latestWeek ? formatWeekWithRange(latestWeek, language) : updates.loading ? (zh ? "正在读取…" : "Loading…") : (zh ? "暂不可用" : "Unavailable")}</strong></p>
        <div className="intro-actions"><Link to="/meats" className="intro-button">{zh ? "查看红肉信息" : "Browse red meat"}<ArrowUpRight size={19} /></Link><a href="#changes" className="intro-text-link">{zh ? "先了解一下" : "Take a look"}<ArrowDown size={16} /></a></div>
      </div>

      <div className="intro-story" ref={demo}>
        <span className="intro-margin-note">{zh ? "变化，藏在两次记录之间。" : "The story is in the difference."}</span>
        <div className="intro-story-stage" data-step={step}>
          <div className="intro-record intro-record-before"><span className="intro-paper-pin" /><div className="intro-record-top"><Files size={18} /><span>{zh ? "上一有效周" : "Previous available week"}</span></div><h3>{zh ? "示例企业 A" : "Example company A"}</h3><div className="intro-hand-rule" /><p>{zh ? "注册地址" : "Registered address"}</p><strong className={step > 0 ? "intro-old-value" : ""}>18 Meadow Road</strong><p>{zh ? "产品范围" : "Product scope"}</p><div className="intro-scope"><span>{zh ? "冷冻牛肉" : "Frozen beef"}</span></div><span className="intro-record-stamp">SNAPSHOT / A</span></div>
          <div className="intro-record intro-record-after"><span className="intro-paper-pin" /><div className="intro-record-top"><CalendarDays size={18} /><span>{zh ? "本周记录" : "Current week"}</span></div><h3>{zh ? "示例企业 A" : "Example company A"}</h3><div className="intro-hand-rule" /><p>{zh ? "注册地址" : "Registered address"}</p><strong className={step > 0 ? "intro-new-value" : ""}>26 Meadow Road</strong><p>{zh ? "产品范围" : "Product scope"}</p><div className="intro-scope"><span>{zh ? "冷冻牛肉" : "Frozen beef"}</span><span className={step > 0 ? "intro-added" : ""}>+ {zh ? "冷鲜牛肉" : "Chilled beef"}</span></div><span className="intro-record-stamp">SNAPSHOT / B</span></div>
          <div className="intro-event-slip"><span className="intro-tape" /><span className="intro-eyebrow">{step === 3 ? "COMPANY / DETAIL" : "WEEKLY / EVENT"}</span><h3>{step === 3 ? (zh ? "一处查看完整记录" : "A complete company record") : (zh ? "两类变化，一条事件。" : "Two changes. One event.")}</h3><p><Check size={14} />{zh ? "注册信息变更 · 1 项" : "Registration update · 1 field"}</p><p><Check size={14} />{zh ? "产品范围拓展 · 1 项" : "Scope expansion · 1 product"}</p>{step === 3 && <div className="intro-detail-strip">{zh ? "基本信息 / 最近动态 / 产品范围" : "Profile / History / Product scope"}</div>}</div>
          <span className="intro-story-arrow" aria-hidden="true">⤴</span><span className="intro-story-star" aria-hidden="true">✳</span>
        </div>
        <div className="intro-playbar"><div role="group" aria-label={zh ? "观察流程分镜" : "Observation storyboard"}>{steps.map((label, index) => <button key={label} aria-pressed={step === index} onClick={() => { setStep(index); setPlaying(false) }}><span>0{index + 1}</span>{label}</button>)}</div></div>
        <p className="intro-example-note">{zh ? "流程示例 · 企业、地址及产品变化仅用于说明" : "Illustrative example · Not actual company or event data"}</p>
      </div>
    </section>

    <nav className="intro-chapters" aria-label={zh ? "介绍页章节" : "Page chapters"}><div className="intro-width"><span><BookOpenText size={16} />{zh ? "观察手册" : "Field guide"}</span><div>{chapters.map((id, index) => <a key={id} href={`#${id}`} aria-current={chapter === id ? "location" : undefined}><small>0{index + 1}</small>{labels[index]}</a>)}</div><Link to="/meats" aria-label={zh ? "查看红肉信息" : "Browse red meat"}><ArrowUpRight size={19} /></Link></div></nav>

    <section className="intro-section intro-width intro-change-section" id="changes">
      <div><p className="intro-eyebrow">01 / FOLLOW THE CHANGES</p><h2>{zh ? <>名录告诉你现在，<br /><span className="intro-underline">变化连接起前后。</span></> : <>The list shows today.<br /><span className="intro-underline">Changes connect the weeks.</span></>}</h2><p className="intro-body">{zh ? "一家企业新被收录了，注册地址变了，或者注册产品范围增加了。单次查询能看到当前记录，连续观察才能知道前后发生了什么。" : "A company appears in the register. An address changes. A product is added. A snapshot shows the current record; successive snapshots reveal the differences."}</p><p className="intro-body">{zh ? "我们按周对比，把同一企业的变化汇成一条事件，同时保留变化前后的具体内容。" : "We compare available weekly snapshots and group each company’s changes into one event, preserving the before and after."}</p><Link to="/meats" className="intro-text-link">{zh ? "去查看市场事件" : "Explore market events"}<ArrowRight size={17} /></Link></div>
      <div className="intro-observation"><span className="intro-tape" /><p className="intro-eyebrow">WHAT TO LOOK FOR / 06</p><h3>{zh ? "每一次变化，都有具体含义。" : "Every change has a specific meaning."}</h3>{(zh ? ["企业收录", "企业移除", "企业状态变更", "注册信息变更", "产品范围拓展", "产品范围收窄"] : ["Company added", "Company removed", "Company status changed", "Registration updated", "Product scope expanded", "Product scope narrowed"]).map((label, i) => <div className="intro-event-type" key={label}><span>0{i + 1}</span><strong>{label}</strong><EventMark type={eventTypes[i]} /></div>)}<p className="intro-example-note">{zh ? "注册注销属于状态变更；从快照中消失才是企业移除。" : "Cancellation is a status change; removal means disappearance from a later snapshot."} {(zh ? "也记录申请增减和产品源名称变更。" : "We also record application additions, removals and product source name changes.")}</p></div>
    </section>

    <section className="intro-section intro-width" id="features"><p className="intro-eyebrow">02 / A CLOSER LOOK</p><h2>{zh ? <>从一条动态，<span className="intro-underline">查到具体信息。</span></> : <>From a change to <span className="intro-underline">the underlying record.</span></>}</h2><p className="intro-body">{zh ? "事件、企业、分类。三个视角，查看同一范围内的信息。" : "Events, companies and categories: three perspectives on the same selected scope."}</p>
      <div className="intro-feature-spread"><div className="intro-feature-selector" role="tablist" aria-label={zh ? "信息浏览预览" : "Information preview"}>{[CalendarDays, Building2, Tags].map((Icon, i) => <button key={i} role="tab" id={`intro-tab-${i}`} aria-controls="intro-preview" aria-selected={preview === i} tabIndex={preview === i ? 0 : -1} onClick={() => setPreview(i)} onKeyDown={event => { if (["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 2 : (i + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : 2)) % 3; setPreview(next); document.getElementById(`intro-tab-${next}`)?.focus() } }}><span className="intro-feature-number">0{i + 1}</span><div><h3><Icon size={20} />{(zh ? ["事件 · 看前后变化", "企业 · 查注册档案", "分类 · 找关联企业"] : ["Events · Follow changes", "Companies · Read profiles", "Categories · Find connections"])[i]}</h3><p>{(zh ? ["变化发生在哪一周？具体改了什么？", "注册信息、申请记录与当前产品范围。", "按具体产品（HS＋CIQ）或商品类别（HS）查阅。"] : ["Which week? What exactly changed?", "Registration, applications and current scope.", "Explore products (HS + CIQ) and HS categories."])[i]}</p></div><ArrowUpRight size={18} /></button>)}</div>
      <div className="intro-preview" id="intro-preview" role="tabpanel" aria-labelledby={`intro-tab-${preview}`} tabIndex={0}><div className="intro-preview-bar"><span><i /><i /><i /></span><span>CRMMA / INFORMATION</span><span>{zh ? "界面示意" : "Illustration"}</span></div><div className="intro-preview-content" key={preview}><div className="intro-preview-country"><CountryFlag countryCode="USA" /><span>{zh ? "牛肉 · 美国" : "Beef · United States"}</span><span>USA</span></div><div className="intro-preview-tabs">{(zh ? ["事件", "企业", "分类"] : ["Events", "Companies", "Categories"]).map((label, i) => <span key={label} data-active={preview === i}>{label}</span>)}</div>
        {preview === 0 ? <><div className="intro-preview-week"><CalendarDays size={15} />{zh ? "本周 / 对比上一有效周" : "Current / previous available week"}</div><h3>{zh ? "示例企业 A" : "Example company A"}</h3><p>{zh ? "注册信息变更，同时拓展产品范围" : "Registration updated and product scope expanded"}</p><div className="intro-preview-diff"><span>18 Meadow Road</span><ArrowRight size={15} /><strong>26 Meadow Road</strong></div><div className="intro-preview-tag">+ {zh ? "冷鲜牛肉" : "Chilled beef"}</div></> : preview === 1 ? <><div className="intro-faux-search"><Search size={15} />{zh ? "企业名称 / 注册编号" : "Company name / registration number"}</div><h3>{zh ? "示例企业 A" : "Example company A"}</h3><dl className="intro-profile-grid"><div><dt>{zh ? "注册状态" : "Registration status"}</dt><dd>{zh ? "有效" : "Valid"}</dd></div><div><dt>{zh ? "注册地址" : "Registered address"}</dt><dd>26 Meadow Road</dd></div><div><dt>{zh ? "产品范围" : "Product scope"}</dt><dd>{zh ? "冷冻牛肉、冷鲜牛肉" : "Frozen beef, chilled beef"}</dd></div></dl></> : <><div className="intro-category-switch">CIQ <span>HS</span></div><div className="intro-category-row"><Tags size={18} /><div><strong>{zh ? "冷冻牛肉" : "Frozen beef"}</strong><p>{zh ? "关联企业 · 示例企业 A" : "Associated company · Example company A"}</p></div><ArrowRight size={16} /></div><div className="intro-category-row"><Tags size={18} /><div><strong>{zh ? "冷鲜牛肉" : "Chilled beef"}</strong><p>{zh ? "查看分类信息与当前关联企业" : "Category details and associated companies"}</p></div><ArrowRight size={16} /></div></>}
      </div><div className="intro-preview-caption">{zh ? "示例内容，用于说明浏览方式。实际信息请查看红肉或国家栏目。" : "Example content explaining the interface. Browse red meat for actual records."}</div></div></div>
    </section>

    <section className="intro-section intro-width" id="coverage"><div className="intro-section-heading"><div><p className="intro-eyebrow">03 / FIND YOUR MARKET</p><h2>{zh ? <>世界很大，<br /><span className="intro-underline">从你关心的市场开始。</span></> : <>A world of markets.<br /><span className="intro-underline">Start with yours.</span></>}</h2></div><p className="intro-body">{zh ? "从肉类或国家进入，查看当前企业名录、分类覆盖，以及近 5 周记录的事件。" : "Start from a meat or country. Explore current companies, categories and events recorded over the latest five-week window."}</p></div><div className="intro-markets">{[{slug:"beef",en:"BEEF",zh:"牛肉",no:"0101",flags:["USA","BRA","AUS"]},{slug:"pork",en:"PORK",zh:"猪肉",no:"0102",flags:["ESP","CAN","FRA"]},{slug:"lamb",en:"LAMB",zh:"羊肉",no:"0103",flags:["NZL","AUS","URY"]}].map(meat => <Link key={meat.slug} to={`/meats/${meat.slug}/events`} className={`intro-market intro-market-${meat.slug}`}><div className="intro-market-top"><span>{meat.no} / MARKET</span><ArrowUpRight /></div><span className="intro-meat-word">{meat.en}</span><h3>{zh ? meat.zh : `${meat.en.charAt(0)}${meat.en.slice(1).toLowerCase()}`}</h3><div className="intro-market-bottom"><div>{meat.flags.map(code => <CountryFlag key={code} countryCode={code} />)}</div><span>{zh ? "查看全部国家信息" : "Browse all countries"}<ArrowRight size={16} /></span></div></Link>)}</div><p className="intro-example-note">{zh ? "国旗为部分市场示意；完整覆盖范围及最新报告周请查看红肉信息。" : "Flags illustrate selected markets. See the meat and country pages for full coverage and latest data weeks."}</p></section>

    <section className="intro-section intro-width intro-source-section" id="sources"><div><p className="intro-eyebrow">04 / KNOW YOUR SOURCES</p><h2>{zh ? <>每一份观察，<br /><span className="intro-underline">都有据可循。</span></> : <>Every observation<br /><span className="intro-underline">starts with a source.</span></>}</h2><p className="intro-body">{zh ? "数据来自海关总署公开的进口食品境外生产企业注册信息。我们整理记录、对比变化，并说明统计方式。" : "Based on GACC’s public registration information for overseas food manufacturers. We organize records, compare changes and explain how counts are calculated."}</p><Link className="intro-text-link" to="/methodology">{zh ? "阅读完整数据说明" : "Read the methodology"}<ArrowUpRight size={17} /></Link></div><div className="intro-source-notes">{[{Icon:Globe2,title:zh?"公开注册信息":"Public registration records",body:zh?"注册记录描述准入信息，不代表实际进口量或交易情况。":"Registration describes market access, not import volumes or transactions."},{Icon:CalendarDays,title:zh?"按周观察，保留前后":"Weekly observations, with context",body:zh?"事件对比前后有效快照；缺失周不会被当成没有变化。":"Events compare available snapshots. Missing weeks do not imply an absence of changes."},{Icon:Files,title:zh?"统计口径清楚可查":"Clearly defined event counts",body:zh?"近 5 周以各肉类最新报告周及此前 4 个自然周计数。同一企业同一周的复合变化计为一条事件。":"The latest data week for each meat plus four preceding calendar weeks. Multiple changes for one company in one week count as one event."}].map(({Icon,title,body})=><article key={title}><Icon size={21}/><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>

    <section className="intro-signoff"><div className="intro-width"><Leaf size={30} /><p className="intro-eyebrow">YOUR NEXT OBSERVATION</p><h2>{zh ? "下一次变化，从这里看见。" : "Your next observation starts here."}</h2><Link className="intro-button" to="/meats">{zh ? "查看红肉信息" : "Browse red meat"}<ArrowUpRight size={19} /></Link><p>{zh ? "牛肉 / 猪肉 / 羊肉　·　公开信息，持续观察" : "BEEF / PORK / LAMB · PUBLIC RECORDS, ONGOING OBSERVATION"}</p></div></section>
  </div>
}
