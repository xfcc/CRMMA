import {registerPage} from '../../lib/native-page';
import {language} from '../../lib/language';
import {title} from '../../lib/presentation';
import {methodology} from '../../shared/methodology';
import type {Language} from '../../shared/domain';

const questions:Record<string,[string,string]>={
  source:['数据来自哪里？','Where does the data come from?'],
  snapshots:['周报是如何生成的？','How is the weekly report prepared?'],
  companies:['企业和注册申请有什么区别？','How do companies and applications differ?'],
  events:['哪些变化会被记录？','Which changes are recorded?'],
  counts:['近 5 周变动如何计算？','How are changes over five weeks counted?'],
  categories:['商品类别和具体产品有什么区别？','How do categories and products differ?'],
  boundary:['这些数据能说明什么？','What can this data tell me?'],
};

function sectionsFor(lang:Language) {
  return methodology.map(section=>{
    const copy={...section[lang],title:questions[section.id]?.[lang==='zh'?0:1]||section[lang].title};
    if(section.id==='snapshots'){
      return {...copy,id:section.id,body:lang==='zh'
        ? '牛肉、猪肉和羊肉分别与上一期有效名录比较，记录企业新增、移除、注册信息和产品范围等变化。周报日期用于归纳变化，具体生效日期以海关公布的信息为准。'
        : 'For each meat, we compare the latest register with the previous available one. We report entries, removals and changes to registrations or products. The report groups changes by week. Check the official register for effective dates.',
        note:lang==='zh'?'缺少记录不等于没有变化。各肉类的最新数据周可能不同，可在「红肉」中查看。':'A missing week does not mean nothing changed. See Red meat for the latest week for each meat.'};
    }
    if (section.id==='events') {
      return {...copy,id:section.id,body:lang==='zh'
        ? '企业进出名录、申请增减、注册信息与状态、产品范围与源名称的变化，按同一企业同一周合成一条事件。'
        : 'Each valid snapshot is compared with the preceding valid snapshot for the same meat. Registry membership, applications, registration details and status, product scope and source-name changes are grouped into one event per company per week.'};
    }
    if (section.id==='boundary') {
      return {...copy,id:section.id,body:copy.body.replace(lang==='zh'?'本站':'This site',lang==='zh'?'本小程序':'This app')};
    }
    return {...copy,id:section.id};
  });
}

registerPage({
  data:{
    zh:true,sections:sectionsFor('zh'),expanded:{} as Record<string,boolean>,
  },
  onShow(){
    const lang=language();
    this.setData({zh:lang==='zh',sections:sectionsFor(lang)});
    title(lang==='zh'?'数据说明':'Data guide');
  },
  contact(){
    const stack=getCurrentPages();
    if(stack[stack.length-2]?.route==='pages/settings/index') wx.navigateBack();
    else wx.navigateTo({url:'/pages/settings/index'});
  },
  toggleSection(event:WechatMiniprogram.TouchEvent){
    const id=String(event.currentTarget.dataset.id);
    if (!this.data.sections.some((section:{id:string})=>section.id===id)) return;
    this.setData({expanded:{...this.data.expanded,[id]:!this.data.expanded[id]}});
  },
});
