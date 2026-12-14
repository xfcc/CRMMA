import { CompanyCounts, CompanyStatusFilter } from "@/components/rewrite/CompanyStatus"
import { Link,useParams,useSearchParams } from 'react-router-dom'
import { browseApi } from '@/browse-data'
import { useLanguage } from '@/layouts/AppShell'
import { categoryPath,companyPath,formatWeek,meatByType,type Dimension } from '@shared/contracts/domain'
import { copy } from '@/lib/site-copy'
import { useData } from '@/lib/use-data'
import { useBrowseContext,useScopedLink } from '@/lib/use-scoped-link'
import { browsePageNumber, browsePageSize, returnPath } from '@/lib/browse-state'
import { Breadcrumbs,DetailSection,Metric,PageHeader,Pagination,SearchBox } from '@/components/rewrite/PageParts'
import { EmptyState,ErrorState,LoadingState } from '@/components/rewrite/States'
import { EventCard } from '@/components/rewrite/EventCard'
import { NewNotFound } from './NewNotFound'
import { ProductCollection } from '@/components/rewrite/ProductCollection'
import { productCodeLabel,productName } from '@shared/presentation/product-classification'

export function CategoryProfilePage() {
 const {dimension,registerType='',code=''}=useParams(),language=useLanguage(),zh=language==='zh',context=useBrowseContext()
 if(dimension==='ciq'&&/^\d{3}$/.test(code)&&meatByType(registerType))return <>
  <Breadcrumbs items={[{label:reportBackLabel(context,zh),to:returnPath(context)},{label:`CIQ ${code}`}]}/>
  <PageHeader title={`CIQ ${code}`} description={zh?'旧链接：同一尾码在不同 HS 下代表不同产品，请选择完整编码。':'Legacy link: select a complete HS + CIQ product.'}/>
  <ProductCollection registerType={registerType} ciq={code} language={language}/>
 </>
 if(!meatByType(registerType)||!(dimension==='hs'?/^\d{10}$/.test(code):dimension==='ciq'&&/^\d{13}$/.test(code)))return <NewNotFound/>
 return <CategoryDetail/>
}
function CategoryDetail() {
 const language=useLanguage(),zh=language==='zh',{dimension:rawDimension,registerType='',code=''}=useParams(),dimension=rawDimension as Dimension
 const [params,setParams]=useSearchParams(),context=useBrowseContext(),link=useScopedLink(),country=params.get('country')?.toUpperCase()||undefined
 const key=`${dimension}|${registerType}|${code}`,page=browsePageNumber(params.get('cp')),eventPage=browsePageNumber(params.get('ep')),search=params.get('cq')||''
 const profile=useData(()=>browseApi.categorySummary(key,country),[key,country])
 const names=useData(()=>browseApi.categoryNames(key,country),[key,country])
 const status=params.get('cs')||undefined
 const companies=useData(()=>browseApi.categoryCompanies(key,{country,page,pageSize:browsePageSize,search,status}),[key,country,page,search,status],search?200:0)
 const events=useData(()=>browseApi.categoryEvents(key,{country,page:eventPage,pageSize:browsePageSize}),[key,country,eventPage])
 const update=(key:string,value:string)=>{const p=new URLSearchParams(params);value?p.set(key,value):p.delete(key);if(key==='cq'||key==='cs')p.delete('cp');setParams(p,{replace:key==='cq',preventScrollReset:true})}
 if(profile.loading)return <LoadingState language={language}/>
 if(profile.error)return <ErrorState language={language} retry={profile.retry}/>
 if(!profile.data)return <EmptyState language={language}/>
 const meat=meatByType(registerType)!,p=profile.data
 const globalParams=new URLSearchParams(params);globalParams.delete('country');globalParams.delete('cp');globalParams.delete('ep');globalParams.delete('cq')
 const originalCountry=params.get('returnCountry'),restoreParams=new URLSearchParams(globalParams);if(originalCountry)restoreParams.set('country',originalCountry)
 return <div className="detail-page">
  <Breadcrumbs items={[{label:reportBackLabel(context,zh),to:returnPath(context)},{label:meat[language]},{label:dimension==='ciq'?productCodeLabel(code):`HS ${code}`}]}/>
  <div className="detail-identity-card">
   <PageHeader variant="detail" title={productName(p.name,language)||(zh?'名称待核对':'Name pending review')} eyebrow={dimension==='ciq'?productCodeLabel(code):`HS ${code}`} description={`${meat[language]} · ${country|| (zh?'全部国家／地区':'All countries / regions')}`} aside={<span className="status-pill">{p.is_current?(zh?'当前范围使用':'Current in this scope'):(zh?'当前范围无企业':'No current companies in this scope')}</span>}/>
   <div className="detail-actions">
    {country?<Link className="ui-button ui-button--secondary" to={`${categoryPath(dimension,registerType,code)}?${globalParams}`}>{zh?'查看全部国家':'View all countries'}</Link>:originalCountry?<Link className="ui-button ui-button--secondary" to={`${categoryPath(dimension,registerType,code)}?${restoreParams}`}>{zh?`返回 ${originalCountry} 范围`:`Return to ${originalCountry}`}</Link>:null}
    {dimension==='ciq'&&<Link className="ui-button ui-button--secondary" to={link(categoryPath('hs',registerType,code.slice(0,10)))}>{zh?'查看所属商品类别':'View parent HS category'}</Link>}
   </div>
   <div className="detail-metrics-grid"><Metric variant="detail" label={copy[language].companies} value={p.company_count}/><Metric variant="detail" label={copy[language].countries} value={p.country_count}/><Metric variant="detail" label={zh?'全局首次出现':'First seen globally'} value={<span className="text-base">{formatWeek(p.first_seen_week_id,language)}</span>}/><Metric variant="detail" label={zh?'全局最近出现':'Last seen globally'} value={<span className="text-base">{formatWeek(p.last_seen_week_id,language)}</span>}/></div>
  </div>
  {dimension==='hs'&&<DetailSection title={zh?'该范围下的具体产品':'Products in this scope'}><ProductCollection registerType={registerType} hs={code} language={language}/></DetailSection>}
  <p className="mt-6 text-xs text-muted-foreground">{zh?'以下动态仅展示与本分类相关的变化；完整企业周事件在企业详情查看。首次与最近出现为该肉类全部国家的历史口径。':'Events below match this classification. Complete company-week events are in company details. First and last seen refer to all countries for this meat.'}</p>
  <DetailSection title={zh?'分类动态':'Classification events'}>{events.loading?<LoadingState language={language}/>:events.error?<ErrorState language={language} retry={events.retry}/>:events.data?<>{!events.data.rows.length&&<EmptyState language={language} message={events.data.total?(zh?"当前页超出结果范围，请返回第一页。":"This page is outside the results. Return to the first page."):undefined}/>}<div className="event-feed-list">{events.data.rows.map(e=><EventCard key={e.event_id} event={e} language={language}/>)}</div><Pagination page={eventPage} total={events.data.total} pageSize={browsePageSize} language={language} onChange={n=>update('ep',String(n))}/></>:<EmptyState language={language}/>}</DetailSection>
  <DetailSection title={country?(zh?'当前范围原始名称':'Current source names in this scope'):(zh?'全局末次可见原始名称':'Last-seen source names globally')}>{names.loading?<LoadingState language={language}/>:names.error?<ErrorState language={language} retry={names.retry}/>:names.data?.length?<div className="grid gap-3 lg:grid-cols-2">{names.data.map(n=><article key={n.name} className="border rounded-lg bg-card p-4"><p className="text-sm">{n.name}</p>{n.company_count !== null && n.scope_count !== null && <p className="text-xs text-muted-foreground">{zh?`${n.company_count.toLocaleString()} 家企业 · ${n.scope_count.toLocaleString()} 个企业产品组合`:`${n.company_count.toLocaleString()} companies · ${n.scope_count.toLocaleString()} company-product pairs`}</p>}</article>)}</div>:<EmptyState language={language}/>}</DetailSection>
  <DetailSection title={zh?'当前关联企业':'Current companies'} aside={<div className="flex flex-wrap items-end gap-3"><CompanyStatusFilter language={language} counts={companies.data?.statusCounts} value={status??''} onChange={value=>update('cs',value)}/><SearchBox language={language} value={search} onChange={value=>update('cq',value)} placeholder={zh?'搜索企业名称或注册编号':'Search company or registration number'}/></div>}>{companies.loading?<LoadingState language={language}/>:companies.error?<ErrorState language={language} retry={companies.retry}/>:companies.data?<><CompanyCounts language={language} counts={companies.data.statusCounts}/><p className="ui-result-note" role="status">{zh?`符合条件 ${companies.data.total} 条`:`${companies.data.total} matches`}</p>{!companies.data.rows.length&&<EmptyState language={language} message={companies.data.total?(zh?"当前页超出结果范围，请返回第一页。":"This page is outside the results. Return to the first page."):undefined}/>}<div hidden={!companies.data.rows.length} tabIndex={0} role="region" aria-label={language === "zh" ? "数据表格，可横向滚动" : "Data table, horizontally scrollable"} className="table-scroll border rounded-lg"><table className="data-table"><thead><tr><th>{zh?'国家／地区':'Country / region'}</th><th>{zh?'企业':'Company'}</th><th>{zh?'注册编号':'Registration no.'}</th><th>{zh?'状态':'Status'}</th><th className="ui-number-cell">{zh?'产品范围数':'Scopes'}</th></tr></thead><tbody>{companies.data.rows.map(c=><tr key={c.company_key}><td>{c.country_code}</td><td><Link className="text-primary underline" to={link(companyPath(c.company_key))}>{c.enterprise_name||c.reg_co}</Link></td><td>{c.reg_co}</td><td>{c.status_name||"—"}</td><td className="ui-number-cell">{c.scope_count.toLocaleString()}</td></tr>)}</tbody></table></div><Pagination page={page} total={companies.data.total} pageSize={browsePageSize} language={language} onChange={n=>update('cp',String(n))}/></>:<EmptyState language={language}/>}</DetailSection>
 </div>
}

function reportBackLabel(context: URLSearchParams, zh: boolean) {
 return context.get('origin')==='weekly' ? (zh?'返回周报':'Back to weekly report') : (zh?'返回信息列表':'Back to list')
}
