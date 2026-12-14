import type { Language } from "@shared/contracts/domain"
import { FilterField } from "./PageParts"

const labels: Record<string, string> = { 有效: "Valid", 暂停进口: "Imports suspended", 注销: "Cancelled" }

type StatusProps = { language: Language; counts?: Record<string, number> }

export function CompanyStatusFilter({ language, counts, value, onChange }: StatusProps & {
  value: string
  onChange: (value: string) => void
}) {
  const zh = language === "zh"
  const statuses = new Set(["有效", ...Object.keys(counts ?? {}).map(name => name || "unknown")])
  if (value) statuses.add(value)
  return <FilterField label={zh ? "注册状态" : "Registration status"} value={value} onChange={onChange}>
    <option value="">{zh ? "全部状态" : "All statuses"}</option>
    {[...statuses].map(name => <option key={name} value={name}>
      {name === "有效" ? (zh ? "仅看有效" : "Valid only") :
        name === "unknown" ? (zh ? "未标明" : "Unspecified") : zh ? name : labels[name] ?? name}
    </option>)}
  </FilterField>
}

export function CompanyCounts({ language, counts }: StatusProps) {
  if (!counts) return null
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0).toLocaleString()
  const valid = (counts["有效"] ?? 0).toLocaleString()
  return <p className="ui-result-note">{language === "zh"
    ? `本范围名录共 ${total} 条，其中注册状态有效 ${valid} 条。按企业代表申请统计，具体产品请核对各项申请。`
    : `This scope has ${total} registry records, including ${valid} marked valid. Status follows the representative application. Check individual applications for product coverage.`}</p>
}
