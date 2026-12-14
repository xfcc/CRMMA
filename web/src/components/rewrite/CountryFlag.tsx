import flagAr from "flag-icons/flags/4x3/ar.svg"
import flagAu from "flag-icons/flags/4x3/au.svg"
import flagAt from "flag-icons/flags/4x3/at.svg"
import flagBe from "flag-icons/flags/4x3/be.svg"
import flagBy from "flag-icons/flags/4x3/by.svg"
import flagBo from "flag-icons/flags/4x3/bo.svg"
import flagBr from "flag-icons/flags/4x3/br.svg"
import flagCa from "flag-icons/flags/4x3/ca.svg"
import flagCh from "flag-icons/flags/4x3/ch.svg"
import flagCl from "flag-icons/flags/4x3/cl.svg"
import flagCo from "flag-icons/flags/4x3/co.svg"
import flagCr from "flag-icons/flags/4x3/cr.svg"
import flagDk from "flag-icons/flags/4x3/dk.svg"
import flagEs from "flag-icons/flags/4x3/es.svg"
import flagFi from "flag-icons/flags/4x3/fi.svg"
import flagFr from "flag-icons/flags/4x3/fr.svg"
import flagGb from "flag-icons/flags/4x3/gb.svg"
import flagHu from "flag-icons/flags/4x3/hu.svg"
import flagIe from "flag-icons/flags/4x3/ie.svg"
import flagIs from "flag-icons/flags/4x3/is.svg"
import flagIt from "flag-icons/flags/4x3/it.svg"
import flagKz from "flag-icons/flags/4x3/kz.svg"
import flagLt from "flag-icons/flags/4x3/lt.svg"
import flagLv from "flag-icons/flags/4x3/lv.svg"
import flagMg from "flag-icons/flags/4x3/mg.svg"
import flagMx from "flag-icons/flags/4x3/mx.svg"
import flagMn from "flag-icons/flags/4x3/mn.svg"
import flagNa from "flag-icons/flags/4x3/na.svg"
import flagNi from "flag-icons/flags/4x3/ni.svg"
import flagNl from "flag-icons/flags/4x3/nl.svg"
import flagNz from "flag-icons/flags/4x3/nz.svg"
import flagPk from "flag-icons/flags/4x3/pk.svg"
import flagPa from "flag-icons/flags/4x3/pa.svg"
import flagPl from "flag-icons/flags/4x3/pl.svg"
import flagPt from "flag-icons/flags/4x3/pt.svg"
import flagRu from "flag-icons/flags/4x3/ru.svg"
import flagRs from "flag-icons/flags/4x3/rs.svg"
import flagUa from "flag-icons/flags/4x3/ua.svg"
import flagUy from "flag-icons/flags/4x3/uy.svg"
import flagUs from "flag-icons/flags/4x3/us.svg"
import flagZa from "flag-icons/flags/4x3/za.svg"

const countryFlags: Record<string, string> = {
  ARG: flagAr,
  AUS: flagAu,
  AUT: flagAt,
  BEL: flagBe,
  BLR: flagBy,
  BOL: flagBo,
  BRA: flagBr,
  CAN: flagCa,
  CHE: flagCh,
  CHL: flagCl,
  COL: flagCo,
  CRI: flagCr,
  DNK: flagDk,
  ESP: flagEs,
  FIN: flagFi,
  FRA: flagFr,
  GBR: flagGb,
  HUN: flagHu,
  IRL: flagIe,
  ISL: flagIs,
  ITA: flagIt,
  KAZ: flagKz,
  LTU: flagLt,
  LVA: flagLv,
  MDG: flagMg,
  MEX: flagMx,
  MNG: flagMn,
  NAM: flagNa,
  NIC: flagNi,
  NLD: flagNl,
  NZL: flagNz,
  PAK: flagPk,
  PAN: flagPa,
  POL: flagPl,
  PRT: flagPt,
  RUS: flagRu,
  SRB: flagRs,
  UKR: flagUa,
  URY: flagUy,
  USA: flagUs,
  ZAF: flagZa,
}

export function CountryFlag({ countryCode }: { countryCode: string }) {
  const source = countryFlags[countryCode.trim().toUpperCase()]
  if (!source) return <span className="market-country-flag market-country-flag-placeholder" aria-hidden="true" />
  return <img className="market-country-flag" src={source} alt="" aria-hidden="true" />
}
