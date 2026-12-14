import {registerPage,listPatch} from '../../lib/native-page';
import {query,readCurrentQuery} from '../../lib/client';
import {language,ui} from '../../lib/language';
import {allCountries,australiaRegionLabel,countryCatalogUrl,decorate,errorText,profileUrl,title} from '../../lib/presentation';
import type {SearchSetup} from '../../lib/query-pages';
import type {Result} from '../../lib/types';
import {productName,productCodeLabel} from '../../shared/product-classification';

const pageSize=30;
registerPage({
  data:{labels:ui.zh,placeholder:'',value:'',search:'',rows:[],total:0,loading:false,error:'',filterTarget:null as boolean|null,filterError:false,cached:false,ready:false,submitted:false},
  _setup:null as SearchSetup|null,
  _page:1,
  _revision:0,
  _version:'',
  _retryAppend:false,
  onLoad(){
    const labels=ui[language()];
    this.setData({labels,zh:language()==='zh'});
    title(labels.search);
    this.getOpenerEventChannel().on('setup',(setup:SearchSetup)=>{
      this._setup=setup;
      const {kind,activeOnly,region}=setup.request;
      this.setData({placeholder:setup.placeholder,ready:true,country:kind==='countries',companyList:kind==='companies'||kind==='categoryCompanies',
        activeOnly:!!activeOnly,regionText:region?australiaRegionLabel(region,language()):'',listMode:!!setup.listTitle,submitted:!!setup.listTitle});
      if(setup.listTitle){title(setup.listTitle);void this.load();}
    });
  },
  toggleActiveOnly(){
    if(!this._setup||!this.data.companyList)return;
    if(this.data.filterTarget!==null){
      this._revision++;
      this.setData({filterTarget:null,loading:false,filterError:false});
      return;
    }
    const activeOnly=!this.data.activeOnly;
    if(this.data.submitted){
      if(this.data.loading&&!this.data.rows.length)return;
      return this.load(false,activeOnly);
    }
    this._setup.request={...this._setup.request,activeOnly:activeOnly||undefined};
    this.setData({activeOnly,filterError:false});
  },
  input(event:{detail:{value:string}}){this.setData({value:event.detail.value});},
  submit(event:{detail:{value:string}}){
    if(!this._setup)return;
    const search=event.detail.value.trim();
    if(!search){this.clear();return;}
    if(search===this.data.search){
      this.setData({value:search});
      if(this.data.error&&!this.data.loading)return this.retry();
      return;
    }
    this.setData({search,value:search,rows:[],total:0,submitted:true,cached:false,loading:true,error:''});
    this._page=1;
    return this.load();
  },
  clear(){
    this._revision++;
    const listMode=!!this._setup?.listTitle;
    this._page=1;
    this.setData({value:'',search:'',rows:[],total:0,loading:listMode,error:'',cached:false,submitted:listMode,filterTarget:null,filterError:false});
    if(listMode)return this.load();
  },
  more(){if(!this.data.loading&&this.data.rows.length<this.data.total)return this.load(true);},
  onReachBottom(){if(!this.data.error)return this.more();},
  retry(){return this.load(this._retryAppend);},
  async load(append=false,filterTarget?:boolean){
    const setup=this._setup;
    if(!setup||!this.data.search&&!setup.listTitle)return;
    this._retryAppend=append;
    const revision=++this._revision;
    const page=append?this._page+1:1;
    const search=this.data.search;
    const filtering=filterTarget!==undefined;
    this.setData({loading:true,error:'',filterError:false,filterTarget:filterTarget??null});
    try{
      const request=setup.request;
      if(request.kind==='countries'){
        const result=await allCountries({history:setup.history,sort:setup.sort});
        const term=search.toLowerCase();
        const rows=result.data.filter(row=>(row.country_name+' '+row.country_code).toLowerCase().includes(term));
        if(revision===this._revision)this.setData({rows:decorate(rows,'countries').map(row=>({...row,resultKey:row.country_code})),total:rows.length,cached:result.cached});
      }else{
        const listRequest={...request,search:search||undefined,page,pageSize,...(filtering?{activeOnly:filterTarget||undefined}:{})};
        const savedList=filtering?readCurrentQuery<{rows:any[];total:number}>(listRequest):undefined;
        const result:Result<{rows:any[];total:number}>=request.kind==='categoryProducts'
          ? await this.categoryProducts(setup,search,page)
          : savedList??await query<{rows:any[];total:number}>(listRequest);
        if(revision!==this._revision)return;
        if(append&&result.release.version!==this._version)return this.load();
        this._version=result.release.version;
        this._page=page;
        const rows=request.kind==='companyScopes'?result.data.rows.map(row=>{
          const code=row.hs_code+row.ciq_code;
          return {...row,nameText:productName(row.ciq_code_name||row.hs_code_name||'',language()),codeText:productCodeLabel(code),
            categoryKey:'ciq|'+request.meat+'|'+code};
        }):decorate(result.data.rows,request.kind);
        if(filtering)this._setup.request={...request,activeOnly:filterTarget||undefined};
        this.setData({...listPatch(rows.map(row=>({...row,resultKey:row.categoryKey||row.company_key})),append?this.data.rows.length:0),
          total:result.data.total,cached:result.cached,...(filtering?{activeOnly:filterTarget,loading:false,filterTarget:null}:{})});
      }
    }catch(error){
      if(revision===this._revision)this.setData(filtering?{filterError:true}:{error:errorText(error)});
    }finally{
      if(revision===this._revision)this.setData({loading:false,filterTarget:null});
    }
  },
  async categoryProducts(setup:SearchSetup,search:string,page:number){
    const result=await query<any[]|{rows:any[];total:number}>({...setup.request,search:search||undefined,page,pageSize});
    if(!Array.isArray(result.data))return {...result,data:result.data};
    const term=search.toLowerCase();
    const matches=result.data.filter(row=>[row.name,row.code,row.code?.slice(0,10),row.code?.slice(10)].join(' ').toLowerCase().includes(term));
    return {...result,data:{rows:matches.slice((page-1)*pageSize,page*pageSize),total:matches.length}};
  },
  open(event:WechatMiniprogram.TouchEvent){
    const setup=this._setup;
    const row=this.data.rows[Number(event.currentTarget.dataset.index)];
    if(!setup||!row)return;
    const {kind,country}=setup.request;
    const url=kind==='countries'?countryCatalogUrl(row.country_code,row.country_name,row.meats?.[0])
      :row.categoryKey?profileUrl('category',row.categoryKey,setup.context,country)
      :profileUrl('company',row.company_key,setup.context,country);
    wx.navigateTo({url});
  },
});
