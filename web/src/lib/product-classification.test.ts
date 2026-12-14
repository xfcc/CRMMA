import { describe, expect, it } from "vitest"
import { categoryEvent, productCode, productCodeLabel, productName } from "@shared/presentation/product-classification"
import { categoryPath } from "@shared/contracts/domain"
import type { MarketEvent } from "@shared/contracts/data"

describe("complete product identity", () => {
  it("does not combine equal suffixes under different HS codes", () => {
    expect(productCode("0206100000", "102")).not.toBe(productCode("0202300090", "102"))
    expect(categoryPath("ciq", "0101", "102", "0202300090")).toBe("/categories/ciq/0101/0202300090102")
    expect(productCodeLabel("0202300090102")).toBe("HS 0202300090 · CIQ 102")
    expect(() => productCode("0202", "102")).toThrow()
  })
  it("preserves age, species and anatomical qualifiers when separating languages", () => {
    expect(productName("其他冻藏的去骨牛肉(30月龄以下)Other frozen boneless beef (less than 30 months of age)", "zh")).toBe("其他冻藏的去骨牛肉(30月龄以下)")
    expect(productName("其他冻藏的带骨牛肉(不含脊柱和头骨）Other frozen meat (without spine and skull)", "en")).toBe("Other frozen meat (without spine and skull)")
    expect(productName("鲜或冷藏的去骨濒危野牛肉Fresh or chilled boneless meat of endangered wild bovine animals", "zh")).toContain("濒危野牛")
    expect(productName("纯中文（完整条件）", "en")).toBe("纯中文（完整条件）")
  })
  it("shows only matching product changes without mutating the company-week event", () => {
    const first = { hsCode: "0202300090", ciqCode: "102", hsCodeName: "beef", ciqCodeName: "beef" }
    const other = { ...first, hsCode: "0206100000", ciqCodeName: "heart" }
    const event = { event_types: ["scope_added", "company_field_changed"], profile_changes: [{ field: "name" }], scopes_added: [first, other], scopes_removed: [] } as unknown as MarketEvent
    const filtered = categoryEvent(event, "ciq", "0202300090102")
    expect(filtered.scopes_added).toEqual([first])
    expect(filtered.event_types).toEqual(["scope_added"])
    expect(filtered.profile_changes).toEqual([])
    expect(event.scopes_added).toHaveLength(2)
    expect(categoryEvent(event, "hs", "0206100000").scopes_added).toEqual([other])
  })
})
