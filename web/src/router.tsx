import { createBrowserRouter, Navigate, useLocation, useParams } from "react-router-dom"
import { legacyDestination } from "@/lib/routes"
import { AppShell } from "@/layouts/AppShell"
import { Home } from "@/pages/rewrite/Home"
import { Introduction } from "@/pages/rewrite/Introduction"
import { BrowsePage } from "@/pages/rewrite/BrowsePage"
import { CountryDirectory } from "@/pages/rewrite/CountryDirectory"
import { upgradeDestination } from "@/lib/browse-state"
import { CompanyProfilePage } from "@/pages/rewrite/CompanyProfile"
import { CategoryProfilePage } from "@/pages/rewrite/CategoryProfile"
import { Methodology } from "@/pages/rewrite/Methodology"
import { NewNotFound } from "@/pages/rewrite/NewNotFound"
import { WeeklyReports } from "@/pages/rewrite/WeeklyReports"

export const router = createBrowserRouter([{
  path: "/",
  element: <AppShell />,
  errorElement: <NewNotFound />,
  children: [
    { index: true, element: <Introduction /> },
    { path: "weekly", element: <WeeklyReports /> },
    { path: "meats", element: <Home /> },
    { path: "countries", element: <CountryDirectory /> },
    { path: "meats/:meat/:section", element: <BrowseRoute axis="meat" /> },
    { path: "countries/:country/:section", element: <BrowseRoute axis="country" /> },
    { path: "meats/:meat", element: <DefaultMarketSection /> },
    { path: "countries/:country", element: <DefaultMarketSection /> },
    { path: "markets", element: <LegacyRoute /> },
    { path: "methodology", element: <Methodology /> },
    { path: "markets/:meat", element: <LegacyRoute /> },
    { path: "markets/:meat/:country", element: <LegacyRoute /> },
    { path: "markets/:meat/:country/:section", element: <LegacyRoute /> },
    { path: "companies/:companyKey", element: <RoutePage kind="company" /> },
    { path: "categories/:dimension/:registerType/:code", element: <RoutePage kind="category" /> },
    ...["beef/*", "pork/*", "lamb/*", "company/:companyKey", "category/:dimension/:registerType/:code"].map(path => ({ path, element: <LegacyRoute /> })),
    { path: "*", element: <NewNotFound /> },
  ],
}])

// Different resources must not inherit search, pagination or filters from the previous page.
function RoutePage({ kind }: { kind: "company" | "category" }) {
  const { pathname } = useLocation()
  if (kind === "company") return <CompanyProfilePage key={pathname} />
  return <CategoryProfilePage key={pathname} />
}

function LegacyRoute() {
  const location = useLocation()
  const old = legacyDestination(location.pathname, location.search, location.hash)
  const parsed = old ? new URL(old, "http://localhost") : null
  const destination = upgradeDestination(parsed?.pathname ?? location.pathname, parsed?.search ?? location.search, parsed?.hash ?? location.hash) ?? old
  return destination ? <Navigate to={destination} replace /> : <NewNotFound />
}

function DefaultMarketSection() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={`${pathname.replace(/\/$/, "")}/events${search}${hash}`} replace />
}

function BrowseRoute({axis}:{axis:"meat"|"country"}) {
 const params=useParams();return <BrowsePage key={`${axis}:${params.meat??params.country}`} axis={axis}/>
}
