// Deterministic examples for both clients. No network, persistence or live records.
type Row = Record<string, any>
type Request = {kind: string; [key: string]: any}
const countries = ['AUS','NZL','BRA','ARG','USA','ESP','CAN','URY']
const names = ['澳大利亚 Australia','新西兰 New Zealand','巴西 Brazil','阿根廷 Argentina','美国 United States','西班牙 Spain','加拿大 Canada','乌拉圭 Uruguay']
const meats = ['0101','0102','0103']
const meatNames = ['牛肉','猪肉','羊肉']
const week = (i:number) => '2025-W0'+i
const date = (i:number) => new Date(Date.UTC(2025,0,2+(i-1)*7,3)).toISOString()
const latest = week(8)
export const release = {
  version:'demo-v1', publishedAt:date(8),
  periods:meats.map(register_type=>({register_type,week_id:latest,captured_at:date(8)}))
}
const unique = (xs:string[]) => Array.from(new Set(xs))
const products = meats.flatMap((register_type,m)=>Array.from({length:8},(_,i)=>{
  const group=Math.floor(i/2)
  const hs=['0201','0203','0204'][m]+String(100000+group)
  const ciq=i%2?'902':'901'
  const label=['冷鲜带骨','冷冻去骨','冷冻带骨','冷鲜去骨'][group]
  const english=['Chilled bone-in','Frozen boneless','Frozen bone-in','Chilled boneless'][group]
  const a=label+meatNames[m], b=english+' '+['beef','pork','lamb'][m]
  return {register_type,hs_code:hs,ciq_code:ciq,hs_code_name:a+' '+b,
    ciq_code_name:a+(i%2?'（肩部）':'（腿部）')+' '+b+(i%2?' shoulder':' leg')}
}))
const companies:Row[]=[], applications:Row[]=[], scopes:Row[]=[], events:Row[]=[]
const prefixes=['Meadow','Willow','Amber','Linden','Blue','Elm','Cedar']
const suffixes=['Vale','Grove','River','Hill','Haven','Flats','Bay']
for(let i=0;i<49;i++){
  const m=i<32?0:i<40?1:2
  const n=i===48?7:i%7
  const register_type=meats[m], country_code=countries[n]
  const reg_co='DEMO-'+country_code+'-'+String(i+1).padStart(3,'0')
  const company_key=[country_code,register_type,reg_co].join('|')
  const status_name=i===1?'注销':i%11===3?'暂停':'有效'
  const identity={register_type,country_code,company_key,reg_co,country_name:names[n],
    enterprise_name:(i===0?'Southern Meadow':prefixes[n]+' '+suffixes[Math.floor(i/7)])+' Foods · DEMO'}
  const base={...identity,org_no:'SAMPLE-'+(101+i),status_name,
    enterprise_address:'Demo Park, Unit '+(i+1),start_date:'2025-01-01',end_date:'2029-12-31'}
  const company:Row={...base,register_type_name:meatNames[m],is_current:i!==48,
    first_seen_week_id:i===47?week(8):week(1),last_seen_week_id:i===48?week(7):latest,
    profile_week_id:i===48?week(7):latest,week_id:i===48?week(7):latest,
    captured_at:date(i===48?7:8),region:n===0?['NSW','VIC','QLD'][i%3]:'unknown'}
  companies.push(company)
  const range=products.filter(p=>p.register_type===register_type)
  const app=reg_co+'-A'
  const second=i%3===0||i===2
  for(const seq of second?[app,reg_co+'-B']:[app]){
    const rows=Array.from({length:seq===app?5:2},(_,j)=>range[(i+j+(seq===app?0:5))%8])
    applications.push({...base,app_seq_no:seq,profile_week_id:company.profile_week_id,
      status_name:seq!==app&&i===2?'注销':status_name,scope_count:rows.length})
    for(const product of rows)scopes.push({...product,company_key,app_seq_no:seq,profile_week_id:company.profile_week_id})
  }
  const owned=scopes.filter(x=>x.company_key===company_key)
  company.scope_count=owned.length
  const change=(field:string,oldValue:string|null,newValue:string|null,applicationNo=app)=>({field,oldValue,newValue,applicationNo})
  const item=(j:number)=>{const p=range[(i+j)%8];return {hsCode:p.hs_code,ciqCode:p.ciq_code,
    hsCodeName:p.hs_code_name,ciqCodeName:p.ciq_code_name,applicationNo:j===5||j===6?reg_co+'-B':app}}
  function add(w:number,types:string[],fields:Row[]=[],plus:Row[]=[],minus:Row[]=[]){
    events.push({...identity,week_id:week(w),event_id:reg_co+'-'+w,captured_at:date(w),
      previous_week_id:week(m===2&&w===6?4:w-1),event_types:types,profile_changes:fields,
      scopes_added:plus,scopes_removed:minus,atomic_change_count:Math.max(1,fields.length+plus.length+minus.length)})
  }
  if(i===0){
    add(2,['scope_added'],[],[item(2)])
    add(3,['registration_field_changed'],[change('enterpriseAddress','Demo Park, Unit 80','Demo Park, Unit 12')])
    add(4,['registration_status_changed'],[change('statusName','有效','暂停')])
    add(5,['scope_removed'],[],[],[item(7)])
    add(6,['registration_status_changed'],[change('statusName','暂停','有效')])
    add(7,['registration_added','scope_added'],[change('appSeqNo',null,reg_co+'-B',reg_co+'-B')],[item(5),item(6)])
    add(8,['registration_field_changed','scope_added'],[change('enterpriseAddress','Demo Park, Unit 12',base.enterprise_address)],[item(4)])
  }else if(i===1||i===2){
    add(8,['registration_status_changed'],[change('statusName','有效','注销',i===2?reg_co+'-B':app)])
  }else if(i===48)add(8,['company_removed'],[],[],owned.map((_,j)=>item(j)))
  else if(i===47)add(8,['company_added'],[],owned.map((_,j)=>item(j)))
  else if(i===4)add(6,['registration_removed'],[change('appSeqNo',reg_co+'-C',null,reg_co+'-C')])
  else if(i===5)add(6,['scope_name_changed'],[{...change('sourceCiqName','旧示例名称',item(0).ciqCodeName),product:item(0),changeType:'scope_name_changed'}])
  else{
    const w=(m===2?[2,3,4,6,7,8]:m===0?[2,3,4,5,6,8]:[2,3,4,6,7,8])[i%6]
    if(i%2)add(w,['scope_added'],[],[item(3)])
    else add(w,['registration_field_changed'],[change('enterpriseAddress','Demo Park, Unit '+(70+i),base.enterprise_address)])
  }
}
events.sort((a,b)=>b.week_id.localeCompare(a.week_id)||a.reg_co.localeCompare(b.reg_co))
for(const c of companies)c.latest_event_week_id=events.find(e=>e.company_key===c.company_key)?.week_id??null

