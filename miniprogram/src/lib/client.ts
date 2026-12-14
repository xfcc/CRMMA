import {query as lookup,release} from '../demo';
import {storage,syncRelease,readCache,saveCache} from './state';
import type {Request,Release,Envelope,Result} from './types';
let versionCheck:Promise<{ok:boolean;changed?:boolean}>|undefined;
let lastCheckFailed=false;
export function connectionConfigured(){return true;}
async function transport<T>(request:Request):Promise<Envelope<T>> {
 return {ok:true,release,data:lookup(request)};
}
export function checkVersion(){if(versionCheck)return versionCheck;versionCheck=(async()=>{try{const result=await transport({kind:'version'});if(!result.ok)throw Error(result.code);const changed=syncRelease(storage,result.release);lastCheckFailed=false;return {ok:true,changed};}catch{lastCheckFailed=true;return {ok:false};}finally{versionCheck=undefined;}})();return versionCheck;}
export async function checkedRelease(){
 if(versionCheck)await versionCheck;
 return {release:currentRelease(),failed:lastCheckFailed};
}
export async function query<T>(request:Request,retried=false):Promise<Result<T>> {
 if(versionCheck)await versionCheck;
 const started=storage.get('demo:release')?.version;
 try{const result=await transport<T>(request);if(!result.ok)throw Error(result.code);
 const current=storage.get('demo:release')?.version;
 if(current!==started&&current!==result.release.version){if(!retried)return query<T>(request,true);throw Error('VERSION_CHANGED');}
 syncRelease(storage,result.release);saveCache(storage,request,result.data,result.release.version);return {data:result.data,release:result.release,cached:false};
 }catch(error){if(error instanceof Error&&error.message==='VERSION_CHANGED')throw error;const cached=readCache(storage,request);if(cached)return cached;throw error;}
}
export function readCurrentQuery<T>(request:Request):Result<T>|undefined{
 const saved=readCache(storage,request);
 return saved?{...saved,cached:lastCheckFailed}:undefined;
}
export function currentRelease():Release|undefined{return storage.get('demo:release');}
