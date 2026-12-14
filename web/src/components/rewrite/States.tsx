import { AlertCircle, Inbox, LoaderCircle } from "lucide-react"
import { copy } from "@/lib/site-copy"
import type { Language } from "@shared/contracts/domain"

export function LoadingState({ language }: { language: Language }) {
  return <div className="ui-state ui-state--loading" role="status" aria-live="polite"><div><LoaderCircle aria-hidden="true" className="ui-state-icon loading-pulse"/><span>{copy[language].loading}</span></div></div>
}
export function ErrorState({ language, retry }: { language: Language; retry: () => void }) {
  return <div className="ui-state ui-state--error" role="alert"><div><AlertCircle aria-hidden="true" className="ui-state-icon"/><p>{language === "zh" ? "数据暂时无法读取，请重试。" : "Data could not be loaded. Please try again."}</p><button type="button" className="ui-button ui-button--primary" onClick={retry}>{copy[language].retry}</button></div></div>
}
export function EmptyState({ language, message }: { language: Language; message?: string }) {
  return <div className="ui-state ui-state--empty" role="status"><div><Inbox aria-hidden="true" className="ui-state-icon"/><span>{message ?? copy[language].noResults}</span></div></div>
}
