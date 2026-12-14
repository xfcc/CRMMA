export const routes = { home: "/", methodology: "/methodology", markets: "/markets" } as const

export function marketPath(meat: string, country?: string, section?: string) {
  const base = `${routes.markets}/${encodeURIComponent(meat.toLowerCase())}`
  return country ? `${base}/${encodeURIComponent(country.toLowerCase())}/${section ?? "events"}` : base
}

// Keep original encoded identifiers, query parameters and fragments intact.
export function legacyDestination(pathname: string, search = "", hash = "") {
  let path = pathname.replace(/\/$/, "") || "/"
  if (/^\/(beef|pork|lamb)(\/|$)/.test(path)) path = `/markets${path}`
  else if (path.startsWith("/company/")) path = path.replace("/company/", "/companies/")
  else if (path.startsWith("/category/")) path = path.replace("/category/", "/categories/")
  else return null
  if (/^\/markets\/(beef|pork|lamb)\/[^/]+$/.test(path)) path += "/events"
  return path + search + hash
}
