import type { Language } from "../contracts/domain"
import type { MarketEvent } from "../contracts/data"

export function productCode(hs: string, ciq: string) {
  if (!/^\d{10}$/.test(hs) || !/^\d{3}$/.test(ciq)) throw new Error("Expected 10-digit HS and 3-digit CIQ")
  return hs + ciq
}

export function productCodeLabel(code: string) {
  return /^\d{13}$/.test(code) ? `HS ${code.slice(0, 10)} · CIQ ${code.slice(10)}` : `CIQ ${code}`
}

// Separate the source's concatenated bilingual text, never remove qualifiers
// or infer commercial cuts, species, age or storage conditions.
export function productName(source: string, language: Language) {
  const boundary = source.search(/(?<=[\u3400-\u9fff）)])\s*(?=[A-Z][a-z])/)
  if (boundary < 0) return source.trim()
  const zh = source.slice(0, boundary).trim()
  const en = source.slice(boundary).trim()
  return language === "zh" ? zh : en
}

export function categoryEvent(event: MarketEvent, dimension: "ciq" | "hs", code: string): MarketEvent {
  const matches = (scope: MarketEvent["scopes_added"][number]) => dimension === "hs" ? scope.hsCode === code : scope.hsCode + scope.ciqCode === code
  const added = event.scopes_added.filter(matches)
  const removed = event.scopes_removed.filter(matches)
  return { ...event, profile_changes: [], scopes_added: added, scopes_removed: removed,
    event_types: event.event_types.filter(type => type === "company_added" || type === "company_removed" || (type === "scope_added" && added.length > 0) || (type === "scope_removed" && removed.length > 0)) }
}
