import type { MeatOverview } from "@shared/contracts/data"

type Filters = Record<string, string>
import { readApplication, type CompanyDetail } from "./lib/application-read"

export const dataApi = {
  meatOverview: () => readApplication<MeatOverview[]>("published_meat_overview"),
  companyDetail: (companyKey: string) => {
    const params: Filters = { company_key: companyKey }
    return readApplication<CompanyDetail | null>("company-detail", params)
  },
}
