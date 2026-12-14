import {meats,meatLabel,formatWeek,eventTypeLabel} from '../shared/domain';
import {productName,productCodeLabel} from '../shared/product-classification';
import {language,time,ui} from './language';
import {query} from './client';
import {readCache,storage} from './state';
import type {CountryOverview} from '../shared/data';
import type {Language} from '../shared/domain';
import type {Request,Result,Scope} from './types';
function countryCompanyCounts(row:{is_current?:boolean;company_count?:number;breakdown?:CountryOverview[]},lang:Language){
 if(!row.is_current)return [];
 const counts=[];
 for(const meat of meats){
  const count=row.breakdown?.find(item=>item.register_type===meat.registerType)?.company_count;
  if(count&&Number.isSafeInteger(count)&&count>0){
   counts.push({key:meat.registerType,label:lang==='zh'?meat.zh+'企业':meat.en+' companies',count});
  }
 }
 if(!counts.length&&row.company_count&&row.company_count>0){
  counts.push({key:'total',label:lang==='zh'?'收录企业':'Companies',count:row.company_count});
 }
 return counts;
}
const australiaRegions:Record<string,{zh:string;en:string}>={
 NSW:{zh:'新南威尔士州',en:'New South Wales'}, VIC:{zh:'维多利亚州',en:'Victoria'},
 QLD:{zh:'昆士兰州',en:'Queensland'}, SA:{zh:'南澳大利亚州',en:'South Australia'},
 WA:{zh:'西澳大利亚州',en:'Western Australia'}, TAS:{zh:'塔斯马尼亚州',en:'Tasmania'},
 NT:{zh:'北领地',en:'Northern Territory'}, ACT:{zh:'澳大利亚首都领地',en:'Australian Capital Territory'},
 OT:{zh:'其他领地',en:'Other territories'}, unknown:{zh:'州／领地待确认',en:'State / territory unconfirmed'},
};
export function australiaRegionLabel(code:string,lang:Language){
 const name=australiaRegions[code]?.[lang];
 return name&&code!=='unknown'?name+' '+code:name??'';
}
export function decorate(rows:any[],kind:string){
 const lang=language();
 const product=kind==='categories'||kind==='categoryProducts';
 return rows.map(row=>{
   const x=kind==='companies'||kind==='categoryCompanies'?companyListFields(row):row;
   // Associated companies carry the parent category key as well as their own ID.
   const categoryKey=product?(x.category_key||(x.dimension?[x.dimension,x.register_type,x.code].join('|'):undefined)):undefined;
   return {...x,
     meatText:meatLabel(x.register_type,lang),
     nameText:product?productName(x.name||'',lang):x.enterprise_name||x.country_name||x.reg_co||x.country_code,
     codeText:x.dimension==='ciq'?productCodeLabel(x.code):'HS '+x.code,
     weekText:formatWeek(x.latest_event_week_id,lang),updatedText:time(x.captured_at),
     ...(kind==='countries'?{companyCounts:countryCompanyCounts(x,lang)}:{}),
     periodText:(x.breakdown||[]).map((b:any)=>meatLabel(b.register_type,lang)+' · '+formatWeek(b.week_id,lang)).join(' / '),
     catalogKey:x.company_key||categoryKey,categoryKey,
   };
 });
}
function companyListFields({applications,enterprise_address,...fields}:any){return fields;}
export async function allCountries(options:Partial<Request>={},reuseCurrent=false):Promise<Result<any[]>>{
 let all:any[]=[];let cached=false;let release;
 for(let page=1;;page++){
  const request={kind:'countries',history:true,...options,page,pageSize:500};
  const saved=reuseCurrent&&page===1?readCache(storage,request):undefined;
  if(saved&&saved.data.rows.length===saved.data.total)return {data:saved.data.rows,release:saved.release,cached:false};
  const result=await query<{rows:any[];total:number}>(request);if(release&&release.version!==result.release.version)throw Error('VERSION_CHANGED');release=result.release;cached ||= result.cached;all.push(...result.data.rows);if(all.length>=result.data.total)break;if(!result.data.rows.length)throw Error('INCOMPLETE_RESULT');}return {data:all,release:release!,cached};}
export function profileUrl(kind:'company'|'category',key:string,context?:object,country?:string){return '/pages/profile/index?kind='+kind+'&key='+encodeURIComponent(key)+(country?'&country='+country:'')+(context?'&context='+encodeURIComponent(JSON.stringify(context)):'');}
export function browseUrl(scope:Scope,section='events'){return '/pages/browse/index?axis='+scope.axis+(scope.meat?'&meat='+scope.meat:'')+(scope.country?'&country='+scope.country:'')+'&section='+section;}
export function countryCatalogUrl(country:string,name?:string,meat?:string){return browseUrl({axis:'country',country},'companies')+'&catalog=1'+(name?'&name='+encodeURIComponent(name):'')+(/^010[123]$/.test(meat||'')?'&catalogMeat='+meat:'');}
export function title(value:string){wx.setNavigationBarTitle({title:value});}
export function errorText(error:unknown){return error instanceof Error&&error.message==='NOT_CONFIGURED'?ui[language()].configured:ui[language()].error;}
