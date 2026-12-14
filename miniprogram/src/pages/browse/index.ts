import {openSearch,openFilters} from '../../lib/query-pages';
import type {FilterField,FilterValues} from '../../lib/query-pages';
import {registerPage,listPatch} from '../../lib/native-page';
import {query,readCurrentQuery,checkVersion,currentRelease} from '../../lib/client';
import {language,ui} from '../../lib/language';
import {meats,meatLabel,eventTypeLabel} from '../../shared/domain';
import {allCountries,australiaRegionLabel,decorate,profileUrl,errorText,title} from '../../lib/presentation';
import {normalizeScope,changeScope,savedNavigation,saveNavigation} from '../../lib/state';
import type {CompanyRegionCount,Options,Scope,Section} from '../../lib/types';
const eventTypes=['','company_added','company_removed','registration_status_changed','company_field_changed','scope_added','scope_removed'];
const fresh=()=>({events:{page:1},companies:{page:1},categories:{page:1,dimension:'ciq'}} as Record<Section,Options>);
function decodeCountryName(value?:string){
  if(!value)return '';
  try{return decodeURIComponent(value);}catch{return '';}
}
type RegionFilters = Pick<Options,'region'|'sort'>;
registerPage({
 data:{catalog:false,countryCatalog:false,historical:false,countryMeat:'0101',countryMeats:null as string[]|null,countryName:'',zh:true,labels:ui.zh,scope:{},section:'events',options:{page:1},saved:fresh(),rows:[],total:0,summary:null,loading:true,error:'',filterTarget:null as boolean|null,regionPending:false,filterError:false,regionCounts:null as CompanyRegionCount[]|null,regionText:'',cached:false,input:'',hasResult:false,countries:[],countryOptions:[],meatOptions:[],typeOptions:[],tags:[],context:{},header:''},
 _ticket:0,_scroll:0,_loaded:false,_loadedVersion:'',_countryCoverageVersion:'',_navKey:'',_retryAppend:false,_targetPage:0,_pendingFilters:null as FilterValues|null,_retryRegion:undefined as RegionFilters|undefined,_views:{} as Record<string,any>,
 onLoad(params:Record<string,string>){
  try{
   const scope=normalizeScope(params);
   const catalog=params.catalog==='1';
   const countryCatalog=catalog&&scope.axis==='country';
   const section=countryCatalog?'companies':catalog?(params.section==='companies'?'companies':'categories'):['events','companies','categories'].includes(params.section)?params.section:'events';
   this._navKey=JSON.stringify(catalog?{...scope,catalog,catalogSortVersion:3,...(countryCatalog&&scope.country==='AUS'?{regionVersion:1}:{})}:scope);
   const previous=params.resume==='0'?undefined:savedNavigation(this._navKey);
   const hasCoverage=!countryCatalog||!!(previous?.countryMeats&&previous?.countryCoverageVersion);
   const {views,...state}=previous??{};
   const storedRows=state.rows??views?.[countryCatalog?state.countryMeat:state.section]?.rows;
   const restoredRows=hasCoverage&&storedRows?decorate(storedRows,state.section||section):[];
   this._scroll=previous?.scroll||0;
   this._views=views||{};
   this._loadedVersion=previous?.contentVersion||previous?.version||'';
   this._countryCoverageVersion=previous?.countryCoverageVersion||'';
   this._loaded=!!previous?.loaded&&hasCoverage;
   this._retryAppend=!!previous?.retryAppend;
   this._targetPage=previous?.targetPage||0;
   this.localize({
    scope,section,countryMeat:meats.find(item=>item.registerType===params.catalogMeat)?.registerType||'0101',
    ...state,rows:restoredRows,catalog,countryCatalog,
    countryName:decodeCountryName(params.name)||decodeCountryName(previous?.countryName),
    loading:!this._loaded,
    ...(!hasCoverage?{countryMeats:null,hasResult:false,total:0}:{}),
   },!previous);
  }catch{
   this.setData({loading:false,error:language()==='zh'?'查询范围无效':'Invalid query scope'});
  }
 },
 async onShow(){if(!this._navKey)return;const check=await checkVersion();this.setData({cached:!check.ok});const release=currentRelease();if(this._loadedVersion&&release&&this._loadedVersion!==release.version){const saved={...this.data.saved};for(const section of ['events','companies','categories'] as const)saved[section]={...saved[section],page:1};this.setData({saved});this._loaded=false;this._views={};this._targetPage=0;this.setData({countries:[],summary:null});if(this.data.countryCatalog)this.setData({countryMeats:null,regionCounts:null,rows:[],hasResult:false,total:0,loading:true});this.syncOptions();}this.localize();if(this._pendingFilters){const filters=this._pendingFilters;this._pendingFilters=null;this.apply(filters);return;}if((this.data.filterTarget!==null||this.data.regionPending)&&this._loaded)return;if(!this._loaded){await this.load();}else{this.setData({loading:false,hasResult:true,rows:decorate(this.data.rows,this.data.section)});if(this._scroll)wx.pageScrollTo({scrollTop:this._scroll,duration:0});}},
 onPageScroll(e:any){this._scroll=e.scrollTop;},
 onReachBottom(){if(this.data.catalog&&!this.data.error)return this.more();},
 onHide(){this.saveView();
  const view=this._views[this.data.countryCatalog?this.data.countryMeat:this.data.section];
  if(this._navKey)saveNavigation(this._navKey,{views:this._views,historical:this.data.historical,countryMeat:this.data.countryMeat,countryMeats:this.data.countryMeats,regionCounts:this.data.regionCounts,countryCoverageVersion:this._countryCoverageVersion,countryName:this.data.countryName,contentVersion:this._loadedVersion,input:this.data.input,targetPage:this._targetPage,scope:this.data.scope,section:this.data.section,saved:this.data.saved,...(view?.rows===this.data.rows?{}:{rows:this.data.rows}),total:this.data.total,summary:this.data.summary,pageCount:this.data.pageCount,countries:this.data.countries,hasResult:this.data.hasResult,error:this.data.error,loaded:this._loaded&&!this.data.loading,retryAppend:this._retryAppend,scroll:this._scroll});},
 localize(patch:Record<string,any>={},resetInput=false){
  const data={...this.data,...patch};
  const lang=language();
  const labels=ui[lang];
  const scope=data.scope as Scope;
  const header=scope.axis==='meat'?meatLabel(scope.meat!,lang):(data.countries.find((x:any)=>x.country_code===scope.country)?.country_name||data.countryName||scope.country!);
  const countryOptions=[{value:'',label:labels.all},...data.countries.map((x:any)=>({value:x.country_code,label:(x.country_name||x.country_code)+(x.is_current?'':' · '+labels.historic)}))];
  const meatOptions=data.countryCatalog
   ?meats.filter(x=>data.countryMeats?.includes(x.registerType)).map(x=>({value:x.registerType,label:x[lang]}))
   :[{value:'',label:labels.all},...meats.map(x=>({value:x.registerType,label:x[lang]}))];
  title(header);
  this.syncOptions(resetInput,{...patch,zh:lang==='zh',labels,header,countryOptions,meatOptions,typeOptions:eventTypes.map(x=>({value:x,label:x?eventTypeLabel(x,lang):labels.all}))});
 },
 syncOptions(resetInput=true,patch:Record<string,any>={},rendered?:()=>void){const data={...this.data,...patch};const scope=data.scope as Scope;const options={...data.saved[data.section],...(scope.axis==='meat'?{meat:scope.meat}:{country:scope.country}),...(data.countryCatalog&&!data.historical?{meat:data.countryMeat}:{}),...(data.catalog&&!data.historical?(data.section==='categories'?{dimension:'ciq',sort:data.saved.categories.sort==='companies'?'companies':'code'}:{sort:data.saved.companies.sort??'events'}):{})};const tags=[];if(scope.axis==='meat'&&options.country)tags.push({key:'country',label:data.countries.find((x:any)=>x.country_code===options.country)?.country_name||options.country});if(scope.axis==='country'&&options.meat&&!data.countryCatalog)tags.push({key:'meat',label:meatLabel(options.meat,language())});if(options.eventType)tags.push({key:'eventType',label:eventTypeLabel(options.eventType,language())});this.setData({...patch,options,regionText:options.region?australiaRegionLabel(options.region,language()):'',...(resetInput?{input:options.search||''}:{}),tags,context:{scope,section:data.section,navKey:this._navKey}},rendered);},
 async loadCountryCoverage(ticket:number){
  const version=currentRelease()?.version;
  if(this.data.countryMeats!==null&&this._countryCoverageVersion===version)return;
  this.setData({countryMeats:null,meatOptions:[]});
  const directory=await allCountries({},!!version&&!this.data.cached);
  if(ticket!==this._ticket)return;
  const country=directory.data.find((row:any)=>row.country_code===this.data.scope.country);
  const countryMeats=meats.filter(item=>country?.is_current&&country.meats?.includes(item.registerType)).map(item=>item.registerType);
  const historical=country?.is_current===false;
  const current=this.data.countryMeat;
  const countryMeat=countryMeats.includes(current)?current:countryMeats[0]||'';
  this._countryCoverageVersion=directory.release.version;
  if(countryMeat!==current||historical!==this.data.historical){
    this._views={};this._scroll=0;this._targetPage=0;this._retryAppend=false;
    this.setData({saved:{...this.data.saved,companies:{...this.data.saved.companies,page:1}},rows:[],hasResult:false,total:0});
  }
  this.localize({historical,section:historical?'events':'companies',countries:directory.data,countryMeats,countryMeat,cached:directory.cached||this.data.cached});
 },
 async load(append:unknown=false,filterTarget?:boolean,regionFilters?:RegionFilters){
 append=append===true;const filtering=filterTarget!==undefined||!!regionFilters;
 this._retryRegion=undefined;
 this._retryAppend=append;const ticket=++this._ticket;
 this.setData({loading:true,error:'',filterError:false,filterTarget:filterTarget??null,regionPending:!!regionFilters});try{
 if(this.data.countryCatalog){
  const previousMeat=this.data.countryMeat;
  await this.loadCountryCoverage(ticket);
  if(ticket!==this._ticket)return;
  if(!this.data.historical&&!this.data.countryMeats?.length){
   this._loadedVersion=this._countryCoverageVersion;this._loaded=true;this._retryAppend=false;
   this.setData({hasResult:true,rows:[],total:0,pageCount:0});
   return;
  }
  if(previousMeat!==this.data.countryMeat)append=false;
 }
 const options={...this.data.options,...(this._targetPage?{page:this._targetPage}:{}),...(append?{page:this.data.options.page+1}:{}),
  ...(filterTarget!==undefined?{activeOnly:filterTarget||undefined}:{}),
  ...regionFilters,...(filtering?{page:1}:{})};
 const request={kind:this.data.section,...options,pageSize:30};
 type CompanyList = {rows:any[];total:number;regionCounts?:CompanyRegionCount[]};
 const cachedList=filtering?readCurrentQuery<CompanyList>(request):undefined;
 const savedList=options.country==='AUS'&&this.data.countryCatalog&&!cachedList?.data.regionCounts?undefined:cachedList;
 const sameSummary=savedList&&savedList.release.version===this._loadedVersion&&this.data.summary
  ?{data:this.data.summary,release:savedList.release,cached:false}:null;
 const [list,summary]=await Promise.all([savedList??query<CompanyList>(request),
  this.data.catalog?null:sameSummary??query<any>({kind:'scopeSummary',meat:options.meat,country:options.country})]);
 if(ticket!==this._ticket)return;if(summary&&list.release.version!==summary.release.version||this.data.countryCatalog&&list.release.version!==this._countryCoverageVersion)throw Error('VERSION_CHANGED');
 let listRows=list.data.rows;if(!append&&(this.data.section==='events'||this.data.catalog)&&options.page>1){const earlier=[];for(let page=1;page<options.page;page++){const r=await query<{rows:any[];total:number}>({kind:this.data.section,...options,page,pageSize:30});if(ticket!==this._ticket)return;if(r.release.version!==list.release.version)throw Error('VERSION_CHANGED');earlier.push(...r.data.rows);}listRows=[...earlier,...listRows];}
 if(append&&this._loadedVersion&&this._loadedVersion!==list.release.version){this._views={};this._targetPage=0;this.setData({saved:{...this.data.saved,[this.data.section]:{...this.data.saved[this.data.section],page:1}}});this.syncOptions();return this.load();}
 this._loadedVersion=list.release.version;this._loaded=true;this._retryAppend=false;this._targetPage=0;
 if(filtering){this._views={};this._scroll=0;}
 const saved={...this.data.saved,[this.data.section]:{...this.data.saved[this.data.section],page:options.page,
  ...(filterTarget!==undefined?{activeOnly:options.activeOnly}:{}),...regionFilters}};
 const rows=decorate(listRows,this.data.section).map(row=>this.data.catalog&&row.dimension==='ciq'&&/^\d{13}$/.test(row.code)
  ?{...row,hsText:'HS '+row.code.slice(0,10),ciqText:'CIQ '+row.code.slice(10)}
  :row);
 this.syncOptions(false,{saved,hasResult:true,...listPatch(rows,append?this.data.rows.length:0),total:list.data.total,
  pageCount:Math.ceil(list.data.total/30),regionCounts:list.data.regionCounts??null,summary:summary?.data??null,cached:list.cached||!!summary?.cached,
  ...(filtering?{loading:false,filterTarget:null,regionPending:false}:{})});
 if(!this.data.countryCatalog&&!this.data.countries.length){try{const countries=await allCountries({},!!currentRelease()&&!list.cached);if(ticket!==this._ticket)return;this.setData({countries:countries.data});this.localize();}catch{}}
 if(!append)wx.pageScrollTo({scrollTop:this._scroll,duration:0});
 }catch(e){if(ticket===this._ticket){
  this._retryRegion=regionFilters;
  this.setData(filtering?{filterError:true}:{error:errorText(e)});
 }}
 finally{if(ticket===this._ticket){this.setData({loading:false,filterTarget:null,regionPending:false});this.saveView();}}},
 saveView(){if(!this.data.hasResult||this.data.loading||this.data.error)return;this._views[this.data.countryCatalog?this.data.countryMeat:this.data.section]={page:this.data.options.page,rows:this.data.rows,total:this.data.total,pageCount:this.data.pageCount,summary:this.data.summary,regionCounts:this.data.regionCounts,cached:this.data.cached,input:this.data.input,scroll:this._scroll,version:this._loadedVersion};},
 async selectCountryMeat(event:WechatMiniprogram.TouchEvent){
  const meat=String(event.currentTarget.dataset.meat);
  if(!this.data.countryCatalog||meat===this.data.countryMeat||!this.data.countryMeats?.includes(meat))return;
  this.saveView();
  this._ticket++;
  this._targetPage=0;
  this._retryAppend=false;
  const view=this._views[meat];
  const valid=view&&view.version===(currentRelease()?.version||this._loadedVersion);
  this._scroll=valid?view.scroll:0;
  this._loaded=!!valid;
  if(valid)this._loadedVersion=view.version;
  const saved={...this.data.saved,companies:{...this.data.saved.companies,page:valid?view.page:1}};
  this.syncOptions(true,{countryMeat:meat,saved,error:'',filterTarget:null,regionPending:false,filterError:false,...this.viewState(valid?view:null,'companies')},valid?this.restoreScroll():undefined);
  if(!valid)await this.load();
 },
 section(e:WechatMiniprogram.TouchEvent){
  const next=e.currentTarget.dataset.section as Section;
  if(next===this.data.section||this.data.catalog&&next==='events')return;
  this.saveView();this._ticket++;this._targetPage=0;this._retryAppend=false;
  const view=this._views[next];
  const valid=view&&view.version===(currentRelease()?.version||this._loadedVersion);
  this._scroll=valid?view.scroll:0;
  this._loaded=!!valid;
  if(valid)this._loadedVersion=view.version;
  const saved=valid?{...this.data.saved,[next]:{...this.data.saved[next],page:view.page}}:this.data.saved;
  this.syncOptions(true,{section:next,saved,error:'',filterTarget:null,regionPending:false,filterError:false,...this.viewState(valid?view:null,next)},valid?this.restoreScroll():undefined);
  if(!valid)void this.load();
 },
 restoreScroll(){
  const ticket=this._ticket;
  const scrollTop=this._scroll;
  return ()=>{if(ticket===this._ticket)wx.pageScrollTo({scrollTop,duration:0});};
 },
 viewState(view:any,section:Section){
  if(!view)return {rows:[],total:0,regionCounts:null,summary:null,hasResult:false,loading:true};
  const {rows,total,pageCount,summary,regionCounts,cached}=view;
  return {rows:decorate(rows,section),total,pageCount,summary,regionCounts:regionCounts??null,cached,loading:false,hasResult:true};
 },
 input(e:any){this.setData({input:e.detail.value});},search(event?:{detail:{value:string}}){this.setOption({search:(event?.detail?.value??this.data.input).trim(),page:1});},clear(){this.setData({input:''});this.setOption({search:'',page:1});},
 toggleActiveOnly(){
  if(this.data.section!=='companies'||this.data.regionPending||(!this.data.hasResult&&this.data.loading&&this.data.filterTarget===null))return;
  if(this.data.filterTarget!==null){
    this._ticket++;
    this.setData({filterTarget:null,loading:false,filterError:false});
    return;
  }
  return this.load(false,!this.data.options.activeOnly);
 },
 clearRegion(){
  if(!this.data.options.region||this.data.regionPending)return;
  return this.load(false,undefined,{region:undefined,sort:this.data.options.sort});
 },
 retryCompanyFilter(){
  if(this._retryRegion)return this.load(false,undefined,this._retryRegion);
  return this.toggleActiveOnly();
 },
 setOption(patch:Partial<Options>){if(this.data.countryCatalog)this._views={};else delete this._views[this.data.section];this._loaded=false;this._targetPage=0;this._scroll=0;this.setData({saved:{...this.data.saved,[this.data.section]:{...this.data.saved[this.data.section],...patch}},rows:[],hasResult:false,total:0,loading:true,error:''});this.syncOptions();void this.load();wx.pageScrollTo({scrollTop:0,duration:0});},
 async more(){if(this.data.loading||this.data.rows.length>=this.data.total)return;await this.load(true);},async retry(){await this.load(this._retryAppend);},
 goPage(page:number){this._targetPage=page;this._scroll=0;return this.load();},prev(){if(!this.data.loading&&this.data.options.page>1)return this.goPage(this.data.options.page-1);},next(){if(!this.data.loading&&this.data.options.page*30<this.data.total)return this.goPage(this.data.options.page+1);},
 open(e:WechatMiniprogram.TouchEvent){const x=this.data.rows[Number(e.currentTarget.dataset.index)];wx.navigateTo({url:profileUrl(this.data.section==='companies'?'company':'category',x.company_key||x.categoryKey,this.data.context,this.data.options.country)});},
 openSearchPage(){
  const {section,options,zh,context}=this.data;
  if(section==='events')return;
  const {meat,country,dimension,sort,activeOnly,region}=options;
  const placeholder=section==='companies'?(zh?'企业名称或注册编号':'Company or registration no.'):(zh?'分类名称或编码':'Classification name or code');
  openSearch({request:{kind:section,meat,country,dimension,sort,region,activeOnly:activeOnly||undefined},placeholder,context});
 },
 openFilterPage(){
  if(this.data.regionPending||this.data.filterTarget!==null)return;
  const {scope,section,labels,options}=this.data;
  if(this.data.countryCatalog&&scope.country==='AUS'&&this.data.loading&&!this.data.hasResult)return;
  const key=scope.axis==='meat'?'country':'meat';
  const choices=key==='country'?this.data.countryOptions:this.data.meatOptions;
  const fields:FilterField[]=this.data.countryCatalog?[]:[{key,label:labels[key],choices}];
  if(this.data.countryCatalog&&scope.country==='AUS'&&this.data.regionCounts&&(this.data.regionCounts.length||options.region)){
    const counts=[...this.data.regionCounts] as CompanyRegionCount[];
    if(options.region&&!counts.some(item=>item.code===options.region))counts.push({code:options.region,count:0});
    counts.sort((a,b)=>Number(a.code==='unknown')-Number(b.code==='unknown')||b.count-a.count||a.code.localeCompare(b.code));
    fields.push({key:'region',label:labels.region,choices:[
      {value:'',label:labels.allRegions},
      ...counts.map(({code,count})=>({value:code,label:australiaRegionLabel(code,language())+' · '+count})),
    ]});
  }
  if(section==='events')fields.push({key:'eventType',label:labels.eventType,choices:this.data.typeOptions});
  if(section==='categories'&&!this.data.catalog)fields.push(
    {key:'dimension',label:labels.dimension,choices:[{value:'ciq',label:labels.products},{value:'hs',label:labels.hs}]},
    {key:'sort',label:labels.sort,choices:[{value:'',label:labels.code},{value:'companies',label:labels.companySort}]},
  );
  if(section==='categories'&&this.data.catalog)fields.push({
    key:'sort',label:labels.sort,choices:[
      {value:'code',label:this.data.zh?'HS 编码升序':'HS code, ascending'},
      {value:'companies',label:this.data.zh?'关联企业数降序':'Associated companies, descending'},
    ],
  });
  if(section==='companies'&&this.data.catalog)fields.push({
    key:'sort',label:labels.sort,choices:[
      {value:'events',label:this.data.zh?'最近事件优先':'Most recent event first'},
      {value:'name',label:this.data.zh?'企业名称 A–Z':'Company name A–Z'},
      {value:'companies',label:this.data.zh?'注册产品范围数降序':'Registered product scopes, descending'},
    ],
  });
  const defaults=Object.fromEntries(fields.map(field=>[field.key,field.key==='dimension'?'ciq':field.key==='sort'&&this.data.catalog?(section==='companies'?'events':'code'):'']));
  const values=Object.fromEntries(fields.map(field=>[field.key,options[field.key]??defaults[field.key]]));
  openFilters({fields,values,defaults},filters=>{this._pendingFilters=filters;},()=>{this._pendingFilters=null;});
 },
 apply(filters:FilterValues){const draft=filters as Partial<Options>;const scope=this.data.scope as Scope;
  if(this.data.countryCatalog&&scope.country==='AUS'&&this.data.hasResult){
    return this.load(false,undefined,{region:draft.region||undefined,sort:draft.sort||this.data.options.sort});
  }
  const range=this.data.countryCatalog?{}:scope.axis==='meat'?{country:draft.country||undefined}:{meat:draft.meat||undefined};const changed=Object.keys(range).some(key=>(this.data.options as any)[key] !== (range as any)[key]);if(changed||this.data.countryCatalog)this._views={};else delete this._views[this.data.section];this._targetPage=0;const saved=changed?changeScope(this.data.saved,range):{...this.data.saved};saved[this.data.section]={...saved[this.data.section],...draft,eventType:draft.eventType||undefined,sort:draft.sort||undefined,...range,page:1};this._scroll=0;this._loaded=false;this.setData({saved,rows:[],summary:null,hasResult:false,total:0,loading:true,error:''});this.syncOptions();void this.load();wx.pageScrollTo({scrollTop:0,duration:0});},
});
