import { CompanyCounts, CompanyStatusFilter } from "@/components/rewrite/CompanyStatus"
import { useState } from 'react'
import { Link,useParams,useSearchParams } from 'react-router-dom'
import { browseApi } from '@/browse-data'
import { dataApi } from '@/data-v4'
import { useData } from '@/lib/use-data'
import { useLanguage } from '@/layouts/AppShell'
import { browseState,sections } from '@/lib/browse-state'
import { useScopedLink } from '@/lib/use-scoped-link'
import { categoryPath,companyPath,eventTypeLabel,formatWeek,meatBySlug,meatLabel,meats } from '@shared/contracts/domain'
import { PageHeader,Breadcrumbs,Metric,Pagination,SearchBox,FilterField } from '@/components/rewrite/PageParts'
import { EmptyState,ErrorState,LoadingState } from '@/components/rewrite/States'
import { EventCard } from '@/components/rewrite/EventCard'
import { applicationEventTypes } from '@/components/rewrite/EventMark'
import { ProductName } from '@/components/rewrite/ProductName'
import { productCodeLabel } from '@shared/presentation/product-classification'
import { NewNotFound } from './NewNotFound'

export function BrowsePage({axis}:{axis:'meat'|'country'}) {
 const language=useLanguage(),zh=language==='zh',route=useParams(),[params,setParams]=useSearchParams(),link=useScopedLink()
 const section=route.section||'events',meat=meatBySlug(route.meat),country=route.country?.toUpperCase()
 const options={...browseState(params,section),...(axis==='meat'?{meat:meat?.registerType}:{country})}
 const signature=JSON.stringify(options)
 const delay=options.search?200:0
 const summary=useData(()=>browseApi.summary({meat:options.meat,country:options.country}),[options.meat,options.country])
 const overviews=useData(dataApi.meatOverview,[])
 const directory=useData(browseApi.countryOptions,[])
 const events=useData(()=>section==='events'?browseApi.events(options):Promise.resolve({rows:[],total:0}),[signature])
 const companies=useData(()=>section==='companies'?browseApi.companies(options):Promise.resolve({rows:[],total:0,statusCounts:{}}),[signature],delay)
 const categories=useData(()=>section==='categories'?browseApi.categories(options):Promise.resolve({rows:[],total:0}),[signature],delay)
 // Keep each column's own query when switching; refresh restores the active column from its URL.
 const [saved,setSaved]=useState<Record<string,string>>({})
 const update=(key:string,value:string)=>{const next=new URLSearchParams(params);value?next.set(key,value):next.delete(key);if(key!=='page')next.delete('page');if(key==='country'||key==='meat')setSaved(Object.fromEntries(Object.entries(saved).map(([k,v])=>{const p=new URLSearchParams(v);p.delete('page');return [k,p.toString()]})));setParams(next,{replace:key==='q',preventScrollReset:true})}
 const base=axis==='meat'?`/meats/${route.meat}`:`/countries/${route.country}`
 const tabPath=(next:string)=>{const p=new URLSearchParams(saved[next]||'');for(const key of ['country','meat']){const value=params.get(key);if(value)p.set(key,value);else p.delete(key)}return `${base}/${next}${p.size?`?${p}`:''}`}
 if(!sections.includes(section as typeof sections[number]) || (axis==='meat'&&!meat) || (axis==='country'&&!/^[A-Z]{3}$/.test(country??'')))return <NewNotFound/>
 if(directory.loading||overviews.loading)return <LoadingState language={language}/>
 if(directory.error||overviews.error)return <ErrorState language={language} retry={()=>{directory.retry();overviews.retry()}}/>
 const entry=directory.data?.rows.find(x=>x.country_code===country)
 if(axis==='country'&&!entry)return <NewNotFound/>
 if(options.country&&!directory.data?.rows.some(x=>x.country_code===options.country))return <NewNotFound/>
 if(axis==='country'&&params.has('meat')&&!options.meat)return <NewNotFound/>
 const title=axis==='meat'?meat![language]:entry!.country_name||country!
 const selectedOverview=overviews.data?.filter(x=>(!options.meat||x.register_type===options.meat)&&(axis==='meat'||options.meat||entry?.meats.includes(x.register_type)||entry?.history_meats.includes(x.register_type)))??[]
 const active=section==='events'?events:section==='companies'?companies:categories
 const labels={events:zh?'事件':'Events',companies:zh?'企业':'Companies',categories:zh?'分类':'Categories'}
 return <>
  <Breadcrumbs items={[{label:axis==='meat'?(zh?'红肉':'Red meat'):(zh?'国家':'Countries'),to:axis==='meat'?'/meats':'/countries'},{label:title}]}/>
  <PageHeader title={title} eyebrow={zh?'公开注册数据 · 周度观察':'Public registrations · Weekly monitor'} description={zh?'事件展示历史周度变化；企业和分类展示当前名录。':'Events show historical weekly changes; companies and categories show the current registry.'}/>
  {summary.error?<ErrorState language={language} retry={summary.retry}/>:summary.loading?<LoadingState language={language}/>:<div className="market-summary-strip"><Metric variant="strip" label={zh?'名录企业记录数':'Registry company records'} value={summary.data?.company_count.toLocaleString()??'—'}/><Metric variant="strip" label={zh?'注册产品种类':'Registered products'} value={summary.data?.ciq_category_count.toLocaleString()??'—'}/><Metric variant="strip" label={zh?'商品类别（HS）':'HS categories'} value={summary.data?.hs_category_count.toLocaleString()??'—'}/><Metric variant="strip" label={zh?'近五周变动':'Events in last five weeks'} value={summary.data?.recent_event_count.toLocaleString()??'—'}/></div>}
  <div className="data-periods">{selectedOverview.map(x=><p className="text-xs text-muted-foreground" key={x.register_type}>{meatLabel(x.register_type,language)} · {formatWeek(x.latest_week_id,language)} · {zh?'五周窗口终点':'Five-week window end'}</p>)}</div>
  <nav className="market-tabs" aria-label={zh?"信息栏目":"Information sections"}>{sections.map(next=><Link key={next} className={`market-tab ${next===section?'is-active':''}`} aria-current={next===section?'page':undefined} preventScrollReset to={tabPath(next)} onClick={()=>setSaved({...saved,[section]:params.toString()})}>{labels[next]}</Link>)}</nav>
  <div className="browse-toolbar">
   <FilterField label={axis==='meat'?(zh?'国家／地区':'Country / region'):(zh?'肉类':'Meat')} value={axis==='meat'?(options.country??''):(params.get('meat')??'')} onChange={value=>update(axis==='meat'?'country':'meat',value)}><option value="">{zh?'全部':'All'}</option>{axis==='meat'?directory.data?.rows.map(x=><option key={x.country_code} value={x.country_code}>{x.country_name} ({x.country_code}){!x.is_current?(zh?' · 历史':' · Historical'):''}</option>):meats.map(x=><option key={x.slug} value={x.slug}>{x[language]}</option>)}</FilterField>
   {section==='events'?<FilterField label={zh?'事件类型':'Event type'} value={options.eventType??''} onChange={value=>update('type',value)}><option value="">{zh?'全部':'All'}</option>{applicationEventTypes.map(x=><option key={x} value={x}>{eventTypeLabel(x,language)}</option>)}</FilterField>:<SearchBox language={language} value={options.search??''} onChange={value=>update('q',value)} placeholder={section==='companies'?(zh?'搜索企业名称、注册编号或海外编号':'Search company or registration number'):(zh?'搜索编码或分类名称':'Search code or classification')}/>}
   {section==='companies'&&<CompanyStatusFilter language={language} counts={companies.data?.statusCounts} value={options.status??''} onChange={value=>update('status',value)}/>}
   {section==='categories'&&<><FilterField label={zh?'分类维度':'Classification'} value={options.dimension} onChange={value=>update('dimension',value)}><option value="ciq">{zh?'具体产品（HS＋CIQ）':'Products (HS + CIQ)'}</option><option value="hs">{zh?'商品类别（HS）':'HS categories'}</option></FilterField><FilterField label={zh?'排序':'Sort'} value={options.sort??''} onChange={value=>update('sort',value)}><option value="">{zh?'按编码':'By code'}</option><option value="companies">{zh?'企业数从多到少':'Companies: high to low'}</option></FilterField></>}
  </div>
  {active.loading?<LoadingState language={language}/>:active.error?<ErrorState language={language} retry={active.retry}/>:<>
   {section==='companies'&&<CompanyCounts language={language} counts={companies.data?.statusCounts}/>}
   <p className="ui-result-note" role="status">{zh?`共 ${active.data?.total??0} 条`:`${active.data?.total??0} records`}{section==='categories'&&(zh?' · 分类内企业去重，不可跨项累加。':' · Companies are deduplicated within each classification, not across rows.')}</p>
   {!active.data?.rows.length?<EmptyState language={language} message={active.data?.total?(zh?"当前页超出结果范围，请返回第一页。":"This page is outside the results. Return to the first page."):undefined}/>:section==='events'?<div className="event-feed-list">{events.data?.rows.map(event=><EventCard key={event.event_id} event={event} language={language}/>)}</div>:<div tabIndex={0} role="region" aria-label={language === "zh" ? "数据表格，可横向滚动" : "Data table, horizontally scrollable"} className="table-scroll border rounded-lg"><table className={`data-table data-table--${section}`}><thead><tr><th>{zh?'肉类':'Meat'}</th>{section==='companies'?<><th>{zh?'国家／地区':'Country / region'}</th><th>{zh?'企业':'Company'}</th><th>{zh?'注册编号／海外编号':'Registration / overseas no.'}</th><th>{zh?'状态':'Status'}</th><th className="ui-number-cell">{zh?'产品范围':'Scopes'}</th></>:<><th>{zh?'名称与编码':'Name and code'}</th><th className="ui-number-cell">{zh?'关联企业':'Companies'}</th><th className="ui-number-cell">{zh?'覆盖国家':'Countries'}</th>{options.dimension==='hs'&&<th className="ui-number-cell">{zh?'企业产品组合数':'Company-product pairs'}</th>}<th>{zh?'最近分类事件':'Latest classification event'}</th></>}</tr></thead><tbody>
    {section==='companies'?companies.data?.rows.map(x=><tr key={x.company_key}><td>{meatLabel(x.register_type,language)}</td><td>{x.country_name||x.country_code}</td><td><Link className="text-primary underline" to={link(companyPath(x.company_key))}>{x.enterprise_name||x.reg_co}</Link><p className="text-xs text-muted-foreground">{x.enterprise_address}</p></td><td>{x.reg_co}<br/>{x.org_no||'—'}</td><td><span className="status-pill">{x.status_name||"—"}</span></td><td className="ui-number-cell">{x.scope_count.toLocaleString()}</td></tr>):categories.data?.rows.map(x=><tr key={`${x.register_type}|${x.dimension}|${x.code}`}><td>{meatLabel(x.register_type,language)}</td><td><ProductName source={x.name} language={language}/><Link className="text-primary underline font-mono text-xs" to={link(categoryPath(x.dimension,x.register_type,x.code))}>{x.dimension==='ciq'?productCodeLabel(x.code):`HS ${x.code}`}</Link></td><td className="ui-number-cell">{x.company_count.toLocaleString()}</td><td className="ui-number-cell">{x.country_count.toLocaleString()}</td>{options.dimension==='hs'&&<td className="ui-number-cell">{x.scope_count.toLocaleString()}</td>}<td>{formatWeek(x.latest_event_week_id,language)}</td></tr>)}
   </tbody></table></div>}
   <Pagination page={options.page} total={active.data?.total??0} pageSize={options.pageSize} language={language} onChange={page=>update('page',String(page))}/>
  </>}
 </>
}
