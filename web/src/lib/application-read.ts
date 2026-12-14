import {query} from '../../../demo/query'
import type { CompanyProfile, CompanyRegistration, CompanyScope, MarketEvent } from "@shared/contracts/data"

export type CompanyDetail = {
  representative: string | null
  profile: CompanyProfile
  registrations: CompanyRegistration[]
  scopes: CompanyScope[]
  events: MarketEvent[]
}

export async function readApplication<T>(view: string, params: Record<string,string> = {}): Promise<T> {
  switch (view) {
    case 'browse': return query(JSON.parse(params.request))
    case 'company-detail': return query({kind:view,key:params.company_key})
    case 'latest-week': return query({kind:view})
    case 'published_meat_overview': return query({kind:'overview'})
    case 'weekly-reports': return query({...params,kind:'weeklyReports'})
    case 'weekly-events': return query({kind:'events',week:params.week,pageSize:1000}).rows
    default: throw Error('Unknown demo view')
  }
}
