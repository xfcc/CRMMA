import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import { router } from "@/router"
import "./index.css"
import "./design-system.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div style={{textAlign:"center",background:"#752525",color:"white",padding:6}}>演示版 · 虚构数据 / Fictional data　<a style={{textDecoration:"underline"}} href="https://gac2mla.vercel.app/">正式网站 ↗</a></div>
    <RouterProvider router={router} />
  </StrictMode>,
)
