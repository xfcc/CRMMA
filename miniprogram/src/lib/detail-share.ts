import {language} from './language';
import {profileUrl} from './presentation';

const WIDTH=800;
const HEIGHT=640;
const MARGIN=56;
const INNER=WIDTH-2*MARGIN;
const PAPER='#FCF8F8';
const INK='#27272A';
const RED='#7F1D1D';
const MUTED='#66595A';
const LINE='#E5CDCD';
const BACKDROP='/assets/share/detail-cover-base.jpg';

type SharePage = WechatMiniprogram.Page.ICustomShareContent;
type Profile = {
  nameText?:string;
  codeText?:string;
  meatText?:string;
  hsCode?:string;
  ciqCode?:string;
  dimension?:'hs'|'ciq';
  country_name?:string;
  country_code?:string;
  reg_co?:string;
  status_name?:string;
  captured_at?:string;
  is_current?:boolean;
};
type Detail = {kind:'company'|'category';key:string;country:string;profile:Profile|null};
type Cover = {name:string;type:string;scope:string;fields:{label:string;value:string}[];note:string};
type ShareCanvas = WechatMiniprogram.OffscreenCanvas;
type Ink = {
  fillStyle:string;
  font:string;
  textBaseline:string;
  fillRect(x:number,y:number,width:number,height:number):void;
  fillText(text:string,x:number,y:number,maxWidth?:number):void;
  measureText(text:string):{width:number};
  drawImage(image:WechatMiniprogram.Image,x:number,y:number,width:number,height:number):void;
};

function dataDay(value:string|undefined){
  if(!value)return '';
  const time=Date.parse(value);
  return Number.isFinite(time)?new Date(time+8*60*60*1000).toISOString().slice(0,10):'';
}

export function detailShareData(detail:Detail){
  const {kind,key,country,profile}=detail;
  const zh=language()==='zh';
  const company=kind==='company';
  const name=profile?.nameText||profile?.reg_co||profile?.codeText||'';
  const type=company
    ? (zh?'企业详情':'Company details')
    : profile?.dimension==='hs'?(zh?'商品类别详情':'HS category details'):(zh?'产品详情':'Product details');
  const subject=company?(zh?((profile?.meatText||'')+'注册状态'):((profile?.meatText?profile.meatText+' ':'')+'registration status')):type;
  const path=profileUrl(kind,key,undefined,company?undefined:country);
  const share:SharePage={title:name?name+'｜'+subject:type,path};
  if(!profile)return {share};
  const region=company?(profile.country_name||profile.country_code||''):(country?((zh?'国家范围 ':'Country scope ')+country):(zh?'全部国家／地区':'All countries / regions'));
  const scope=[profile.meatText,region].filter(Boolean).join(' · ');
  const fields=company
    ? [{label:zh?'海关注册编号':'GACC registration no.',value:profile.reg_co||'—'},
       {label:zh?'注册状态':'Registration status',value:profile.status_name||'—'},
       {label:zh?'数据日期':'Data date',value:dataDay(profile.captured_at)||'—'}]
    : [{label:'HS',value:profile.hsCode||'—'},...(profile.ciqCode?[{label:'CIQ',value:profile.ciqCode}]:[])];
  return {share,cover:{name:name||type,type,scope,fields,
    note:profile.is_current===false?(zh?'仅历史记录':'Historical record'):''} satisfies Cover};
}

function write(ctx:Ink,text:string,x:number,y:number,size:number,color=INK,bold=false,width=INNER){
  ctx.fillStyle=color;
  ctx.font=(bold?'bold ':'')+size+'px sans-serif';
  ctx.fillText(text,x,y,width);
}

function wrap(ctx:Ink,value:string){
  const rows:string[]=[];
  let row='';
  for(const word of value.trim().split(/(\s+)/u)){
    if(ctx.measureText(row+word).width<=INNER){row+=word;continue;}
    if(row.trim()){rows.push(row.trimEnd());row='';}
    for(const char of word.trimStart()){
      if(ctx.measureText(row+char).width>INNER){rows.push(row);row='';}
      row+=char;
    }
  }
  if(row.trim())rows.push(row.trimEnd());
  return rows;
}

function headline(ctx:Ink,name:string){
  for(const size of [61,54,48,42,36]){
    ctx.font='bold '+size+'px sans-serif';
    const rows=wrap(ctx,name);
    const last=rows[rows.length-1]||'';
    if((rows.length>2&&size>42)||(rows.length>3&&size>36))continue;
    if(size>36&&rows.length>1&&ctx.measureText(last).width<INNER*.22)continue;
    if(rows.length>3){
      const ending=Array.from(rows[2]);
      while(ending.length&&ctx.measureText(ending.join('')+'…').width>INNER)ending.pop();
      rows[2]=ending.join('')+'…';
    }
    rows.slice(0,3).forEach((text,index)=>write(ctx,text,MARGIN,178+index*size*1.22,size,INK,true));
    return;
  }
}

function loadBackdrop(canvas:ShareCanvas){
  return new Promise<WechatMiniprogram.Image|undefined>(resolve=>{
    const image=canvas.createImage();
    const timeout=setTimeout(()=>resolve(undefined),650);
    image.onload=()=>{clearTimeout(timeout);resolve(image);};
    image.onerror=()=>{clearTimeout(timeout);resolve(undefined);};
    image.src=BACKDROP;
  });
}

export async function renderDetailCover(cover:Cover){
  const canvas=wx.createOffscreenCanvas({type:'2d',width:WIDTH,height:HEIGHT});
  const ctx:Ink=canvas.getContext('2d');
  const image=await loadBackdrop(canvas);
  ctx.fillStyle=PAPER;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.textBaseline='top';
  if(image)ctx.drawImage(image,0,0,WIDTH,HEIGHT);
  else write(ctx,'红肉准入动态',MARGIN,60,27,INK,true);
  write(ctx,cover.type,MARGIN,138,27,RED,true);
  headline(ctx,cover.name);
  write(ctx,[cover.scope,cover.note].filter(Boolean).join(' · '),MARGIN,330,27,MUTED);
  ctx.fillStyle=PAPER;
  ctx.fillRect(MARGIN,373,INNER,81);
  ctx.fillStyle=LINE;
  ctx.fillRect(MARGIN,373,INNER,2);
  const widths=cover.fields.length===3?[286,180,222]:[330,358];
  let x=MARGIN+12;
  cover.fields.forEach(({label,value},index)=>{
    const width=widths[index]-24;
    write(ctx,label,x,382,22,MUTED,false,width);
    write(ctx,value,x,407,30,index===1&&cover.fields.length===3?RED:INK,true,width);
    x+=widths[index];
  });
  return new Promise<string>((resolve,reject)=>{
    wx.canvasToTempFilePath({canvas,
      destWidth:WIDTH,destHeight:HEIGHT,fileType:'png',success:result=>resolve(result.tempFilePath),fail:reject});
  });
}
