import {openSearch,openFilters} from '../../lib/query-pages';
import {checkVersion,currentRelease} from '../../lib/client';
import type {FilterValues} from '../../lib/query-pages';
import {registerPage} from '../../lib/native-page';
import {allCountries,decorate,countryCatalogUrl,errorText,title} from '../../lib/presentation';import {language,ui} from '../../lib/language';import {savedNavigation,saveNavigation} from '../../lib/state';
const alpha2ByCountry:Partial<Record<string,string>>={
  ARG:'AR', AUS:'AU', AUT:'AT', BEL:'BE', BLR:'BY', BOL:'BO', BRA:'BR',
  CAN:'CA', CHE:'CH', CHL:'CL', COL:'CO', CRI:'CR', DNK:'DK', ESP:'ES',
  FIN:'FI', FRA:'FR', GBR:'GB', HUN:'HU', IRL:'IE', ISL:'IS', ITA:'IT',
  KAZ:'KZ', LTU:'LT', LVA:'LV', MDG:'MG', MEX:'MX', MNG:'MN', NAM:'NA',
  NIC:'NI', NLD:'NL', NZL:'NZ', PAK:'PK', PAN:'PA', POL:'PL', PRT:'PT',
  RUS:'RU', SRB:'RS', UKR:'UA', URY:'UY', USA:'US', ZAF:'ZA',
};
function countryFlag(countryCode:string){
  const alpha2=alpha2ByCountry[countryCode];
  return typeof alpha2==='string'?String.fromCodePoint(...Array.from(alpha2,letter=>0x1f1e6+letter.charCodeAt(0)-65)):'';
}
registerPage({data:{zh:true,labels:ui.zh,rows:[],allRows:[],search:'',input:'',sort:'companies',history:false,loading:true,error:'',cached:false},_scroll:0,_version:'',_restoreScroll:false,_pendingFilters:null as FilterValues|null,onLoad(){const s=savedNavigation('countries');if(s){this.setData(s);this._scroll=s.scroll||0;this._restoreScroll=!!this._scroll;}},async onShow(){this.setData({zh:language()==='zh',labels:ui[language()]});title(ui[language()].country);const filters=this._pendingFilters;
 if(filters){this._pendingFilters=null;this._scroll=0;this._restoreScroll=false;this.setData({sort:filters.sort,history:filters.history,search:'',input:''});wx.pageScrollTo({scrollTop:0,duration:0});}
 if(this._version){const check=await checkVersion();this.setData({cached:!check.ok});}
 if(!this._version||currentRelease()?.version!==this._version)await this.load();else this.filter();
 if(this._restoreScroll){this._restoreScroll=false;wx.pageScrollTo({scrollTop:this._scroll,duration:0});}},onPageScroll(e:any){this._scroll=e.scrollTop;},onHide(){saveNavigation('countries',{search:this.data.search,input:this.data.input,sort:this.data.sort,history:this.data.history,scroll:this._scroll});},async load(){this.setData({loading:true,error:''});try{const result=await allCountries();this._version=result.release.version;this.setData({allRows:result.data,cached:result.cached});this.filter();}catch(e){this.setData({error:errorText(e)});}finally{this.setData({loading:false});}},filter(){const q=this.data.search.trim().toLowerCase();const rows=this.data.allRows.filter((x:any)=>(this.data.history||x.is_current)&&(!q||(x.country_name+' '+x.country_code).toLowerCase().includes(q)));rows.sort((a:any,b:any)=>{
  const order=this.data.sort==='events'?b.recent_event_count-a.recent_event_count:this.data.sort==='country'?(a.country_name||a.country_code).localeCompare(b.country_name||b.country_code,'en'):b.company_count-a.company_count;
  return order||a.country_code.localeCompare(b.country_code,'en');
 });this.setData({rows:decorate(rows,'countries').map(row=>({
    ...row,flagEmoji:countryFlag(row.country_code),
  }))});},input(e:any){this.setData({input:e.detail.value});},search(event?:{detail:{value:string}}){const value=(event?.detail?.value??this.data.input).trim();this.setData({search:value,input:value});this.filter();wx.pageScrollTo({scrollTop:0,duration:0});},clear(){this.setData({input:'',search:''});this.filter();},openSearchPage(){const {zh,history,sort}=this.data;openSearch({request:{kind:'countries'},placeholder:zh?'国家／地区或代码':'Country or code',history,sort});},
 openFilterPage(){
  const {labels,zh,sort,history}=this.data;
  openFilters({fields:[
    {key:'sort',label:labels.sort,choices:[
      {value:'companies',label:labels.companySort},{value:'events',label:zh?'近五周变动从多到少':'Five-week events'},{value:'country',label:zh?'按名称':'By name'},
    ]},{key:'history',label:labels.history},
  ],values:{sort,history},defaults:{sort:'companies',history:false}},values=>{
    this._pendingFilters=values;
  },()=>{this._pendingFilters=null;});
 },open(e:WechatMiniprogram.TouchEvent){const {country,name}=e.currentTarget.dataset;
  const row=this.data.rows.find((item:any)=>item.country_code===country);
  wx.navigateTo({url:countryCatalogUrl(country,name,row?.meats?.[0])});},noop(){}});
