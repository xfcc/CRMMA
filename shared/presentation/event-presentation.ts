import type { MarketEvent, ProfileChange } from "../contracts/data"
import { eventTypeLabel, type Language } from "../contracts/domain"

export type EventVisualType = "company-added" | "company-removed" | "registration-cancelled" | "registration-paused" | "registration-restored" | "registration-status" | "scope-added" | "scope-removed" | "profile-changed" | "mixed"

export type EventPresentation = {
  visualType: EventVisualType
  label: string
  lead: string
  summary: string
  compactSummary: string
}

export function describeEvent(event: MarketEvent, language: Language): EventPresentation {
  const statuses = event.profile_changes.filter((change) => change.field === "statusName")
  const status = statuses.length === 1 ? statuses[0] : undefined
  const counts = changeCounts(event)
  const visualType = eventVisualType(event, status?.newValue)
  const label = eventLabel(event, language, status?.newValue)
  const lead = eventLead(event, language, status, statuses.length)
  const parts = summaryParts(counts, language)
  const consequenceParts = summaryParts({
    ...counts,
    statusChanges: 0,
  }, language)
  const hasSemanticAnchor = event.event_types.some((type) => ["company_added", "company_removed", "registration_status_changed"].includes(type))
  const compactSummary = hasSemanticAnchor && consequenceParts.length
    ? [lead, ...consequenceParts].join(" · ")
    : parts.join(" · ") || lead

  return {
    visualType,
    label,
    lead,
    compactSummary,
    summary: parts.length
      ? (language === "zh" ? `本次事件包含${parts.join("、")}。` : `This event includes ${parts.join(", ")}.`)
      : (language === "zh" ? "本次事件未包含可展开的字段或产品范围明细。" : "No field or product-scope details are available for this event."),
  }
}

function eventVisualType(event: MarketEvent, newStatus: string | null | undefined): EventVisualType {
  if (event.event_types.includes("company_added")) return "company-added"
  if (event.event_types.includes("company_removed")) return "company-removed"
  if (event.event_types.includes("registration_status_changed")) {
    const kind = statusKind(newStatus)
    if (kind === "cancelled") return "registration-cancelled"
    if (kind === "paused") return "registration-paused"
    if (kind === "active") return "registration-restored"
    return "registration-status"
  }
  if (event.event_types.includes("scope_added") && event.event_types.includes("scope_removed")) return "mixed"
  if (changeDimensionCount(event) > 1) return "mixed"
  if (event.event_types.includes("scope_added")) return "scope-added"
  if (event.event_types.includes("scope_removed")) return "scope-removed"
  if (hasProfileChange(event) || event.event_types.includes("scope_name_changed")) return "profile-changed"
  return "mixed"
}

function eventLabel(event: MarketEvent, language: Language, newStatus: string | null | undefined) {
  if (event.event_types.includes("company_added")) return eventTypeLabel("company_added", language)
  if (event.event_types.includes("company_removed")) return eventTypeLabel("company_removed", language)
  if (event.event_types.includes("registration_status_changed")) {
    const kind = statusKind(newStatus)
    if (kind === "cancelled") return language === "zh" ? "注册注销" : "Registration cancelled"
    if (kind === "paused") return language === "zh" ? "暂停进口" : "Imports suspended"
    if (kind === "active") return language === "zh" ? "恢复有效" : "Registration restored"
    return eventTypeLabel("registration_status_changed", language)
  }

  const hasProfile = hasProfileChange(event)
  const hasAdded = event.event_types.includes("scope_added")
  const hasRemoved = event.event_types.includes("scope_removed")
  if (hasProfile && hasAdded && hasRemoved) return language === "zh" ? "注册信息 + 产品范围调整" : "Registration + product scope updates"
  if (hasProfile && hasAdded) return language === "zh" ? "注册信息 + 产品范围拓展" : "Registration + product scopes added"
  if (hasProfile && hasRemoved) return language === "zh" ? "注册信息 + 产品范围收窄" : "Registration + product scopes removed"
  if (hasAdded && hasRemoved) return language === "zh" ? "产品范围调整" : "Product scopes updated"
  if (hasAdded) return eventTypeLabel("scope_added", language)
  if (hasRemoved) return eventTypeLabel("scope_removed", language)
  if (hasProfile) return eventTypeLabel("company_field_changed", language)
  return eventTypeLabel(event.event_types[0], language)
}

