export function serializable<T>(value:T):T{return JSON.parse(JSON.stringify(value));}
// WeChat accepts array paths, so appending a page need not resend earlier rows.
export function listPatch(rows:unknown[],offset=0){
  return offset ? Object.fromEntries(rows.map((row,index)=>['rows['+(offset+index)+']',row])) : {rows};
}
function fontScale(){try{const info=wx.getAppBaseInfo?.();const scale=info?.fontSizeScaleFactor;if(Number.isFinite(scale)&&scale>0&&scale!==1)return scale;const size=info?.fontSizeSetting;return Number.isFinite(size)&&size>0?size/16:1;}catch{return 1;}}
const packagedCover='/assets/share/home-cover.jpg';
let simulatorCover:string|undefined;

function shareCover(){
  if(wx.getDeviceInfo?.()?.platform!=='devtools')return packagedCover;
  if(simulatorCover)return simulatorCover;
  // The developer tools share preview cannot render the packaged path directly.
  try{
    const path=wx.env.USER_DATA_PATH+'/crmma-home-share.jpg';
    wx.getFileSystemManager().copyFileSync(packagedCover,path);
    simulatorCover=path;
    return path;
  }catch{return packagedCover;}
}

function shareHome():WechatMiniprogram.Page.ICustomShareContent {
  return {
    title:'中国进口红肉准入｜查名录，看每周变化',
    path:'/pages/weekly/index',
    imageUrl:shareCover(),
  };
}

export function registerPage(options:any,{share=true}:{share?:boolean}={}){
  if(share&&!options.onShareAppMessage)options.onShareAppMessage=shareHome;
  const shareMessage=options.onShareAppMessage;
  if(shareMessage)options.onShareAppMessage=function(...args:any[]){
    const content=shareMessage.apply(this,args);
    return {...content,title:'[演示 Demo] '+content.title};
  };
  const show=options.onShow;
  options.onShow=function(...args:any[]){
    const scale=fontScale();
    if(this.data.fontScale!==scale)this.setData({fontScale:scale});
    if(show)return show.apply(this,args);
  };
  const original=options.onLoad;
  options.onLoad=function(...args:any[]){
    const send=this.setData.bind(this);
    this.setData=(value:object,callback?:()=>void)=>send(serializable(value),callback);
    this.setData({fontScale:fontScale()});
    if(original)return original.apply(this,args);
  };
  Page(options);
}
