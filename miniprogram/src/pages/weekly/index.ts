import {registerPage,listPatch} from '../../lib/native-page';
import {query,checkedRelease} from '../../lib/client';
import {language} from '../../lib/language';
import {errorText} from '../../lib/presentation';
import {formatWeek} from '../../shared/domain';
import {archivedCaptureDays} from './archive-capture-days';
import type {Period,Result} from '../../lib/types';
import type {Language} from '../../shared/domain';

type Report = {
  week_id:string;
  body:string;
  body_en?:string|null;
  bodyText?:string;
  event_count:number;
  comparison_start_at?:string;
  comparison_end_at?:string;
  baseline_captured_at?:string;
  latestCaptureDay?:string;
  updatedDateText?:string;
  comparisonText?:string;
  weekTitle?:string;
};
type WeeklyPage = {rows:Report[];next:string|null};
let sessionPage:Result<WeeklyPage>|undefined;
let pendingPage:Promise<Result<WeeklyPage>>|undefined;

function fetchFirstPage(){
  if(!pendingPage){
    pendingPage=query<WeeklyPage>({kind:'weeklyReports'}).then(result=>{
      sessionPage=result;
      return result;
    }).finally(()=>{pendingPage=undefined;});
  }
  return pendingPage;
}

type Expansion = {open:boolean;eventsOpen:boolean;loading:boolean;error:string;rows:any[];page:number;total:number};
const eventPageSize=10;
const initialExpansion=():Expansion=>({open:false,eventsOpen:false,loading:false,error:'',rows:[],page:0,total:0});

function chinaDay(timestamp:string|undefined):string|undefined {
  const time=timestamp?Date.parse(timestamp):NaN;
  if (!Number.isFinite(time)) return undefined;
  return new Date(time+8*60*60*1000).toISOString().slice(0,10);
}

function captureDaysForWeek(week:string,periods:Period[]):string[] {
  const dates=new Set<string>();
  for (const period of periods) {
    if (period.week_id!==week) continue;
    const day=chinaDay(period.captured_at);
    if (day) dates.add(day);
  }
  return [...dates].sort();
}

function formatDay(day:string|undefined,lang:Language,includeYear=false):string|undefined {
  if (!day) return undefined;
  const date=new Date(day+'T00:00:00Z');
  if (!Number.isFinite(date.valueOf())) return undefined;
  return lang==='zh'
    ? `${includeYear?`${date.getUTCFullYear()}年`:''}${date.getUTCMonth()+1}月${date.getUTCDate()}日`
    : new Intl.DateTimeFormat('en-GB',{...(includeYear?{year:'numeric'}:{}),month:'short',day:'numeric',timeZone:'UTC'}).format(date);
}

function formatComparison(row:Report,lang:Language):string|undefined {
  const hasSourceDates=row.comparison_start_at||row.comparison_end_at||row.baseline_captured_at;
  const archived=hasSourceDates?undefined:archivedCaptureDays[row.week_id];
  const start=chinaDay(row.comparison_start_at)??(archived?.[1]?archived[0]:undefined);
  const end=chinaDay(row.comparison_end_at)??archived?.[1];
  const baseline=chinaDay(row.baseline_captured_at)??(archived?.length===1?archived[0]:undefined);
  if (baseline && !start && !end) {
    const label=formatDay(baseline,lang);
    return lang==='zh'?`基线采集 · ${label}`:`Baseline collected ${label}`;
  }
  if (!start || !end || start>end) return undefined;
  const crossYear=start.slice(0,4)!==end.slice(0,4);
  return [formatDay(start,lang,crossYear),formatDay(end,lang,crossYear)].join(lang==='zh'?'至':'–');
}

function presentReport(row:Report,lang:Language):Report {
  const weekTitle=formatWeek(row.week_id,lang);
  return {...row,weekTitle:lang==='zh'?weekTitle.replace(/ /g,''):weekTitle,
    bodyText:lang==='zh'?row.body:(row.body_en?.trim()||'The English brief is not available yet. You can still view the recorded events.'),
    updatedDateText:formatDay(row.latestCaptureDay,lang),comparisonText:formatComparison(row,lang)};
}

