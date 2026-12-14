export type NavigationSection = 'introduction' | 'weekly' | 'meats' | 'countries'
export function navigationSection(pathname:string,search:string):NavigationSection|null {
 if(pathname==='/'||pathname.replace(/\/$/,'')==='/methodology')return 'introduction'
 if(pathname.replace(/\/$/,'')==='/weekly')return 'weekly'
 if(/^\/meats(?:\/|$)/.test(pathname))return 'meats'
 if(/^\/countries(?:\/|$)/.test(pathname))return 'countries'
 if(/^\/(?:companies|categories)\//.test(pathname)) {
  const origin=new URLSearchParams(search).get('origin')
  if(origin==='weekly')return 'weekly'
  return origin==='country'?'countries':'meats'
 }
 return null
}

// Fresh documents share React Router's "default" key. Include the URL so one
// page cannot inherit another page's scroll offset; SPA back/forward keeps its key.
export function scrollRestorationKey(location:{key:string;pathname:string;search:string}) {
 return location.key==='default'?location.pathname+location.search:location.key
}