const stories=[
 ['建立牛、猪、羊肉观察基线。本周没有可比较的前期记录。','Baseline for beef, pork and lamb. No previous capture is available.'],
 ['澳大利亚牛肉名录出现产品范围拓展，可从企业详情核对新增部位。','A beef registration in Australia gained a new cut. Open the company to inspect the change.'],
 ['澳大利亚牛肉注册资料更新。地址变化单独记录，不代表新增企业。','An Australian beef registration changed address. This does not count as a new listing.'],
 ['澳大利亚一家牛肉企业的申请转为暂停，企业仍在名录中。','One Australian beef registration was suspended. The company remains listed.'],
 ['澳大利亚牛肉产品范围收窄。猪肉已采集且无变化。羊肉本周缺采，下次与第 4 周比较。','An Australian beef product was removed. Pork was unchanged. Lamb was not captured and will next be compared with week 4.'],
 ['澳大利亚牛肉注册恢复有效。羊肉与第 4 周比较，间隔两周。','An Australian beef registration returned to valid status. Lamb is compared with week 4.'],
 ['澳大利亚牛肉名录中的一家企业新增申请，同时扩展产品范围。','An Australian beef company added a registration and expanded its product range.'],
 ['乌拉圭羊肉出现名录移除。另有牛肉申请注销，相关企业仍在名录中。','A lamb entry left the Uruguay directory. Cancelled beef registrations remain distinct from removals.']
]
const reports=stories.map(([body,body_en],i)=>({
  week_id:week(i+1),body:'【模拟】'+body,body_en:'[Demo] '+body_en,generated_release_id:release.version,
  event_count:events.filter(e=>e.week_id===week(i+1)).length,
  ...(i?{comparison_start_at:date(i+1===6?4:i),comparison_end_at:date(i+1)}:{baseline_captured_at:date(1)})
})).reverse()

