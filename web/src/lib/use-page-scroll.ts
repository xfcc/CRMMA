import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { scrollRestorationKey } from './navigation'

const STORAGE_KEY='crmma-scroll-positions-v1'
function readPositions():Record<string,number> {
 try {
  const value=JSON.parse(sessionStorage.getItem(STORAGE_KEY)??'{}')
  if(!value||typeof value!=='object'||Array.isArray(value))return {}
  return Object.fromEntries(Object.entries(value).filter((entry):entry is [string,number]=>typeof entry[1]==='number'&&Number.isFinite(entry[1])&&entry[1]>=0).slice(-100))
 } catch {return {}}
}

// A router layout effect restores too early while asynchronous lists are short.
// Observe the actual content until it is ready, without blocking user scrolling.
export function usePageScroll() {
 const location=useLocation(),type=useNavigationType()
 const positions=useRef<Record<string,number> | null>(null)
 positions.current ??= readPositions()
 const previous=useRef<{pathname:string;position:number}|null>(null)
 useLayoutEffect(()=>{
  const stored=positions.current!
  const key=scrollRestorationKey(location)
  const target=type==='POP'?(stored[key]??0):previous.current?.pathname===location.pathname?(previous.current.position):0
  const root=document.getElementById('main-content')??document.body
  let pending=!location.hash,cancelled=Boolean(location.hash),frame=0
  const priorMode=history.scrollRestoration
  history.scrollRestoration='manual'
  const save=()=>{try {sessionStorage.setItem(STORAGE_KEY,JSON.stringify(Object.fromEntries(Object.entries(stored).slice(-100))))}catch{/* Storage may be disabled. */}}
  const remember=()=>{if(!pending)stored[key]=window.scrollY}
  const restore=()=>{
   if(cancelled)return
   if(root.querySelector('.ui-state--loading')) {
    pending=true
    window.scrollTo(0,target)
    return
   }
   if(pending) {window.scrollTo(0,target);pending=false;stored[key]=window.scrollY}
  }
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(restore)}
  const observer=new MutationObserver(schedule)
  const resize=new ResizeObserver(schedule)
  observer.observe(root,{childList:true,subtree:true})
  resize.observe(root)
  const cancel=()=>{cancelled=true;pending=false;observer.disconnect();resize.disconnect();remember()}
  window.addEventListener('scroll',remember,{passive:true})
  window.addEventListener('click',remember,true)
  window.addEventListener('crmma:scroll-position',remember)
  window.addEventListener('wheel',cancel,{passive:true})
  window.addEventListener('touchstart',cancel,{passive:true})
  window.addEventListener('pointerdown',cancel,{passive:true})
  window.addEventListener('keydown',cancel)
  window.addEventListener('beforeunload',save)
  schedule()
  return ()=>{
   previous.current={pathname:location.pathname,position:stored[key]??target};save()
   observer.disconnect();resize.disconnect();cancelAnimationFrame(frame)
   window.removeEventListener('scroll',remember);window.removeEventListener('click',remember,true)
   window.removeEventListener('crmma:scroll-position',remember);window.removeEventListener('wheel',cancel)
   window.removeEventListener('touchstart',cancel);window.removeEventListener('pointerdown',cancel)
   window.removeEventListener('keydown',cancel);window.removeEventListener('beforeunload',save)
   history.scrollRestoration=priorMode
  }
 },[location.key,location.pathname,location.search,location.hash,type])
}
