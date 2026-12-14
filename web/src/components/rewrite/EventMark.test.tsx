import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { EventMark, eventTypes } from "./EventMark"

describe("shared event marks", () => {
  it.each([
    ["company_added", "+", "addition"], ["company_removed", "−", "removal"],
    ["registration_status_changed", "↔", "change"], ["company_field_changed", "↗", "change"],
    ["scope_added", "+", "addition"], ["scope_removed", "−", "removal"],
  ])("renders %s with the homepage symbol and tone", (type, symbol, tone) => {
    const html = renderToStaticMarkup(<EventMark type={type} />)
    expect(html).toContain(`event-mark--${tone}`)
    expect(html).toContain(`>${symbol}</span>`)
    expect(html).toContain('aria-hidden="true"')
  })
  it.each(["registration-cancelled", "registration-paused", "registration-restored"])("keeps %s a status change, not a removal", type => {
    expect(renderToStaticMarkup(<EventMark type={type} />)).toBe(renderToStaticMarkup(<EventMark type="registration_status_changed" />))
  })
  it("keeps six filter categories and a neutral compound fallback", () => {
    expect(eventTypes).toHaveLength(6)
    expect(renderToStaticMarkup(<EventMark type="mixed" />)).toContain("event-mark--mixed")
  })
})
