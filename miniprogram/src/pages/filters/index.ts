import {registerPage} from '../../lib/native-page';
import {language,ui} from '../../lib/language';
import {title} from '../../lib/presentation';
import type {FilterSetup,FilterValues} from '../../lib/query-pages';

registerPage({
  data:{labels:ui.zh,fields:[],draft:{},ready:false,dirty:false,canReset:false,submitting:false},
  _setup:null as FilterSetup|null,
  _submitting:false,
  onLoad(){
    const labels=ui[language()];
    this.setData({labels,zh:language()==='zh'});
    title(labels.filter);
    this.getOpenerEventChannel().on('setup',(setup:FilterSetup)=>{
      this._setup=setup;
      this.present(setup.values);
      this.setData({ready:true});
    });
  },
  present(draft:FilterValues){
    const setup=this._setup as FilterSetup|null;
    const fields=setup?.fields.map(field=>{
      const index=Math.max(0,field.choices?.findIndex(choice=>choice.value===(draft[field.key]??''))??0);
      const choices=field.choices?.map((choice,choiceIndex)=>({...choice,checked:choiceIndex===index}));
      return {...field,choices,index,inline:!!choices&&choices.length<=4,valueLabel:choices?.[index]?.label,checked:!!draft[field.key]};
    });
    const differs=(values:FilterValues)=>setup?.fields.some(({key})=>draft[key]!==values[key])??false;
    this.setData({fields,draft,dirty:!!setup&&differs(setup.values),canReset:!!setup&&differs(setup.defaults)});
  },
  choose(event:WechatMiniprogram.TouchEvent&{detail:{value:string|boolean}}){
    const key=event.currentTarget.dataset.key;
    const field=this._setup?.fields.find((item:FilterSetup['fields'][number])=>item.key===key);
    if(!field)return;
    const value=field.choices?field.choices[Number(event.detail.value)]?.value:event.detail.value===true;
    if(value!==undefined)this.present({...this.data.draft,[key]:value});
  },
  select(event:WechatMiniprogram.TouchEvent&{detail:{value:string}}){
    const {key}=event.currentTarget.dataset;
    const field=this._setup?.fields.find((item:FilterSetup['fields'][number])=>item.key===key);
    const choice=field?.choices?.[Number(event.detail.value)];
    if(choice)this.present({...this.data.draft,[key]:choice.value});
  },
  reset(){if(this._setup)this.present(this._setup.defaults);},
  apply(){
    if(!this._setup||this._submitting)return;
    this._submitting=true;
    this.setData({submitting:true});
    const channel=this.getOpenerEventChannel();
    if(this.data.dirty)channel.emit('apply',this.data.draft);
    wx.navigateBack({fail:()=>{
      if(this.data.dirty)channel.emit('cancelApply');
      this._submitting=false;
      this.setData({submitting:false});
      wx.showToast({title:language()==='zh'?'返回失败，请重试':'Could not go back. Try again.',icon:'none'});
    }});
  },
});
