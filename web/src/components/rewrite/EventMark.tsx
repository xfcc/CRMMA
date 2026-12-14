import "./event-mark.css"

export const eventTypes = ["company_added", "company_removed", "registration_status_changed", "company_field_changed", "scope_added", "scope_removed"] as const
export const applicationEventTypes = [
  "company_added", "company_removed", "registration_added", "registration_removed", "registration_status_changed",
  "registration_field_changed", "scope_added", "scope_removed", "scope_name_changed",
] as const

const marks: Record<string, { symbol: string; tone: string }> = {
  company_added: { symbol: "+", tone: "addition" },
  company_removed: { symbol: "−", tone: "removal" },
  registration_status_changed: { symbol: "↔", tone: "change" },
  company_field_changed: { symbol: "↗", tone: "change" },
  registration_field_changed: { symbol: "↗", tone: "change" },
  registration_added: { symbol: "+", tone: "addition" },
  registration_removed: { symbol: "−", tone: "removal" },
  scope_name_changed: { symbol: "↗", tone: "change" },
  scope_added: { symbol: "+", tone: "addition" },
  scope_removed: { symbol: "−", tone: "removal" },
}
const visualTypes: Record<string, string> = {
  "company-added": "company_added", "company-removed": "company_removed",
  "registration-cancelled": "registration_status_changed", "registration-paused": "registration_status_changed",
  "registration-restored": "registration_status_changed", "registration-status": "registration_status_changed",
  "profile-changed": "company_field_changed", "scope-added": "scope_added", "scope-removed": "scope_removed",
}

// Decorative: every use is paired with the existing event-type text.
export function EventMark({ type }: { type: string }) {
  const mark = marks[visualTypes[type] ?? type] ?? { symbol: "≋", tone: "mixed" }
  return <span className={`event-mark event-mark--${mark.tone}`} aria-hidden="true">{mark.symbol}</span>
}
