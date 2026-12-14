import type { Language } from "@shared/contracts/domain"

export const copy = {
  zh: {
    siteName: "中国红肉市场准入观察",
    shortName: "CRMMA",
    navHome: "市场",
    methodology: "数据说明",
    source: "数据来源：中华人民共和国海关总署进口食品境外生产企业注册信息",
    boundary: "本站整理公开注册信息，不替代官方查询或合规判断。",
    updated: "数据更新",
    countries: "国家/地区",
    companies: "企业",
    ciq: "注册产品种类",
    hs: "商品类别数",
    events: "事件",
    search: "搜索",
    noResults: "没有符合条件的记录",
    loading: "正在读取数据…",
    retry: "重新加载",
    viewMarket: "进入市场",
    currentSnapshot: "当前快照",
    recentChanges: "近 5 周变动",
  },
  en: {
    siteName: "China Red Meat Market Access Monitor",
    shortName: "CRMMA",
    navHome: "Markets",
    methodology: "Methodology",
    source: "Source: GACC overseas food manufacturer registration information",
    boundary: "This site organizes public registration data and does not replace official records or compliance advice.",
    updated: "Updated",
    countries: "Countries/regions",
    companies: "Companies",
    ciq: "Registered products",
    hs: "HS categories",
    events: "Events",
    search: "Search",
    noResults: "No matching records",
    loading: "Loading data…",
    retry: "Reload",
    viewMarket: "Open market",
    currentSnapshot: "Current snapshot",
    recentChanges: "Changes in last 5 weeks",
  },
} satisfies Record<Language, Record<string, string>>

export function formatRecentChanges(count: number, language: Language) {
  if (count === 0) return language === "zh" ? "近5周无事件记录" : "No events in the last 5 weeks"
  return language === "zh" ? `近5周 ${count.toLocaleString()} 个事件` : `${count.toLocaleString()} events in the last 5 weeks`
}

export function formatEventCount(count: number, language: Language) {
  if (count === 0) return language === "zh" ? "无事件" : "No events"
  return language === "zh" ? `${count.toLocaleString()} 个事件` : `${count.toLocaleString()} events`
}
