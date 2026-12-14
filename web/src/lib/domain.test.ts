import { describe, expect, it } from "vitest"
import { categoryPath, companyPath, eventTypeLabel, formatDate, formatWeek, formatWeekWithRange, meatBySlug } from "@shared/contracts/domain"

describe("rewrite domain routes", () => {
  it("displays calendar dates unchanged in time zones west of UTC", () => {
    const previous = process.env.TZ
    process.env.TZ = "America/Los_Angeles"
    try {
      expect(formatDate("2026-11-18", "en")).toBe("18 Nov 2026")
    } finally {
      if (previous === undefined) delete process.env.TZ
      else process.env.TZ = previous
    }
  })
  it("keeps meat before country in the market hierarchy", () => {
    expect(meatBySlug("pork")?.registerType).toBe("0102")
    expect(meatBySlug("lamb")?.registerType).toBe("0103")
  })

  it("encodes stable company and category identities in detail routes", () => {
    expect(companyPath("USA|0101|CUSA01")).toBe("/companies/USA%7C0101%7CCUSA01")
    expect(categoryPath("ciq", "0101", "102/1")).toBe("/categories/ciq/0101/102%2F1")
  })

  it("formats independent weekly periods without inventing calendar months", () => {
    expect(formatWeek("2026-W32", "zh")).toBe("2026 年第 32 周")
    expect(formatWeek("2026-W32", "en")).toBe("Week 32, 2026")
  })

  it("adds the correct ISO Monday-to-Sunday date range", () => {
    expect(formatWeekWithRange("2026-W33", "zh")).toBe("2026 年第 33 周（8月10日至8月16日）")
    expect(formatWeekWithRange("2026-W34", "zh")).toBe("2026 年第 34 周（8月17日至8月23日）")
    expect(formatWeekWithRange("2026-W33", "en")).toBe("Week 33, 2026 (10 Aug–16 Aug)")
  })

  it("keeps cross-year ISO week ranges unambiguous", () => {
    expect(formatWeekWithRange("2026-W01", "zh")).toBe("2026 年第 1 周（2025年12月29日至2026年1月4日）")
    expect(formatWeekWithRange("2025-W53", "zh")).toBe("2025 年第 53 周")
  })

  it("uses the six agreed Chinese event type names", () => {
    expect([
      "company_added",
      "company_removed",
      "registration_status_changed",
      "company_field_changed",
      "scope_added",
      "scope_removed",
    ].map((type) => eventTypeLabel(type, "zh"))).toEqual([
      "企业收录",
      "企业移除",
      "企业状态变更",
      "注册信息变更",
      "产品范围拓展",
      "产品范围收窄",
    ])
  })
})
