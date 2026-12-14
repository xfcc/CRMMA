import {registerPage} from '../../lib/native-page';
import {language} from '../../lib/language';

registerPage({
  data:{zh:true,redirectFailed:false},
  onLoad(){this.openGuide();},
  openGuide(){
    this.setData({zh:language()==='zh',redirectFailed:false});
    wx.redirectTo({
      url:'/pages/guide/index',
      fail:()=>this.setData({redirectFailed:true}),
    });
  },
});
