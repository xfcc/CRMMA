import { Link } from "react-router-dom"
import { useLanguage } from "@/layouts/AppShell"
export function NewNotFound() {
 const language=useLanguage(),zh=language==="zh"
 return <div className="ui-state" style={{minHeight:"55vh"}}><div><p>404</p><h1 className="text-2xl font-semibold">{zh?"页面不存在":"Page not found"}</h1><p>{zh?"请检查地址，或从红肉、国家入口重新查找。":"Check the address, or browse by meat or country."}</p><div className="flex flex-wrap justify-center gap-3"><Link className="ui-button ui-button--primary" to="/meats">{zh?"查看红肉":"Browse meat"}</Link><Link className="ui-button ui-button--secondary" to="/countries">{zh?"查看国家":"Browse countries"}</Link></div></div></div>
}
