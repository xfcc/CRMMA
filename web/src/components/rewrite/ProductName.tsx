import { productName } from "@shared/presentation/product-classification"
import type { Language } from "@shared/contracts/domain"

export function ProductName({ source, language }: { source: string; language: Language }) {
  if (!source) return <span>{language === "zh" ? "名称待核对" : "Name pending review"}</span>
  const display = productName(source, language)
  return <div className="ui-product-name max-w-2xl"><p className="leading-6">{display}</p>{display !== source && <details className="mt-1 text-xs text-muted-foreground"><summary className="w-fit cursor-pointer">{language === "zh" ? "原始名称" : "Source name"}</summary><p className="mt-2 whitespace-normal leading-6">{source}</p></details>}</div>
}
