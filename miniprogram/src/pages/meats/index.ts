import {registerPage} from '../../lib/native-page';
import {query,checkVersion,currentRelease} from '../../lib/client';
import {language,ui} from '../../lib/language';
import {meats,formatWeek} from '../../shared/domain';
import {browseUrl,errorText,title} from '../../lib/presentation';

type MarketRow={register_type:string;week_id?:string;latest_week_id?:string};
function marketRows(rows:MarketRow[]){
  const lang=language();
  return meats.map(meat=>{
    const row=rows.find(item=>item.register_type===meat.registerType);
    const week=row?.week_id||row?.latest_week_id;
    return {...row,register_type:meat.registerType,name:meat[lang],
      weekText:week?formatWeek(week,lang):''};
  });
}

registerPage({
  data:{labels:ui.zh,zh:true,rows:[],loading:false,error:'',cached:false},
  _version:'',
  async onShow(){
    const lang=language();
    this.setData({labels:ui[lang],zh:lang==='zh'});
    title(ui[lang].meat);
    if(this._version){
      const check=await checkVersion();
      this.setData({cached:!check.ok});
    }
    if(!this._version||currentRelease()?.version!==this._version)await this.load();
    else this.setData({rows:marketRows(this.data.rows)});
  },
  async load(){
    this.setData({loading:true,error:''});
    try{
      const result=await query<MarketRow[]>({kind:'overview'});
      this._version=result.release.version;
      this.setData({rows:marketRows(result.data),cached:result.cached});
    }catch(e){this.setData({error:errorText(e)});}
    finally{this.setData({loading:false});}
  },
  open(e:WechatMiniprogram.TouchEvent){
    wx.navigateTo({url:browseUrl({axis:'meat',meat:e.currentTarget.dataset.meat},'categories')+'&catalog=1'});
  },
});
