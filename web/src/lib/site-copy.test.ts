import { describe, expect, it } from "vitest"
import { copy, formatEventCount, formatRecentChanges } from "./site-copy"

describe("five-week event metric copy", () => {
  it("uses the same window in Chinese and English", () => {
    expect(copy.zh.recentChanges).toBe("近 5 周变动")
    expect(copy.en.recentChanges).toBe("Changes in last 5 weeks")
    expect(formatRecentChanges(12, "zh")).toBe("近5周 12 个事件")
    expect(formatRecentChanges(12, "en")).toBe("12 events in the last 5 weeks")
  })

  it("describes zero as no recorded events, not proof of no changes in missing weeks", () => {
    expect(formatRecentChanges(0, "zh")).toBe("近5周无事件记录")
    expect(formatRecentChanges(0, "en")).toBe("No events in the last 5 weeks")
  })

  it("keeps list rows concise when the column header already describes the window", () => {
    expect(formatEventCount(6, "zh")).toBe("6 个事件")
    expect(formatEventCount(0, "zh")).toBe("无事件")
    expect(formatEventCount(6, "en")).toBe("6 events")
    expect(formatEventCount(0, "en")).toBe("No events")
  })
})
