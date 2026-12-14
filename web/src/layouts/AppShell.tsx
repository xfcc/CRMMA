import { useEffect, useState, useRef } from "react"
import { Beef, Menu, X } from "lucide-react"
import { Link, Outlet, useOutletContext, useLocation } from "react-router-dom"
import { copy } from "@/lib/site-copy"
import { type Language } from "@shared/contracts/domain"
import { cn } from "@/lib/utils"
import "@/pages/rewrite/introduction.css"
import "./workspace.css"
import { navigationSection } from "@/lib/navigation"
import { usePageScroll } from "@/lib/use-page-scroll"

export type ShellContext = { language: Language }

export function useLanguage() {
  return useOutletContext<ShellContext | undefined>()?.language ?? "zh"
}

export function AppShell() {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem("crmma-language") === "en" ? "en" : "zh" }
    catch { return "zh" }
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuPanel = useRef<HTMLDivElement>(null)
  const { pathname, hash } = useLocation()
  usePageScroll()
  const isIntroduction = pathname === "/" || pathname.replace(/\/$/, "") === "/methodology"
  useEffect(() => { setMenuOpen(false) }, [pathname, hash])
  useEffect(() => {
    if (!menuOpen) return
    const frame = requestAnimationFrame(() => menuPanel.current?.querySelector<HTMLAnchorElement>("a")?.focus())
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); menuButton.current?.focus() }
    }
    const outside = (event:PointerEvent) => {
      if (!menuPanel.current?.contains(event.target as Node) && !menuButton.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", close)
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", outside) }
  }, [menuOpen])
  useEffect(() => {
    if (!hash) return
    let cancelled = false
    let frame = 0
    // Wait for text layout before positioning deep links on a fresh document.
    document.fonts.ready.then(() => {
      if (!cancelled) frame = requestAnimationFrame(() => {
        let id: string
        try { id = decodeURIComponent(hash.slice(1)) } catch { return }
        document.getElementById(id)?.scrollIntoView({ block: "start" })
      })
    })
    return () => { cancelled = true; cancelAnimationFrame(frame) }
  }, [pathname, hash])
  useEffect(() => { document.documentElement.lang = language === "zh" ? "zh-CN" : "en" }, [language])
  const text = copy[language]

  const changeLanguage = () => {
    const next = language === "zh" ? "en" : "zh"
    try { localStorage.setItem("crmma-language", next) } catch { /* Session-only language */ }
    setLanguage(next)
  }

  return (
    <div className={cn("crm-shell min-h-screen bg-background text-foreground", isIntroduction ? "intro-shell" : "workspace-shell")}>
      <a className="skip-link" href="#main-content">{language === "zh" ? "跳到正文" : "Skip to content"}</a>
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
        <div className="h-1 bg-primary" />
        <div className="site-header-inner mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setMenuOpen(false)}>
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"><Beef className="size-5" /></span>
            <span className="min-w-0">
              <strong className="block truncate text-sm leading-tight tracking-tight md:text-base">{text.siteName}</strong>
              <span className="block text-[11px] font-medium tracking-[0.14em] text-muted-foreground">{text.shortName} · Demo</span>
            </span>
          </Link>
          <button ref={menuButton} aria-controls="site-navigation" className="menu-button rounded-md p-2 md:hidden" aria-label={language === "zh" ? "导航菜单" : "Navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          <div ref={menuPanel} id="site-navigation" className={cn("absolute inset-x-0 top-[68px] hidden border-b bg-card p-4 shadow-sm md:static md:flex md:border-0 md:bg-transparent md:p-0 md:shadow-none", menuOpen && "block")}>
            <nav onClick={event=>{if(menuOpen && (event.target as Element).closest("a")){setMenuOpen(false);menuButton.current?.focus()}}} aria-label={language === "zh" ? "主导航" : "Main navigation"} className="site-navigation flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
              <NavItem to="/" end>{language === "zh" ? "介绍" : "Introduction"}</NavItem>
              <NavItem to="/weekly">{language === "zh" ? "周报" : "Weekly reports"}</NavItem>
              <NavItem to="/meats">{language === "zh" ? "红肉" : "Red meat"}</NavItem>
              <NavItem to="/countries">{language === "zh" ? "国家" : "Countries"}</NavItem>
              <button type="button" aria-label={language === "zh" ? "切换为英文" : "Switch to Chinese"} className="language-button mt-2 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground md:mt-0" onClick={changeLanguage}>
                {language === "zh" ? "EN" : "中文"}
              </button>
            </nav>
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className={isIntroduction ? "intro-main" : "mx-auto min-h-[calc(100vh-154px)] max-w-[1440px] px-4 py-7 md:px-8 md:py-10"}>
        <Outlet context={{ language } satisfies ShellContext} />
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-5 text-xs text-muted-foreground md:px-8">
          <span>{text.source}</span><span>{text.boundary}</span>
          <nav aria-label={language === "zh" ? "页尾导航" : "Footer navigation"} className="mt-3 flex gap-5"><Link to="/">{language === "zh" ? "介绍首页" : "Home"}</Link><Link to="/meats">{language === "zh" ? "红肉" : "Red meat"}</Link><Link to="/countries">{language === "zh" ? "国家" : "Countries"}</Link><Link to="/methodology">{text.methodology}</Link></nav>
        </div>
      </footer>
    </div>
  )
}

function NavItem({ to, children }: { to: string; end?: boolean; children: React.ReactNode }) {
  const {pathname,search}=useLocation()
  const section=navigationSection(pathname,search)
  const active=(to==="/"&&section==="introduction")||(to==="/weekly"&&section==="weekly")||(to==="/meats"&&section==="meats")||(to==="/countries"&&section==="countries")
  return <Link to={to} aria-current={active?"page":undefined} className="site-nav-link">{children}</Link>
}
