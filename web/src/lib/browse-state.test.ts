import { describe,it,expect } from 'vitest'
import { browseContext, browseState, scopedLink, returnPath, upgradeDestination } from './browse-state'
describe('shareable browse context',()=>{
 it('normalizes scope and rejects invalid pagination',()=>{
  expect(browseState(new URLSearchParams('country=bra&meat=pork&page=-1'),'events')).toMatchObject({country:'BRA',meat:'0102',page:1})
 })
 it('preserves category country scope and a safe list return path',()=>{
  const search=new URLSearchParams('country=BRA&origin=meat&scope=beef&section=categories&page=3&q=cuts')
  expect(scopedLink('/categories/hs/0101/0201000000',search)).toContain('country=BRA')
  expect(returnPath(search)).toBe('/meats/beef/categories?country=BRA&page=3&q=cuts')
 })
 it('keeps return context for a browse URL with a trailing slash',()=>{
  const context=browseContext('/countries/bra/categories/', '?page=2&q=cuts')
  expect(context.get('country')).toBe('BRA')
  expect(returnPath(context)).toBe('/countries/bra/categories?page=2&q=cuts&country=BRA')
 })
 it('normalizes country case before preserving the original filter',()=>{
  const context=browseContext('/meats/beef/companies', '?country=bra')
  expect(context.get('country')).toBe('BRA')
  expect(context.get('returnCountry')).toBe('BRA')
 })
 it('ignores a page number whose offset would overflow the published browse query',()=>{
  expect(browseState(new URLSearchParams('page=2147483647'),'events').page).toBe(1)
 })
 it('restores the original meat-list country after expanding details',()=>{
  expect(returnPath(new URLSearchParams('origin=meat&scope=beef&section=categories&returnCountry=BRA&page=2&cp=3&cq=JBS'))).toBe('/meats/beef/categories?page=2&country=BRA')
 })
 it('upgrades old country links without losing query or fragment',()=>{
  expect(upgradeDestination('/markets/beef/bra/companies','?q=cold','#record')).toBe('/meats/beef/companies?q=cold&country=BRA#record')
  expect(upgradeDestination('/markets/lamb')).toBe('/meats/lamb/events')
  expect(upgradeDestination('/markets/','?q=cuts')).toBe('/meats?q=cuts')
 })
})

it('returns to the selected report and strips unrelated detail parameters', () => {
  const context = new URLSearchParams('origin=weekly&week=2026-W45&cp=3&cq=test')
  expect(scopedLink('/companies/sample', context)).toBe('/companies/sample?origin=weekly&week=2026-W45')
  expect(returnPath(context)).toBe('/weekly?week=2026-W45')
  expect(returnPath(new URLSearchParams('origin=weekly&week=https%3A%2F%2Fexample.com'))).toBe('/weekly')
})

it("retains the registry status independently of the category company filter", () => {
 const params=browseContext("/meats/beef/companies","?country=AUS&status=有效&page=2")
 const link=new URL(scopedLink("/companies/a",params),"https://localhost")
 expect(browseState(link.searchParams,"companies").status).toBe("有效")
 expect(browseState(link.searchParams,"events").status).toBeUndefined()
 link.searchParams.set("cs","注销")
 const back=new URL(returnPath(link.searchParams),link)
 expect(back.searchParams.get("status")).toBe("有效")
 expect(back.searchParams.has("cs")).toBe(false)
 expect(back.searchParams.get("page")).toBe("2")
})
