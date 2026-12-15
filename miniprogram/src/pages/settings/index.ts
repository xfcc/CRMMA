import {registerPage} from '../../lib/native-page';
import {language,setLanguage} from '../../lib/language';
import {title} from '../../lib/presentation';

registerPage({
  data:{zh:true,selected:'zh',version:'',languages:[{code:'zh',name:'简体中文'},{code:'en',name:'English'}]},
  onShow(){
    const selected=language();
    const version=wx.getAccountInfoSync?.().miniProgram.version || '';
    this.setData({zh:selected==='zh',selected,version});
    title(selected==='zh'?'设置':'Settings');
  },
  change(event:WechatMiniprogram.RadioGroupChange){
    setLanguage(event.detail.value==='en'?'en':'zh');
    this.onShow();
  },
});
