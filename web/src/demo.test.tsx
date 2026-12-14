import {it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {CountryFlag} from './components/rewrite/CountryFlag'
import {query} from '../../demo/query'
import {browseApi} from './browse-data'
import {dataApi} from './data-v4'

it('renders a local flag for each demo country including historical entries',async()=>{
  const {rows}=await browseApi.countryOptions()
  expect(rows).toHaveLength(8)
  for(const row of rows){
    const html=renderToStaticMarkup(<CountryFlag countryCode={row.country_code}/>)
    expect(html).toContain('<img')
    expect(html).not.toContain('src="http')
  }
})
it('keeps the directory, applications and timeline consistent',async()=>{
  const {rows}=await browseApi.companies({search:'DEMO-AUS-001'})
  expect(rows).toHaveLength(1)
  const detail=await dataApi.companyDetail(rows[0].company_key)
  expect(detail?.registrations).toHaveLength(2)
  expect(detail?.events).toHaveLength(7)
  expect(detail?.scopes).toHaveLength(7)
  const second=await browseApi.companies({meat:'0101',page:2,pageSize:30})
  expect(second.rows).toHaveLength(2)
})
it('distinguishes cancellations from removals',()=>{
  const {rows}=query({kind:'events',week:'2025-W08'})
  for(const type of ['company_removed','registration_status_changed']){
    const event=rows.find((e:any)=>e.event_types.includes(type))
    expect(query({kind:'companyProfile',key:event.company_key}).is_current).toBe(type!=='company_removed')
  }
})
it('uses the last observed week and paginates bilingual reports',()=>{
  const first=query({kind:'weeklyReports'})
  const reports=first.rows.concat(query({kind:'weeklyReports',before:first.next}).rows)
  expect(reports).toHaveLength(8)
  for(const report of reports){
    expect(report.body_en).toBeTruthy()
    expect(report.event_count).toBe(query({kind:'events',week:report.week_id}).total)
  }
  expect(query({kind:'events',meat:'0102',week:'2025-W05'}).total).toBe(0)
  expect(query({kind:'events',meat:'0103',week:'2025-W06'}).rows[0].previous_week_id).toBe('2025-W04')
})
it('scopes category counts to current companies',async()=>{
  for(const dimension of ['hs','ciq']){
    const {rows}=await browseApi.categories({dimension,country:'AUS'})
    expect(rows.length).toBeGreaterThan(0)
    for(const category of rows){
      const linked=await browseApi.categoryCompanies([dimension,category.register_type,category.code].join('|'),{country:'AUS'})
      expect(linked.total).toBe(category.company_count)
    }
  }
})
