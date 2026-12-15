import { useLocation } from 'react-router-dom'
import { browseContext, scopedLink } from './browse-state'
export function useBrowseContext() {
 const {pathname,search}=useLocation()
 return browseContext(pathname,search,true)
}
export function useScopedLink(reportWeek?:string) {
 const params=useBrowseContext()
 if(reportWeek && params.get('origin')==='weekly'){params.delete('week');params.set('report',reportWeek)}
 return (path:string)=>scopedLink(path,params)
}
