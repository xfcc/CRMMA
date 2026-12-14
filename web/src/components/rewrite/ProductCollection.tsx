import { browseApi } from "@/browse-data"
import { useBrowseContext, useScopedLink } from "@/lib/use-scoped-link"
import { Link } from "react-router-dom"
import { categoryPath, type Language } from "@shared/contracts/domain"
import { useData } from "@/lib/use-data"
import { productCodeLabel } from "@shared/presentation/product-classification"
import { ProductName } from "./ProductName"
import { EmptyState, ErrorState, LoadingState } from "./States"

export function ProductCollection({ registerType, hs, ciq, language }: { registerType: string; hs?: string; ciq?: string; language: Language }) {
  const context = useBrowseContext(), link = useScopedLink(), country = context.get("country")?.toUpperCase() || undefined
  const state = useData(() => browseApi.categoryProducts(registerType, { hs, ciq, country }), [registerType, hs, ciq, country])
  if (state.loading) return <LoadingState language={language} />
  if (state.error) return <ErrorState language={language} retry={state.retry} />
  if (!state.data?.length) return <EmptyState language={language} />
  return <div className="ui-product-collection grid gap-3">{state.data.map(item => <article key={item.category_key} className="ui-product-card border bg-card p-4">
    <ProductName source={item.name} language={language} />
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <Link className="font-mono text-primary underline underline-offset-4" to={link(categoryPath("ciq", registerType, item.code))}>{productCodeLabel(item.code)}</Link>
      <span className="text-muted-foreground">{item.is_current ? (language === "zh" ? `${item.company_count.toLocaleString()} 家企业 · ${item.country_count.toLocaleString()} 个国家/地区` : `${item.company_count.toLocaleString()} companies · ${item.country_count.toLocaleString()} countries/regions`) : (language === "zh" ? "历史产品" : "Historical product")}</span>
    </div>
  </article>)}</div>
}
