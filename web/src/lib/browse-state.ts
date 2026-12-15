import { meatBySlug } from "@shared/contracts/domain"
export const sections = ['events','companies','categories'] as const
export type Section = typeof sections[number]
export const browsePageSize = 30
export function browsePageNumber(value: string | null) {
 const number=Number(value)
 // published_browse stores the row offset in a PostgreSQL integer.
 const lastPage=Math.floor(2_147_483_647/browsePageSize)+1
 return Number.isSafeInteger(number)&&number>0&&number<=lastPage?number:1
}
export function browseState(params: URLSearchParams, section: string) {
 return {country:params.get('country')?.toUpperCase() || undefined,meat:meatBySlug(params.get('meat') ?? '')?.registerType,
  page:browsePageNumber(params.get('page')),pageSize:browsePageSize,search:params.get('q')||undefined,
  dimension:params.get('dimension')==='hs'?'hs' as const:'ciq' as const,eventType:params.get('type')||undefined,
  status:section==="companies" ? params.get("status")||undefined : undefined,
  sort:params.get('sort')||undefined,section}
}
export function browseContext(pathname: string, search: string, weeklyEnabled = false) {
 const params=new URLSearchParams(search),path=pathname.replace(/\/+$/,'')
 if(weeklyEnabled && path==='/weekly') {
  params.set('origin','weekly')
  return params
 }
 if(!weeklyEnabled && params.get('origin')==='weekly')params.delete('origin')
 const match=path.match(/^\/(meats|countries)\/([^/]+)\/(events|companies|categories)$/)
 if(match) {
  params.set('origin',match[1]==='meats'?'meat':'country')
  params.set('scope',match[1]==='countries'?match[2].toUpperCase():match[2])
  params.set('section',match[3])
  const country=(match[1]==='countries'?match[2]:params.get('country'))?.toUpperCase()
  if(country) {
   params.set('country',country)
   params.set('returnCountry',country)
  }
 }
 return params
}
// Only recognized internal context is carried; no arbitrary return URL is accepted.
export function scopedLink(path:string,params:URLSearchParams) {
 const next=new URLSearchParams()
 for(const key of ['country','meat','origin','scope','section','page','q','dimension','type','sort','status','history','returnCountry']) {
  const value=params.get(key);if(value)next.set(key,value)
 }
 const key=params.has('report')?'report':'week'
 const week=params.get(key)
 if(params.get('origin')==='weekly'&&week&&/^\d{4}-W\d{2}$/.test(week))next.set(key,week)
 return path+(next.size?`?${next}`:'')
}
export function returnPath(params:URLSearchParams) {
 const origin=params.get('origin'),scope=params.get('scope'),section=params.get('section')||'events'
 if(origin==='weekly') {
  const key=params.has('report')?'report':'week'
 const week=params.get(key)
  return week&&/^\d{4}-W\d{2}$/.test(week)?`/weekly?${key}=${week}`:'/weekly'
 }
 if(!sections.includes(section as Section))return '/meats'
 const next=new URLSearchParams(params)
 for(const key of ['origin','scope','section','cp','cq','cs','ep'])next.delete(key)
 if(origin==='meat' && params.get('returnCountry'))next.set('country',params.get('returnCountry')!)
 next.delete('returnCountry')
 if(origin==='meat' && meatBySlug(scope??''))return `/meats/${scope}/${section}${next.size?`?${next}`:''}`
 if(origin==='country' && /^[A-Z]{3}$/.test(scope??''))return `/countries/${scope?.toLowerCase()}/${section}${next.size?`?${next}`:''}`
 return '/meats'
}
export function upgradeDestination(path:string,search='',hash='') {
 const match=path.replace(/\/$/,'').match(/^\/(?:markets\/)?(beef|pork|lamb)(?:\/([^/]+))?(?:\/([^/]+))?$/)
 if(path.replace(/\/$/,'')==='/markets')return '/meats'+search+hash
 if(!match)return null
 const [,meat,country,section]=match,params=new URLSearchParams(search)
 if(country)params.set('country',country.toUpperCase())
 return `/meats/${meat}/${section||'events'}${params.size?`?${params}`:''}${hash}`
}
