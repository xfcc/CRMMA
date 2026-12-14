import { describe, expect, it } from "vitest"
import { legacyDestination, marketPath } from "./routes"

describe("canonical market paths", () => {
  it("builds directory and country section links", () => {
    expect(marketPath("BEEF")).toBe("/markets/beef")
    expect(marketPath("pork", "USA")).toBe("/markets/pork/usa/events")
    expect(marketPath("lamb", "NZL", "companies")).toBe("/markets/lamb/nzl/companies")
  })
})

describe("legacy links", () => {
  it.each(["beef", "pork", "lamb"])("preserves %s directory and deep links", meat => {
    expect(legacyDestination(`/${meat}`)).toBe(`/markets/${meat}`)
    expect(legacyDestination(`/${meat}/usa/`)).toBe(`/markets/${meat}/usa/events`)
    expect(legacyDestination(`/${meat}/usa/categories`, "?q=beef%20cuts", "#scope")).toBe(`/markets/${meat}/usa/categories?q=beef%20cuts#scope`)
  })
  it("does not decode or re-encode identifiers", () => {
    expect(legacyDestination("/company/USA%7C0101%7CA%252F1", "?from=feed", "#record")).toBe("/companies/USA%7C0101%7CA%252F1?from=feed#record")
    expect(legacyDestination("/category/ciq/0101/0201%2F10")).toBe("/categories/ciq/0101/0201%2F10")
  })
  it.each(["/", "/methodology", "/markets/beef", "/companies/key", "/categories/hs/0101/02", "/unknown"])("does not redirect %s", path => {
    expect(legacyDestination(path)).toBeNull()
  })
})
