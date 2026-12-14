import {detailShareData,renderDetailCover} from '../../lib/detail-share';
import {openSearch} from '../../lib/query-pages';
import {registerPage} from '../../lib/native-page';
import {query,checkVersion,currentRelease} from '../../lib/client';import {language,ui} from '../../lib/language';import {meatLabel,formatWeek} from '../../shared/domain';import {categoryEvent,productName,productCodeLabel} from '../../shared/product-classification';import {decorate,profileUrl,browseUrl,countryCatalogUrl,errorText,title} from '../../lib/presentation';import type {MarketEvent} from '../../shared/data';
const previewSize=3;
function productEvent(event:MarketEvent,dimension:'hs'|'ciq',code:string){
  const scoped=categoryEvent(event,dimension,code);
  const profile_changes=event.profile_changes.filter(({product})=>product&&(dimension==='hs'?product.hsCode===code:product.hsCode+product.ciqCode===code));
  return {...scoped,profile_changes,event_types:[...new Set([...scoped.event_types,...profile_changes.flatMap(change=>change.changeType?[change.changeType]:[])])]};
}

registerPage({
 data:{zh:true,labels:ui.zh,kind:'company',key:'',country:'',context:{},hasPreviousPage:false,profile:null,eventWeek:'',eventWeekText:'',loading:true,error:'',cached:false,events:[],eventPage:1,eventTotal:0,eventError:'',eventLoading:false,applications:[],applicationLoading:false,applicationError:'',names:[],related:[],relatedTotal:0,relatedError:'',relatedLoading:false,namesError:'',namesLoading:false,productsError:'',productsLoading:false,products:[],productsTotal:0,globalText:''},_ticket:0,_loaded:false,_scroll:0,_version:'',_eventTicket:0,_retryEventAppend:false,_jumpToEvent:false,
 _share:null as {fingerprint:string;image?:string;pending:Promise<string|undefined>}|null,
 prepareShare(){
  const {share,cover}=detailShareData(this.data);
  if(!cover||!wx.createOffscreenCanvas)return {share};
  const fingerprint=JSON.stringify({path:share.path,cover});
  if(this._share?.fingerprint!==fingerprint){
   const prepared:{fingerprint:string;image?:string;pending:Promise<string|undefined>}={
    fingerprint,pending:renderDetailCover(cover).then(image=>{prepared.image=image;return image;}).catch(()=>{if(this._share===prepared)this._share=null;return undefined;}),
   };
   this._share=prepared;
  }
  return {share,prepared:this._share};
 },
 onShareAppMessage(){
  const {share,prepared}=this.prepareShare();
  if(!prepared)return share;
  if(prepared.image)return {...share,imageUrl:prepared.image};
  return {...share,promise:prepared.pending.then((image:string|undefined)=>image?{...share,imageUrl:image}:share)};
 },
 onLoad(params:Record<string,string>){this.setData({hasPreviousPage:typeof getCurrentPages==='function'&&getCurrentPages().length>1});try{const key=decodeURIComponent(params.key||'');const kind=params.kind==='category'?'category':'company';const context=params.context?JSON.parse(decodeURIComponent(params.context)):{};if(kind==='company'&&!/^[A-Z]{3}\|010[123]\|.+$/.test(key)||kind==='category'&&!/^(ciq\|010[123]\|\d{13}|hs\|010[123]\|\d{10})$/.test(key))throw Error('INVALID_ID');const eventWeek=kind==='company'&&/^\d{4}-W\d{2}$/.test(params.eventWeek||'')?params.eventWeek:'';this._jumpToEvent=!!eventWeek;this.setData({key,kind,country:params.country||'',context,eventWeek});}catch{wx.hideShareMenu?.({menus:['shareAppMessage']});this.setData({loading:false,error:language()==='zh'?'详情标识无效':'Invalid profile identity'});}},
 async onShow(){if(!this.data.key)return;const check=await checkVersion();this.setData({cached:!check.ok});const release=currentRelease();if(this._version&&release&&this._version!==release.version)this._loaded=false;this.setData({zh:language()==='zh',labels:ui[language()]});if(!this._loaded)await this.load();else{this.present();if(this._scroll)wx.pageScrollTo({scrollTop:this._scroll,duration:0});}},onPageScroll(e:any){this._scroll=e.scrollTop;if(e.scrollTop>0)this._jumpToEvent=false;},
 async load(){const ticket=++this._ticket;this._eventTicket++;this.setData({eventLoading:false,profile:null,eventError:'',applicationError:'',applicationLoading:this.data.kind==='company',relatedLoading:this.data.kind==='category',namesLoading:this.data.kind==='category',productsLoading:false,namesError:'',productsError:'',loading:true,error:'',events:[],eventPage:1,eventTotal:0,related:[],relatedTotal:0,applications:[],names:[],products:[],productsTotal:0,relatedError:''});try{const r=await query<any>({kind:this.data.kind==='company'?'companyProfile':'categorySummary',key:this.data.key,...(this.data.kind==='category'&&this.data.country?{country:this.data.country}:{})});if(ticket!==this._ticket)return;this._version=r.release.version;this._loaded=true;this.setData({profile:r.data,cached:r.cached,loading:false});if(r.data){this.present();await Promise.all([this.events(),this.data.kind==='company'?this.applications():this.categoryDetails()]);}}catch(e){if(ticket===this._ticket)this.setData({error:errorText(e)});}finally{if(ticket===this._ticket)this.setData({loading:false});}},
 present(){const p=this.data.profile;if(!p)return;const lang=language();this.setData({eventWeekText:this.data.eventWeek?formatWeek(this.data.eventWeek,lang):'',profile:{...p,nameText:this.data.kind==='category'?productName(p.name||'',lang):p.enterprise_name||p.reg_co,meatText:meatLabel(p.register_type,lang),codeText:p.dimension==='ciq'?productCodeLabel(p.code):'HS '+p.code,...(this.data.kind==='category'?{hsCode:p.code.slice(0,10),ciqCode:p.dimension==='ciq'?p.code.slice(10):''}:{}),firstText:formatWeek(p.first_seen_week_id,lang),lastText:formatWeek(p.last_seen_week_id,lang)},events:this.data.events.map((e:any)=>this.data.kind==='category'?productEvent(e,p.dimension,p.code):e),related:decorate(this.data.related,'companies'),products:this.data.products.map((x:any)=>({...x,nameText:productName(x.name,lang),codeText:productCodeLabel(x.code)}))});this.prepareShare();title(this.data.kind==='company'?(lang==='zh'?'企业详情':'Company details'):(p.dimension==='hs'?(lang==='zh'?'商品类别详情':'HS category details'):(lang==='zh'?'产品详情':'Product details')));},
 async events(more:unknown=false){if(this.data.eventLoading)return;const generation=this._ticket;const sequence=++this._eventTicket;const country=this.data.country;const append=more===true;this._retryEventAppend=append;const next=append?this.data.eventPage+1:1;this.setData({eventLoading:true,eventError:''});try{const request={kind:this.data.kind==='company'?'companyEvents':'categoryEvents',key:this.data.key,country:country||undefined,page:next,pageSize:this.data.kind==='company'&&!this.data.eventWeek?previewSize:30};const week=this.data.eventWeek;let r=await query<{rows:any[];total:number}>(request);if(week){let matching=r.data.rows.filter(event=>event.week_id===week);let page=next;let cached=r.cached;while(!matching.length&&page*request.pageSize<r.data.total&&r.release.version===this._version){if(generation!==this._ticket||sequence!==this._eventTicket)return;r=await query({...request,page:++page});matching=r.data.rows.filter(event=>event.week_id===week);cached=cached||r.cached;}r={...r,cached,data:{rows:matching,total:matching.length}};}if(generation!==this._ticket||sequence!==this._eventTicket)return;if(r.release.version!==this._version)throw Error('VERSION_CHANGED');const p=this.data.profile;const isProduct=this.data.kind==='category';
 const rows=isProduct?r.data.rows.map(e=>productEvent(e,p.dimension,p.code)):r.data.rows;
 const events=append?[...this.data.events,...rows]:rows;
 events.sort((a,b)=>(b.week_id||'').localeCompare(a.week_id||''));
 this.setData({eventWeek:week,eventWeekText:week?formatWeek(week,language()):'',events,eventPage:next,eventTotal:r.data.total,cached:this.data.cached||r.cached},()=>{
  if(generation!==this._ticket||sequence!==this._eventTicket||!this._jumpToEvent)return;
  this._jumpToEvent=false;
  if(!this._scroll)wx.pageScrollTo({selector:'#profile-events',duration:0});
 });}catch(e){if(generation===this._ticket&&sequence===this._eventTicket)this.setData({eventError:errorText(e)});}finally{if(generation===this._ticket&&sequence===this._eventTicket)this.setData({eventLoading:false});}},
 openCompanyEvents(){
  const {key,country,profile}=this.data;
  const url='/pages/company-events/index?key='+encodeURIComponent(key)+(country?'&country='+encodeURIComponent(country):'')+'&name='+encodeURIComponent(profile.nameText);
  wx.navigateTo({url});
 },
 moreEvents(){return this.events(true);},retryEvents(){return this.events(this._retryEventAppend);},
 async applications(){const generation=this._ticket;this.setData({applicationError:'',applicationLoading:true});try{const r=await query<any[]>({kind:'companyRegistrations',key:this.data.key});if(generation!==this._ticket)return;if(r.release.version!==this._version)throw Error('VERSION_CHANGED');this.setData({applications:r.data.map(x=>({...x,rows:[],total:x.scope_count,loading:false,previewPending:x.scope_count>0,error:''})),cached:this.data.cached||r.cached});for(let index=0;index<r.data.length&&generation===this._ticket;index+=3){
    await Promise.all(r.data.slice(index,index+3).map((item,offset)=>item.scope_count>0?this.scopes(index+offset):undefined));
   }}catch(e){if(generation===this._ticket)this.setData({applicationError:errorText(e)});}finally{if(generation===this._ticket)this.setData({applicationLoading:false});}},
 async scopes(index:number){
  const generation=this._ticket;
  const item=this.data.applications[index];
  if(!item||item.loading)return;
  const update=(patch:object)=>{
    const applications=[...this.data.applications];
    if(generation!==this._ticket||applications[index]?.app_seq_no!==item.app_seq_no)return;
    applications[index]={...applications[index],...patch};
    this.setData({applications});
  };
  update({loading:true,error:''});
  try{
    const result=await query<{rows:any[];total:number}>({kind:'companyScopes',key:this.data.key,appSeqNo:item.app_seq_no,page:1,pageSize:previewSize});
    if(generation!==this._ticket)return;
    if(result.release.version!==this._version)throw Error('VERSION_CHANGED');
    update({rows:result.data.rows.map(row=>({...row,nameText:productName(row.ciq_code_name||row.hs_code_name||'',language())})),total:result.data.total});
    this.setData({cached:this.data.cached||result.cached});
  }catch(error){update({error:errorText(error)});}
  finally{update({loading:false,previewPending:false});}
 },
 retryScopes(event:WechatMiniprogram.TouchEvent){return this.scopes(Number(event.currentTarget.dataset.index));},
 async categoryDetails(){await Promise.all([this.loadNames(),this.related(),...(this.data.profile?.dimension==='hs'?[this.loadProducts()]:[])]);},
 async loadNames(){const generation=this._ticket;this.setData({namesLoading:true,namesError:''});try{const r=await query<any[]>({kind:'categoryNames',key:this.data.key,country:this.data.country||undefined});if(generation!==this._ticket)return;if(r.release.version!==this._version)throw Error('VERSION_CHANGED');this.setData({names:r.data,cached:this.data.cached||r.cached});}catch(e){if(generation===this._ticket)this.setData({namesError:errorText(e)});}finally{if(generation===this._ticket)this.setData({namesLoading:false});}},
 async related(){
  const generation=this._ticket;
  this.setData({relatedLoading:true,relatedError:''});
  try{
    const result=await query<{rows:any[];total:number}>({kind:'categoryCompanies',key:this.data.key,country:this.data.country||undefined,page:1,pageSize:previewSize});
    if(generation!==this._ticket)return;
    if(result.release.version!==this._version)throw Error('VERSION_CHANGED');
    this.setData({related:decorate(result.data.rows,'companies'),relatedTotal:result.data.total,cached:this.data.cached||result.cached});
  }catch(error){if(generation===this._ticket)this.setData({relatedError:errorText(error)});}
  finally{if(generation===this._ticket)this.setData({relatedLoading:false});}
 },
 async loadProducts(){const generation=this._ticket;this.setData({productsLoading:true,productsError:''});try{const p=this.data.profile;const r=await query<any[]|{rows:any[];total:number}>({kind:'categoryProducts',page:1,pageSize:previewSize,meat:p.register_type,hs:p.code,country:this.data.country||undefined});if(generation!==this._ticket)return;if(r.release.version!==this._version)throw Error('VERSION_CHANGED');const products=Array.isArray(r.data)?{rows:r.data.slice(0,previewSize),total:r.data.length}:r.data;this.setData({products:products.rows,productsTotal:products.total,cached:this.data.cached||r.cached});this.present();}catch(e){if(generation===this._ticket)this.setData({productsError:errorText(e)});}finally{if(generation===this._ticket)this.setData({productsLoading:false});}},
 openCompanyList(){
  const {key,country,context,zh}=this.data;
  openSearch({request:{kind:'categoryCompanies',key,country:country||undefined},placeholder:zh?'企业名称或注册编号':'Company or registration no.',listTitle:zh?'关联企业':'Associated companies',context});
 },
 openProductList(event:WechatMiniprogram.TouchEvent){
  const {kind,key,country,context,zh,profile}=this.data;
  const request=kind==='company'
    ? {kind:'companyScopes',key,appSeqNo:String(event.currentTarget.dataset.application),meat:profile.register_type,country:profile.country_code}
    : {kind:'categoryProducts',hs:profile.code,meat:profile.register_type,country:country||undefined};
  openSearch({request,placeholder:zh?'产品名称或 HS、CIQ 编码':'Product name or HS / CIQ code',listTitle:zh?'关联产品':'Associated products',context});
 },
 openCompany(e:WechatMiniprogram.TouchEvent){wx.navigateTo({url:profileUrl('company',e.currentTarget.dataset.key,this.data.context,this.data.country)});},openProduct(e:WechatMiniprogram.TouchEvent){const d=e.currentTarget.dataset;const key=d.key||'ciq|'+this.data.profile.register_type+'|'+d.hs+d.ciq;wx.navigateTo({url:profileUrl('category',key,this.data.context,this.data.country)});},openHS(){const p=this.data.profile;wx.navigateTo({url:profileUrl('category','hs|'+p.register_type+'|'+p.code.slice(0,10),this.data.context,this.data.country)});},global(){this.setData({country:''});this._loaded=false;return this.load();},back(){if(getCurrentPages().length>1)wx.navigateBack();else{const {country,context,profile,kind}=this.data;const meat=profile?.register_type||'0101';const scopedCountry=context.scope?.axis==='country'?context.scope.country:country;
  const url=scopedCountry&&kind==='company'?countryCatalogUrl(scopedCountry,profile.country_name,meat):browseUrl({axis:'meat',meat},kind==='company'?'companies':'categories')+'&catalog=1';
  wx.redirectTo({url:url+'&resume=0'});}}
},{share:false});
