import type { Dimension } from "./domain"

export type MeatOverview = {
  register_type: string
  register_type_name: string
  latest_week_id: string
  captured_at: string
  country_count: number
  company_count: number
  ciq_category_count: number
  hs_category_count: number
  /** Company-week events in the latest data week and preceding four ISO weeks. */
  recent_event_count: number
}

export type CountryOverview = {
  register_type: string
  week_id: string
  captured_at: string
  country_code: string
  country_name: string
  company_count: number
  ciq_category_count: number
  hs_category_count: number
  /** Company-week events in the latest data week and preceding four ISO weeks. */
  recent_event_count: number
}

export type ProfileChange = { field: string; oldValue: string | null; newValue: string | null; changeType?: string; applicationNo?: string; product?: { hsCode: string; ciqCode: string } }
export type ScopeChange = { hsCode: string; hsCodeName: string; ciqCode: string; ciqCodeName: string; applicationNo?: string }

export type MarketEvent = {
  event_id: string
  week_id: string
  previous_week_id: string | null
  captured_at: string
  register_type: string
  country_code: string
  country_name: string
  company_key: string
  reg_co: string
  enterprise_name: string
  event_types: string[]
  profile_changes: ProfileChange[]
  scopes_added: ScopeChange[]
  scopes_removed: ScopeChange[]
  atomic_change_count: number
}

export type MarketCompany = {
  register_type: string
  week_id: string
  captured_at: string
  country_code: string
  country_name: string
  company_key: string
  reg_co: string
  org_no: string
  enterprise_name: string
  enterprise_address: string
  start_date: string | null
  end_date: string | null
  status_name: string
  scope_count: number
  latest_event_week_id: string | null
}

export type MarketCategory = {
  register_type: string
  week_id: string
  captured_at: string
  country_code: string
  dimension: Dimension
  code: string
  name: string
  name_count: number
  search_text: string
  company_count: number
  scope_count: number
  latest_event_week_id: string | null
}

export type CompanyProfile = {
  company_key: string
  profile_week_id: string
  captured_at: string
  country_code: string
  country_name: string
  register_type: string
  register_type_name: string
  reg_co: string
  org_no: string
  enterprise_name: string
  enterprise_address: string
  start_date: string | null
  end_date: string | null
  status_name: string
  first_seen_week_id: string
  last_seen_week_id: string
  is_current: boolean
  scope_count: number
}

export type CompanyRegistration = {
  company_key: string
  profile_week_id: string
  app_seq_no: string
  org_no: string
  enterprise_name: string
  enterprise_address: string
  start_date: string | null
  end_date: string | null
  status_name: string
  scope_count: number
}

export type CompanyScope = {
  company_key: string
  profile_week_id: string
  app_seq_no: string
  hs_code: string
  hs_code_name: string
  ciq_code: string
  ciq_code_name: string
}

export type CategoryProfile = {
  category_key: string
  dimension: Dimension
  register_type: string
  code: string
  name: string
  name_count: number
  first_seen_week_id: string
  last_seen_week_id: string
  is_current: boolean
  company_count: number
  country_count: number
}

export type CategoryCompany = {
  category_key: string
  country_code: string
  company_key: string
  reg_co: string
  enterprise_name: string
  scope_count: number
}

export type CategoryName = {
  category_key: string
  name: string
  company_count: number | null
  scope_count: number | null
}

export type Page<T> = { rows: T[]; total: number }
