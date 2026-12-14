import type { CategoryProfile,CategoryName,CountryOverview,MarketEvent,MarketCompany,MarketCategory,CategoryCompany,Page } from "@shared/contracts/data"
export type Scope = {meat?:string;country?:string}
export type BrowseOptions=Scope & {page?:number;pageSize?:number;search?:string;sort?:string;status?:string;dimension?:string;eventType?:string}
export type CompanyPage<T> = Page<T> & {statusCounts:Record<string,number>}
export type BrowseCategory=Omit<MarketCategory,'country_code'> & {country_count:number}
export type BrowseCountry={country_code:string;country_name:string;meats:string[];history_meats:string[];company_count:number;recent_event_count:number;is_current:boolean;breakdown:CountryOverview[]}
import { readApplication } from "./lib/application-read"
function query<T>(request:object): Promise<T> {
 return readApplication<T>("browse", {request: JSON.stringify(request)})
}
type CountryOption = Pick<BrowseCountry, "country_code" | "country_name" | "is_current" | "meats" | "history_meats">
export const browseApi={
 countryOptions:()=>query<Page<CountryOption>>({kind:"countries",history:true,pageSize:500,optionsOnly:true}),
 summary:(scope:Scope)=>query<{company_count:number;ciq_category_count:number;hs_category_count:number;recent_event_count:number}>({kind:"scopeSummary",...scope}),
 countries:(options:{search?:string;sort?:string;status?:string;history?:boolean;page?:number;pageSize?:number}={})=>query<Page<BrowseCountry>>({kind:'countries',...options}),
 events:(options:BrowseOptions)=>query<Page<MarketEvent>>({kind:'events',...options}),
 companies:(options:BrowseOptions)=>query<CompanyPage<MarketCompany>>({kind:'companies',...options}),
 categories:(options:BrowseOptions)=>query<Page<BrowseCategory>>({kind:'categories',...options}),
 categorySummary:(key:string,country?:string)=>query<CategoryProfile|null>({kind:'categorySummary',key,country}),
 categoryCompanies:(key:string,options:BrowseOptions)=>query<CompanyPage<CategoryCompany & {status_name:string}>>({kind:'categoryCompanies',key,...options}),
 categoryEvents:(key:string,options:BrowseOptions)=>query<Page<MarketEvent>>({kind:'categoryEvents',key,...options}),
 categoryNames:(key:string,country?:string)=>query<CategoryName[]>({kind:'categoryNames',key,country}),
 categoryProducts:(meat:string,filter:{hs?:string;ciq?:string;country?:string})=>query<CategoryProfile[]>({kind:'categoryProducts',meat,...filter}),
}
