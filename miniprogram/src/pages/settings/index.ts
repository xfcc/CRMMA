import {registerPage} from '../../lib/native-page';
import {language,setLanguage} from '../../lib/language';
import {title} from '../../lib/presentation';

registerPage({
  data:{zh:true,selected:'zh'},
  onShow(){
    const selected=language();
    this.setData({zh:selected==='zh',selected});
    title(selected==='zh'?'设置':'Settings');
  },
  change(event:WechatMiniprogram.RadioGroupChange){
    setLanguage(event.detail.value==='en'?'en':'zh');
    this.onShow();
  },
});
