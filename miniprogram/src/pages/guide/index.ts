import {registerPage} from '../../lib/native-page';
import {language} from '../../lib/language';
import {title} from '../../lib/presentation';
import {methodology} from '../../shared/methodology';
import type {Language} from '../../shared/domain';

function sectionsFor(lang:Language) {
  return methodology.map(section=>{
    const copy=section[lang];
    if (section.id==='events') {
      return {...copy,id:section.id,body:lang==='zh'
        ? '每次有效采集与同一肉类的上一次有效采集比较。企业进出名录、申请增减、注册信息与状态、产品范围与源名称的变化，按同一企业同一周合成一条事件。'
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
    zh:true,sections:sectionsFor('zh'),expanded:{source:true} as Record<string,boolean>,
  },
  onShow(){
    const lang=language();
    this.setData({zh:lang==='zh',sections:sectionsFor(lang)});
    title(lang==='zh'?'数据说明':'Data guide');
  },
  toggleSection(event:WechatMiniprogram.TouchEvent){
    const id=String(event.currentTarget.dataset.id);
    if (!this.data.sections.some((section:{id:string})=>section.id===id)) return;
    this.setData({expanded:{...this.data.expanded,[id]:!this.data.expanded[id]}});
  },
});
