import type {Request} from './types';

export type SearchSetup = {request:Request;placeholder:string;context?:object;history?:boolean;sort?:string;listTitle?:string};
export type FilterField = {key:string;label:string;choices?:{value:string;label:string}[]};
export type FilterValues = Record<string,string|boolean|undefined>;
export type FilterSetup = {fields:FilterField[];values:FilterValues;defaults:FilterValues};

export function openSearch(setup:SearchSetup){
  wx.navigateTo({url:'/pages/search/index',success:({eventChannel})=>eventChannel.emit('setup',setup)});
}

export function openFilters(setup:FilterSetup,apply:(values:FilterValues)=>void,cancelApply?:()=>void){
  wx.navigateTo({
    url:'/pages/filters/index',
    events:{apply,cancelApply:()=>cancelApply?.()},
    success:({eventChannel})=>eventChannel.emit('setup',setup),
  });
}
