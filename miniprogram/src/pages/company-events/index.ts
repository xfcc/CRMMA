import {registerPage,listPatch} from '../../lib/native-page';
import {query} from '../../lib/client';
import {language,ui} from '../../lib/language';
import {errorText,title} from '../../lib/presentation';
import type {MarketEvent} from '../../shared/data';

const pageSize=30;
type History={rows:MarketEvent[];total:number};

registerPage({
  data:{zh:true,labels:ui.zh,name:'',rows:[],total:0,loading:true,error:'',cached:false,ready:false},
  _key:'',
  _country:'',
  _page:0,
  _version:'',
  _unloaded:false,
  _pending:false,

  onLoad(params:Record<string,string>){
    const lang=language();
    const zh=lang==='zh';
    this.setData({zh,labels:ui[lang]});
    title(zh?'全部动态':'Company history');
    try{
      const key=decodeURIComponent(params.key||'');
      if(!/^[A-Z]{3}\|010[123]\|.+$/.test(key))throw Error('INVALID_ID');
      this._key=key;
      this._country=params.country||'';
      this.setData({name:params.name?decodeURIComponent(params.name):'',ready:true});
    }catch{
      this.setData({loading:false,error:zh?'详情标识无效':'Invalid profile identity'});
    }
  },

  onShow(){if(this._key&&!this._page&&!this.data.error)return this.load();},
  onUnload(){this._unloaded=true;},
  onReachBottom(){if(!this.data.error)return this.more();},
  more(){
    if(this._page&&this.data.rows.length<this.data.total)return this.load();
  },
  retry(){return this.load();},

  async load(){
    if(!this._key||this._pending)return;
    this._pending=true;
    this.setData({loading:true,error:''});
    let page=this._page+1;
    const request={kind:'companyEvents',key:this._key,country:this._country||undefined,pageSize};
    try{
      let result=await query<History>({...request,page});
      if(this._unloaded)return;
      if(this._page&&result.release.version!==this._version){
        page=1;
        result=await query<History>({...request,page});
        if(this._unloaded)return;
      }
      this._page=page;
      this._version=result.release.version;
      this.setData({
        ...listPatch(result.data.rows,page===1?0:this.data.rows.length),
        total:result.data.total,
        cached:result.cached,
      });
    }catch(error){
      if(!this._unloaded)this.setData({error:errorText(error)});
    }finally{
      this._pending=false;
      if(!this._unloaded)this.setData({loading:false});
    }
  },
});