function summary(list:Row[],changes:Row[]){
  const ids=new Set(list.map(x=>x.company_key))
  const rows=scopes.filter(x=>ids.has(x.company_key))
  return {company_count:list.length,hs_category_count:unique(rows.map(x=>x.hs_code)).length,
    ciq_category_count:unique(rows.map(x=>x.hs_code+x.ciq_code)).length,
    recent_event_count:changes.filter(e=>e.week_id>=week(4)).length}
}
function market(meat?:string,country?:string){
  const match=(x:Row)=>(!meat||meat===x.register_type)&&(!country||country===x.country_code)
  return {...summary(companies.filter(c=>c.is_current&&match(c)),events.filter(match)),
    register_type:meat,register_type_name:meatNames[meats.indexOf(meat||'')],
    country_code:country,country_name:names[countries.indexOf(country||'')],
    week_id:latest,latest_week_id:latest,captured_at:date(8),
    country_count:unique(companies.filter(c=>c.is_current&&match(c)).map(c=>c.country_code)).length}
}
export function query(q:Request):any{
  const page=(xs:Row[])=>{
    const size=q.pageSize||30,start=((q.page||1)-1)*size
    return {total:xs.length,rows:xs.slice(start,start+size)}
  }
  const text=String(q.search||'').trim().toLowerCase()
  const contains=(...fields:string[])=>fields.join(' ').toLowerCase().includes(text)
  const match=(x:Row)=>(!q.meat||q.meat===x.register_type)&&(!q.country||q.country===x.country_code)
  const current=companies.filter(c=>c.is_current&&match(c))
  const history=events.filter(e=>match(e)&&(!q.week||e.week_id===q.week)&&(!q.eventType||e.event_types.includes(q.eventType)))
  function listing(rows:Row[]){
    const statusCounts:Record<string,number>={}
    for(const r of rows)statusCounts[r.status_name]=(statusCounts[r.status_name]||0)+1
    const found=rows.filter(r=>(!q.status||q.status===r.status_name)&&(!q.activeOnly||r.status_name==='有效')
      &&contains(r.enterprise_name,r.org_no,r.reg_co,r.country_name))
    const regionCounts=q.country==='AUS'?unique(found.map(x=>x.region)).map(code=>({code,count:found.filter(c=>c.region===code).length})):[]
    const sorted=found.filter(c=>!q.region||c.region===q.region).sort((a,b)=>q.sort==='name'?
      a.enterprise_name.localeCompare(b.enterprise_name):q.sort==='companies'?b.scope_count-a.scope_count:
      (b.latest_event_week_id||'').localeCompare(a.latest_event_week_id||'')||a.reg_co.localeCompare(b.reg_co))
    return {...page(sorted),statusCounts,regionCounts}
  }
  const company=companies.find(c=>c.company_key===q.key)
  const registrations=applications.filter(x=>x.company_key===q.key)
  const owned=scopes.filter(x=>x.company_key===q.key&&(!q.appSeqNo||x.app_seq_no===q.appSeqNo))
  const companyEvents=history.filter(x=>x.company_key===q.key)
  switch(q.kind){
    case 'version':return release
    case 'latest-week':return latest
    case 'overview':return meats.map(m=>market(m))
    case 'scopeSummary':return market(q.meat,q.country)
    case 'weeklyReports':{
      const found=reports.filter(r=>(!q.week||r.week_id<=q.week)&&(!q.before||r.week_id<q.before))
      return {rows:found.slice(0,5),next:found.length>5?found[4].week_id:null}
    }
    case 'events':return page(history)
    case 'countries':{
      const list=countries.map((country_code,i)=>{
        const breakdown=meats.map(m=>market(m,country_code)).filter(x=>x.company_count)
        return {...market(undefined,country_code),country_code,country_name:names[i],breakdown,
          meats:breakdown.map(x=>x.register_type),history_meats:unique(companies.filter(x=>x.country_code===country_code).map(x=>x.register_type)),
          is_current:!!breakdown.length}
      }).filter(x=>(q.history||x.is_current)&&contains(x.country_name,x.country_code))
      return page(list.sort((a,b)=>q.sort==='country'?a.country_code.localeCompare(b.country_code):
        q.sort==='events'?b.recent_event_count-a.recent_event_count:b.company_count-a.company_count))
    }
    case 'companies':return listing(current)
    case 'companyProfile':return company??null
    case 'companyEvents':return page(companyEvents)
    case 'companyRegistrations':return registrations
    case 'companyScopes':return page(owned.filter(x=>contains(x.hs_code+x.ciq_code,x.hs_code_name,x.ciq_code_name)))
    case 'company-detail':return company?{profile:company,representative:registrations[0].app_seq_no,registrations,scopes:owned,events:companyEvents}:null
  }
  const [dim]=(q.key||'').split('|')
  const dimension=q.kind==='categoryProducts'?'ciq':dim||q.dimension||'ciq'
  const keyOf=(p:Row)=>dimension+'|'+p.register_type+'|'+p.hs_code+(dimension==='hs'?'':p.ciq_code)
  const related=(key:string):Row[]=>current.flatMap(c=>{
    const rows=scopes.filter(s=>s.company_key===c.company_key&&keyOf(s)===key)
    return rows.length?[{...c,category_key:key,scope_count:rows.length}]:[]
  })
  const affected=(k:string)=>history.filter(e=>[...e.scopes_added,...e.scopes_removed,...e.profile_changes.map((x:Row)=>x.product).filter(Boolean)]
    .some(x=>dimension+'|'+e.register_type+'|'+x.hsCode+(dimension==='hs'?'':x.ciqCode)===k))
  const keys=unique(products.filter(p=>(!q.meat||p.register_type===q.meat)&&(!q.hs||p.hs_code===q.hs)&&(!q.ciq||p.ciq_code===q.ciq)).map(keyOf))
  const categories=keys.map(category_key=>{
    const p=products.find(x=>keyOf(x)===category_key)!
    const rows=related(category_key),name=dimension==='hs'?p.hs_code_name:p.ciq_code_name
    const code=category_key.split('|')[2]
    return {dimension,category_key,code,name,name_count:1,search_text:name,register_type:p.register_type,
      week_id:latest,captured_at:date(8),country_code:q.country||'',first_seen_week_id:week(1),last_seen_week_id:latest,
      is_current:!!rows.length,company_count:rows.length,country_count:unique(rows.map(x=>x.country_code)).length,
      scope_count:rows.reduce((n,r)=>n+r.scope_count,0),latest_event_week_id:affected(category_key)[0]?.week_id??null}
  })
  const profile=categories.find(x=>x.category_key===q.key)
  const found=categories.filter(x=>(x.is_current||x.latest_event_week_id)&&contains(x.code,x.name))
    .sort((a,b)=>q.sort==='companies'?b.company_count-a.company_count:a.code.localeCompare(b.code))
  switch(q.kind){
    case 'categories':return page(found)
    case 'categoryProducts':return q.pageSize?page(found):found
    case 'categorySummary':return profile??null
    case 'categoryNames':return profile?[profile]:[]
    case 'categoryCompanies':return listing(related(q.key))
    case 'categoryEvents':return page(affected(q.key))
    default:throw Error('Unsupported demo request: '+q.kind)
  }
}
