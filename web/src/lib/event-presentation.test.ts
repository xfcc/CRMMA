import { describe, expect, it } from "vitest"
import type { MarketEvent, ProfileChange, ScopeChange } from "@shared/contracts/data"
import { describeEvent } from "@shared/presentation/event-presentation"

const scope: ScopeChange = { hsCode: "1601002090", hsCodeName: "", ciqCode: "103", ciqCodeName: "" }

function marketEvent(overrides: Partial<MarketEvent>): MarketEvent {
  return {
    event_id: "event-1",
    week_id: "2026-W27",
    previous_week_id: "2026-W26",
    captured_at: "2026-07-05T00:00:00Z",
    register_type: "0102",
    country_code: "USA",
    country_name: "美国",
    company_key: "USA|0102|CUSA01",
    reg_co: "CUSA01",
    enterprise_name: "Example Foods",
    event_types: [],
    profile_changes: [],
    scopes_added: [],
    scopes_removed: [],
    atomic_change_count: 0,
    ...overrides,
  }
}

function profile(field = "enterpriseAddress"): ProfileChange {
  return { field, oldValue: "Before", newValue: "After" }
}

describe("event presentation", () => {
  it("presents registration and scope changes as one compound event", () => {
    const event = marketEvent({
      event_types: ["company_field_changed", "scope_removed"],
      profile_changes: [profile()],
      scopes_removed: [scope],
    })

    expect(describeEvent(event, "zh")).toMatchObject({
      visualType: "mixed",
      label: "注册信息 + 产品范围收窄",
      lead: "本周注册信息和产品范围同时更新",
      compactSummary: "1 项注册信息变更 · 1 项产品范围收窄",
    })
  })

  it("keeps company addition as the semantic anchor", () => {
    const event = marketEvent({
      event_types: ["company_added", "scope_added"],
      scopes_added: [scope, scope],
    })

    expect(describeEvent(event, "zh")).toMatchObject({
      visualType: "company-added",
      label: "企业收录",
      compactSummary: "本周被海关名录收录 · 2 项产品范围拓展",
    })
  })

  it("keeps a status transition as the semantic anchor", () => {
    const event = marketEvent({
      event_types: ["company_field_changed", "registration_status_changed", "scope_removed"],
      profile_changes: [{ field: "statusName", oldValue: "有效", newValue: "注销" }, profile()],
      scopes_removed: [scope],
    })

    expect(describeEvent(event, "zh")).toMatchObject({
      visualType: "registration-cancelled",
      label: "注册注销",
      compactSummary: "注册状态由“有效”变为“注销” · 1 项注册信息变更 · 1 项产品范围收窄",
    })
  })

  it("labels scope additions and removals as a scope adjustment", () => {
    const event = marketEvent({
      event_types: ["scope_added", "scope_removed"],
      scopes_added: [scope],
      scopes_removed: [scope],
    })

    expect(describeEvent(event, "zh")).toMatchObject({
      visualType: "mixed",
      label: "产品范围调整",
      lead: "本周产品范围有更新",
    })
  })

  it("keeps English compound labels and summaries available", () => {
    const event = marketEvent({
      event_types: ["company_field_changed", "scope_added"],
      profile_changes: [profile()],
      scopes_added: [scope],
    })

    expect(describeEvent(event, "en")).toMatchObject({
      label: "Registration + product scopes added",
      compactSummary: "1 registration detail change · 1 product scope added",
    })
  })
})

it("uses an application-level headline for conflicting registration changes", () => {
  const event = marketEvent({
    event_types: ["registration_status_changed"],
    profile_changes: [
      { field: "statusName", applicationNo: "01", oldValue: "暂停进口", newValue: "有效" },
      { field: "statusName", applicationNo: "02", oldValue: "有效", newValue: "暂停进口" },
    ],
  })
  expect(describeEvent(event, "zh")).toMatchObject({
    visualType: "registration-status",
    label: "企业状态变更",
    lead: "本周有多份注册申请的状态变更",
  })
})
