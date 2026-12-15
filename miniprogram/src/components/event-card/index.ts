import {language} from '../../lib/language';
import {fieldLabel,meatLabel,formatWeek} from '../../shared/domain';
import {describeEvent} from '../../shared/event-presentation';
import {productName} from '../../shared/product-classification';
import {profileUrl} from '../../lib/presentation';
import type {MarketEvent,ScopeChange} from '../../shared/data';

const changeFieldLabels:Record<string,[string,string]>={
  sourceHsName:['商品类别原文','Source HS name'],
  sourceCiqName:['产品名称原文','Source CIQ name'],
};

Component({
  properties:{event:{type:Object,value:{}},context:{type:Object,value:{}},country:String,inWeekly:Boolean,companyHistory:Boolean,showCompany:Boolean,detailHistory:Boolean,showWeek:{type:Boolean,value:true}},
  data:{display:{}},
  observers:{event(event:MarketEvent){this.render(event);}},
  pageLifetimes:{show(){this.render(this.properties.event as MarketEvent);}},
  methods:{
    render(event:MarketEvent){
      if (!event.event_id) return;
      const lang=language();
      const zh=lang==='zh';
      const presentation=describeEvent(event,lang);
      const status=event.profile_changes.length===1&&event.profile_changes[0].field==='statusName'?event.profile_changes[0]:undefined;
      const statusOnly=status&&presentation.visualType.startsWith('registration-')&&!event.scopes_added.length&&!event.scopes_removed.length;
      const summary={
        visualType:presentation.visualType,event_id:event.event_id,enterprise_name:event.enterprise_name,reg_co:event.reg_co,
        weekText:formatWeek(event.week_id,lang),
        scopeText:meatLabel(event.register_type,lang)+' · '+(event.country_name||event.country_code)
          +(event.enterprise_name && event.reg_co ? (zh?' · 注册编号 ':' · Reg. ')+event.reg_co:''),
        mobileSummary:statusOnly?[status.oldValue||'—',status.newValue||'—'].join(' → '):presentation.compactSummary,
      };
      if(!this.properties.companyHistory){
        this.setData({display:summary});
        return;
      }
      const changes=event.profile_changes.map(field=>({
        ...field,label:changeFieldLabels[field.field]?.[zh?0:1]||fieldLabel(field.field,lang),
        ciqs:field.product?.hsCode&&field.product.ciqCode?[field.product.ciqCode]:[],
      }));
      const fields:typeof changes=[];
      const productFields=new Map<string,(typeof changes)[number]>();
      for(const change of changes){
        if(change.ciqs.length){
          const key=JSON.stringify([change.field,change.changeType,change.applicationNo,change.oldValue,change.newValue,change.product?.hsCode]);
          const existing=productFields.get(key);
          if(existing){
            if(!existing.ciqs.includes(change.ciqs[0]))existing.ciqs.push(change.ciqs[0]);
            continue;
          }
          productFields.set(key,change);
        }
        fields.push(change);
      }
      const namedScope=(scope:ScopeChange)=>({
        ...scope,name:productName(scope.ciqCodeName||scope.hsCodeName||'',lang),
      });
      const added=event.scopes_added.map(namedScope);
      const removed=event.scopes_removed.map(namedScope);
      this.setData({display:{
        ...summary,
        previousText:event.previous_week_id?formatWeek(event.previous_week_id,lang):'',
        hasDetails:!!(fields.length||added.length||removed.length),
        fields,fieldCount:changes.length,added,removed,
        fieldHeading:zh?'字段变更':'Field changes',
        addedHeading:zh?'新增产品范围':'Product scopes added',
        removedHeading:zh?'移除产品范围':'Product scopes removed',
        application:zh?'申请编号':'Application no.',
      }});
    },
    company(){
      const event=this.properties.event as MarketEvent;
      const url=profileUrl('company',event.company_key,this.properties.context,this.properties.country);
      wx.navigateTo({url:url+'&eventWeek='+encodeURIComponent(event.week_id)});
    },
    product(event:WechatMiniprogram.TouchEvent){
      const {hs,ciq}=event.currentTarget.dataset;
      wx.navigateTo({url:profileUrl('category','ciq|'+this.properties.event.register_type+'|'+hs+ciq,this.properties.context,this.properties.country)});
    },
    hs(event:WechatMiniprogram.TouchEvent){
      const {hs}=event.currentTarget.dataset;
      wx.navigateTo({url:profileUrl('category','hs|'+this.properties.event.register_type+'|'+hs,this.properties.context,this.properties.country)});
    },
  },
});