function eventLead(event: MarketEvent, language: Language, status: ProfileChange | undefined, statusCount: number) {
  if (event.event_types.includes("company_added")) return language === "zh" ? "本周被海关名录收录" : "was added to the registry this week"
  if (event.event_types.includes("company_removed")) return language === "zh" ? "本周从海关名录中移除" : "was removed from the registry this week"
  if (status) return language === "zh"
    ? `${status.applicationNo ? `申请 ${status.applicationNo} 的` : ""}注册状态由“${status.oldValue || "—"}”变为“${status.newValue || "—"}”`
    : `${status.applicationNo ? `application ${status.applicationNo} ` : ""}registration status changed from “${status.oldValue || "—"}” to “${status.newValue || "—"}”`
  if (statusCount > 1) return language === "zh" ? "本周有多份注册申请的状态变更" : "had status changes across multiple applications"
  const hasProfile = hasProfileChange(event)
  const hasScope = event.event_types.includes("scope_added") || event.event_types.includes("scope_removed")
  if (hasProfile && hasScope) return language === "zh" ? "本周注册信息和产品范围同时更新" : "had registration and product-scope updates this week"
  if (hasScope) return language === "zh" ? "本周产品范围有更新" : "had product-scope updates this week"
  if (event.event_types.includes("scope_name_changed")) return language === "zh" ? "本周产品源名称有更新" : "had product source name updates this week"
  return language === "zh" ? "本周注册记录有更新" : "had a registration update this week"
}

function hasProfileChange(event: MarketEvent) {
  return event.event_types.includes("company_field_changed") || event.event_types.includes("registration_field_changed")
}

function changeDimensionCount(event: MarketEvent) {
  return [
    event.event_types.includes("company_added") || event.event_types.includes("company_removed"),
    event.event_types.includes("registration_status_changed"),
    hasProfileChange(event) || event.event_types.includes("registration_added") || event.event_types.includes("registration_removed"),
    event.event_types.includes("scope_name_changed"),
    event.event_types.includes("scope_added") || event.event_types.includes("scope_removed"),
  ].filter(Boolean).length
}

function changeCounts(event: MarketEvent) {
  const statusChanges = event.profile_changes.filter((change) => change.field === "statusName").length
  const nameChanges = event.profile_changes.filter(change => change.changeType === "scope_name_changed").length
  const applicationsAdded = event.profile_changes.filter(change => change.changeType === "registration_added").length
  const applicationsRemoved = event.profile_changes.filter(change => change.changeType === "registration_removed").length
  return {
    statusChanges,
    nameChanges, applicationsAdded, applicationsRemoved,
    profileChanges: event.profile_changes.length - statusChanges - nameChanges - applicationsAdded - applicationsRemoved,
    scopesAdded: event.scopes_added.length,
    scopesRemoved: event.scopes_removed.length,
  }
}

function summaryParts(counts: ReturnType<typeof changeCounts>, language: Language) {
  return language === "zh"
    ? [
      counts.statusChanges ? `${counts.statusChanges} 项企业状态变更` : "",
      counts.profileChanges ? `${counts.profileChanges} 项注册信息变更` : "",
      counts.applicationsAdded ? `${counts.applicationsAdded} 项申请新增` : "",
      counts.applicationsRemoved ? `${counts.applicationsRemoved} 项申请移除` : "",
      counts.nameChanges ? `${counts.nameChanges} 项产品源名称变更` : "",
      counts.scopesAdded ? `${counts.scopesAdded} 项产品范围拓展` : "",
      counts.scopesRemoved ? `${counts.scopesRemoved} 项产品范围收窄` : "",
    ].filter(Boolean)
    : [
      counts.statusChanges ? `${counts.statusChanges} registration status ${plural(counts.statusChanges, "change", "changes")}` : "",
      counts.profileChanges ? `${counts.profileChanges} registration detail ${plural(counts.profileChanges, "change", "changes")}` : "",
      counts.applicationsAdded ? `${counts.applicationsAdded} ${plural(counts.applicationsAdded, "application", "applications")} added` : "",
      counts.applicationsRemoved ? `${counts.applicationsRemoved} ${plural(counts.applicationsRemoved, "application", "applications")} removed` : "",
      counts.nameChanges ? `${counts.nameChanges} product source name ${plural(counts.nameChanges, "change", "changes")}` : "",
      counts.scopesAdded ? `${counts.scopesAdded} product ${plural(counts.scopesAdded, "scope", "scopes")} added` : "",
      counts.scopesRemoved ? `${counts.scopesRemoved} product ${plural(counts.scopesRemoved, "scope", "scopes")} removed` : "",
    ].filter(Boolean)
}

function statusKind(value: string | null | undefined) {
  const normalized = value?.trim().toLowerCase() ?? ""
  if (normalized.includes("注销") || normalized.includes("cancel")) return "cancelled"
  if (normalized.includes("暂停") || normalized.includes("suspend")) return "paused"
  if (normalized === "有效" || normalized === "active" || normalized === "valid") return "active"
  return "other"
}

function plural(value: number, singular: string, pluralValue: string) {
  return value === 1 ? singular : pluralValue
}
