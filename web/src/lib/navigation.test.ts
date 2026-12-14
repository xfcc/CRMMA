import {describe,it,expect} from 'vitest'
import { navigationSection, scrollRestorationKey } from './navigation'
describe('global navigation state',()=>{
 it('keeps introduction active for methodology and country active for a country-origin profile',()=>{
  expect(navigationSection('/methodology','')).toBe('introduction')
  expect(navigationSection('/categories/hs/0101/0202300090','?origin=country&scope=BRA')).toBe('countries')
  expect(navigationSection('/categories/hs/0101/0202300090','')).toBe('meats')
 })
 it('does not reuse the default scroll key across direct page loads',()=>{
  expect(scrollRestorationKey({key:'default',pathname:'/methodology',search:''})).toBe('/methodology')
  expect(scrollRestorationKey({key:'abc',pathname:'/countries',search:''})).toBe('abc')
 })
 it('prefers the real page over a stale origin query',()=>{
  expect(navigationSection('/meats/beef/events','?origin=country')).toBe('meats')
  expect(navigationSection('/unknown','?origin=country')).toBe(null)
 })
})

it('keeps Weekly active on the report and on a detail opened from it', () => {
  expect(navigationSection('/weekly', '?week=2026-W45')).toBe('weekly')
  expect(navigationSection('/companies/some-company', '?origin=weekly&week=2026-W45')).toBe('weekly')
})
