import type {Request,Release,Store,Options,Scope} from './types';
export const storage:Store={get:key=>wx.getStorageSync(key)||undefined,set:(key,value)=>{try{wx.setStorageSync(key,value);}catch{}},remove:key=>wx.removeStorageSync(key),keys:()=>wx.getStorageInfoSync().keys};
export function cacheKey(request:Request){return 'demo:data:'+JSON.stringify(Object.keys(request).sort().reduce((o,k)=>{const v=(request as any)[k];if(v!==undefined && v!=='')o[k]=v;return o;},{} as Record<string,unknown>));}
export function syncRelease(store:Store,release:Release){const old=store.get('demo:release') as Release|undefined;const changed=!!old&&old.version!==release.version;if(changed){
 cacheTimes.delete(store);
 for(const key of store.keys())if(key.startsWith('demo:data:')||key.startsWith('demo:nav:'))store.remove(key);
}store.set('demo:release',release);return changed;}
export function readCache(store:Store,request:Request){const cached=store.get(cacheKey(request));const current=store.get('demo:release');return cached && current && cached.release.version===current.version?cached:undefined;}
// Keep eviction timestamps separate from potentially large query results.
const cacheTimes=new WeakMap<Store,Map<string,number>>();
export function saveCache(store:Store,request:Request,data:unknown,version:string){const release=store.get('demo:release') as Release|undefined;if(!release||release.version!==version)return false;const key=cacheKey(request);
 const savedAt=Date.now();
 store.set(key,{data,release,cached:true,savedAt});
 let times=cacheTimes.get(store);
 if(!times){
   const keys=store.keys().filter(k=>k.startsWith('demo:data:'));
   times=new Map(keys.map(k=>[k,k===key?savedAt:0]));
   cacheTimes.set(store,times);
 }
 times.set(key,savedAt);
 if(times.size>60){
   for(const [k,time] of times)if(!time)times.set(k,store.get(k)?.savedAt||0);
   const ordered=[...times].sort((a,b)=>a[1]-b[1]);
   for(const [k] of ordered.slice(0,times.size-60)){
     store.remove(k);
     times.delete(k);
   }
 }
 return true;
}
export function normalizeScope(input:Record<string,string>):Scope {const axis=input.axis==='country'?'country':'meat';const meat=input.meat;const country=input.country?.toUpperCase();if(meat&&!['0101','0102','0103'].includes(meat))throw Error('INVALID_SCOPE');if(country&&!/^[A-Z]{3}$/.test(country))throw Error('INVALID_SCOPE');if(axis==='meat'&&!meat||axis==='country'&&!country)throw Error('INVALID_SCOPE');return {axis,meat,country};}
export function changeScope(saved:Record<string,Options>,scope:{meat?:string;country?:string}){return Object.fromEntries(Object.entries(saved).map(([k,v])=>[k,{...v,...scope,page:1}]));}
export function savedNavigation(key:string){const release=storage.get('demo:release') as Release|undefined;const value=storage.get('demo:nav:'+key);return value?.version===release?.version?value:undefined;}
export function saveNavigation(key:string,value:object){storage.set('demo:nav:'+key,{...value,version:storage.get('demo:release')?.version});}
