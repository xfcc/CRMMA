import {language,ui} from '../../lib/language';
Component({properties:{loading:Boolean,error:String,cached:Boolean,empty:Boolean,emptyText:String,retryable:{type:Boolean,value:true}},data:{labels:ui.zh},lifetimes:{attached(){this.setData({labels:ui[language()]});}},pageLifetimes:{show(){this.setData({labels:ui[language()]});}},methods:{retry(){this.triggerEvent('retry');}}});