registerPage({
  data:{zh:true,rows:[] as Report[],next:null as string|null,version:'',loading:false,error:'',cached:false,retryAppend:false,revealLatest:false,
    expansions:{} as Record<string,Expansion>,motionEventWeek:'',navTop:0,navHeight:44,navSide:96,compactNav:false},
  _started:false,
  _hidden:false,
  onLoad(){this.measureNav();},
  onResize(){this.measureNav();},
  onPageScroll({scrollTop}:WechatMiniprogram.Page.IPageScrollOption){
    const threshold=this.data.navHeight+(this.data.compactNav?-6:6);
    const compactNav=scrollTop>=threshold;
    if (compactNav!==this.data.compactNav) this.setData({compactNav});
  },
  measureNav(){
    const windowInfo=wx.getWindowInfo?.();
    const capsule=wx.getMenuButtonBoundingClientRect?.();
    const status=windowInfo?.statusBarHeight??0;
    const height=Math.max(44,capsule?.height||0);
    const top=capsule?.top?Math.max(status,capsule.top-(height-capsule.height)/2):status;
    const side=windowInfo&&capsule?.left?Math.ceil(windowInfo.windowWidth-capsule.left+6):96;
    this.setData({navTop:top,navHeight:height,navSide:side});
  },
  onHide(){
    this._hidden=true;
    if(this.data.revealLatest)this.setData({revealLatest:false});
  },
  async onShow(){
    this._hidden=false;
    const lang=language();
    const zh=lang==='zh';
    if(zh!==this.data.zh)this.setData({zh,rows:this.data.rows.map((row:Report)=>presentReport(row,lang))});
    if(this.data.loading)return;
    const {release,failed}=await checkedRelease();
    if(this.data.loading||this._hidden)return;
    const version=release?.version;
    if(this.data.version){
      if(version&&version!==this.data.version)await this.load(false);
      else if(failed&&!this.data.cached)this.setData({cached:true});
      else if(!failed&&version&&this.data.cached)this.setData({cached:false});
      return;
    }
    if(this._started)return;
    this._started=true;
    if(sessionPage&&(!version||sessionPage.release.version===version))this.presentBatch({...sessionPage,cached:failed||sessionPage.cached},false,false);
    else await this.load(false);
  },
  presentBatch(result:Result<WeeklyPage>,append:boolean,revealLatest:boolean){
    const lang=language();
    const rows=result.data.rows.map(row=>{
      const dates=captureDaysForWeek(row.week_id,result.release.periods);
      return presentReport({...row,latestCaptureDay:dates[dates.length-1]},lang);
    });
    this.setData({zh:lang==='zh',...listPatch(rows,append?this.data.rows.length:0),
      next:result.data.next,version:result.release.version,cached:result.cached,
      ...(append?{}:{expansions:{},motionEventWeek:'',revealLatest:revealLatest&&!this._hidden&&rows.length>0})});
  },
  async retry(){await this.load(this.data.retryAppend);},
  async more(){await this.load(true);},
  async load(append=false){
    if(this.data.loading||append&&!this.data.next)return;
    const revealLatest=!append&&!this.data.rows.length;
    this.setData({loading:true,error:'',retryAppend:append});
    try{
      const result=append
        ?await query<WeeklyPage>({kind:'weeklyReports',before:this.data.next!,version:this.data.version})
        :await fetchFirstPage();
      if(append&&result.release.version!==this.data.version)throw Error('VERSION_CHANGED');
      this.presentBatch(result,append,revealLatest);
    } catch(error) {
      if (append&&error instanceof Error&&error.message==='VERSION_CHANGED') {
        this.setData({cached:true,loading:false});
        await this.load(false);
        return;
      }
      this.setData({error:errorText(error),...(this.data.rows.length&&!append?{cached:true}:{})});
    } finally {this.setData({loading:false});}
  },
  toggleReport(event:WechatMiniprogram.TouchEvent){
    const week=String(event.currentTarget.dataset.week);
    const current=this.data.expansions[week]??initialExpansion();
    this.setExpansion(week,{...current,open:!current.open,eventsOpen:false});
  },
  async toggle(event:WechatMiniprogram.TouchEvent){
    const week=String(event.currentTarget.dataset.week);
    const report=this.data.rows.find((row:Report)=>row.week_id===week);
    if (!report||report.event_count===0) return;
    const current=this.data.expansions[week]??initialExpansion();
    const eventsOpen=!current.eventsOpen;
    this.setExpansion(week,{...current,eventsOpen},week);
    if (eventsOpen&&!current.page&&!current.error) await this.loadEvents(week);
  },
  async moreEvents(event:WechatMiniprogram.TouchEvent){await this.loadEvents(String(event.currentTarget.dataset.week));},
  setExpansion(week:string,state:Expansion,motionEventWeek=this.data.motionEventWeek){
    this.setData({expansions:{...this.data.expansions,[week]:state},motionEventWeek});
  },
  async loadEvents(week:string){
    const current=this.data.expansions[week];
    if (!current||current.loading||current.page>0&&current.rows.length>=current.total) return;
    const version=this.data.version;
    this.setExpansion(week,{...current,loading:true,error:''});
    try {
      const result=await query<{rows:any[];total:number}>({kind:'events',week,version,page:current.page+1,pageSize:eventPageSize});
      if (result.release.version!==version) throw Error('VERSION_CHANGED');
      if (this.data.version!==version) return;
      const remaining=this.data.expansions[week];
      if (!remaining) return;
      this.setExpansion(week,{...remaining,rows:[...current.rows,...result.data.rows],
        total:result.data.total,page:current.page+1,loading:false});
      if(result.cached)this.setData({cached:true});
    } catch(error) {
      const remaining=this.data.expansions[week];
      if(this.data.version!==version||!remaining)return;
      this.setExpansion(week,{...remaining,error:errorText(error),loading:false});
      if(error instanceof Error&&error.message==='VERSION_CHANGED') await this.load(false);
    }
  }
});
