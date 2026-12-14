export const meats = [
  { slug: "beef", registerType: "0101", zh: "牛肉", en: "Beef" },
  { slug: "pork", registerType: "0102", zh: "猪肉", en: "Pork" },
  { slug: "lamb", registerType: "0103", zh: "羊肉", en: "Lamb" },
] as const

export type Language = "zh" | "en"
export type Dimension = "ciq" | "hs"

export function meatBySlug(slug?: string) {
  return meats.find((item) => item.slug === slug)
}

export function meatByType(registerType?: string) {
  return meats.find((item) => item.registerType === registerType)
}

export function meatLabel(registerType: string, language: Language) {
  const meat = meatByType(registerType)
  return meat ? meat[language] : registerType
}

export function companyPath(companyKey: string) {
  return `/companies/${encodeURIComponent(companyKey)}`
}

export function categoryPath(dimension: Dimension, registerType: string, code: string, hsCode?: string) {
  const identity = dimension === "ciq" && hsCode ? hsCode + code : code
  return `/categories/${dimension}/${registerType}/${encodeURIComponent(identity)}`
}

export function formatWeek(weekId: string | null | undefined, language: Language) {
  if (!weekId) return "—"
  const match = /^(\d{4})-W(\d{2})$/.exec(weekId)
  if (!match) return weekId
  return language === "zh" ? `${match[1]} 年第 ${Number(match[2])} 周` : `Week ${Number(match[2])}, ${match[1]}`
}

export function formatWeekWithRange(weekId: string | null | undefined, language: Language) {
  const week = formatWeek(weekId, language)
  const dateRange = formatWeekDateRange(weekId, language)
  if (!dateRange) return week
  return language === "zh" ? `${week}（${dateRange}）` : `${week} (${dateRange})`
}

export function formatWeekDateRange(weekId: string | null | undefined, language: Language) {
  const range = isoWeekRange(weekId)
  if (!range) return null

  if (language === "zh") {
    const sameYear = range.start.getUTCFullYear() === range.end.getUTCFullYear()
    return `${formatChineseDate(range.start, !sameYear)}至${formatChineseDate(range.end, !sameYear)}`
  }

  const sameYear = range.start.getUTCFullYear() === range.end.getUTCFullYear()
  const date = new Intl.DateTimeFormat("en-GB", {
    ...(sameYear ? {} : { year: "numeric" }),
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
  return `${date.format(range.start)}–${date.format(range.end)}`
}

function formatChineseDate(date: Date, includeYear: boolean) {
  const year = includeYear ? `${date.getUTCFullYear()}年` : ""
  return `${year}${date.getUTCMonth() + 1}月${date.getUTCDate()}日`
}

function isoWeekRange(weekId: string | null | undefined) {
  if (!weekId) return null
  const match = /^(\d{4})-W(\d{2})$/.exec(weekId)
  if (!match) return null
  const year = Number(match[1])
  const week = Number(match[2])
  if (week < 1 || week > 53) return null

  const januaryFourth = new Date(Date.UTC(year, 0, 4))
  const januaryFourthDay = januaryFourth.getUTCDay() || 7
  const start = new Date(januaryFourth)
  start.setUTCDate(januaryFourth.getUTCDate() - januaryFourthDay + 1 + (week - 1) * 7)
  if (isoWeekId(start) !== weekId) return null

  const end = new Date(start)
  end.setUTCDate(start.getUTCDate() + 6)
  return { start, end }
}

function isoWeekId(date: Date) {
  const thursday = new Date(date)
  const day = thursday.getUTCDay() || 7
  thursday.setUTCDate(thursday.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1))
  const week = Math.ceil((((thursday.valueOf() - yearStart.valueOf()) / 86400000) + 1) / 7)
  return `${thursday.getUTCFullYear()}-W${String(week).padStart(2, "0")}`
}

export function formatDate(value: string | null | undefined, language: Language) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return value
  return new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-GB", {
    ...(/^\d{4}-\d{2}-\d{2}$/.test(value) ? { timeZone: "UTC" } : {}),
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date)
}

export function eventTypeLabel(type: string, language: Language) {
  const labels: Record<string, [string, string]> = {
    company_added: ["企业收录", "Company added"],
    company_removed: ["企业移除", "Removed from registry"],
    registration_status_changed: ["企业状态变更", "Registration status changed"],
    company_field_changed: ["注册信息变更", "Registration changed"],
    registration_field_changed: ["注册信息变更", "Registration changed"],
    registration_added: ["申请新增", "Application added"],
    registration_removed: ["申请移除", "Application removed"],
    scope_name_changed: ["产品源名称变更", "Product source name changed"],
    scope_added: ["产品范围拓展", "Scope added"],
    scope_removed: ["产品范围收窄", "Scope removed"],
  }
  return labels[type]?.[language === "zh" ? 0 : 1] ?? type
}

export function fieldLabel(field: string, language: Language) {
  const labels: Record<string, [string, string]> = {
    countryName: ["国家/地区", "Country/region"],
    registerTypeName: ["肉类", "Meat"],
    appSeqNo: ["申请编号", "Application no."],
    orgNo: ["海外编号", "Overseas no."],
    enterpriseName: ["企业名称", "Company name"],
    enterpriseAddress: ["企业地址", "Address"],
    startDate: ["注册开始日期", "Registration start"],
    endDate: ["注册结束日期", "Registration end"],
    statusName: ["注册状态", "Registration status"],
    sourceHsName: ["HS 源名称", "HS source name"],
    sourceCiqName: ["CIQ 源名称", "CIQ source name"],
  }
  return labels[field]?.[language === "zh" ? 0 : 1] ?? field
}
