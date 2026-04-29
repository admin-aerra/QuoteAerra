// ========================================
// Currency & Locale Configuration
// ========================================
import { getData } from 'country-list'
import currencySymbolMap from 'currency-symbol-map'

// Common currencies with their display info
export const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar', symbol: '$' },
  { value: 'EUR', label: 'EUR - Euro', symbol: '€' },
  { value: 'GBP', label: 'GBP - British Pound', symbol: '£' },
  { value: 'INR', label: 'INR - Indian Rupee', symbol: '₹' },
  { value: 'AUD', label: 'AUD - Australian Dollar', symbol: 'A$' },
  { value: 'CAD', label: 'CAD - Canadian Dollar', symbol: 'C$' },
  { value: 'JPY', label: 'JPY - Japanese Yen', symbol: '¥' },
  { value: 'CNY', label: 'CNY - Chinese Yuan', symbol: '¥' },
  { value: 'CHF', label: 'CHF - Swiss Franc', symbol: 'CHF' },
  { value: 'SEK', label: 'SEK - Swedish Krona', symbol: 'kr' },
  { value: 'NZD', label: 'NZD - New Zealand Dollar', symbol: 'NZ$' },
  { value: 'SGD', label: 'SGD - Singapore Dollar', symbol: 'S$' },
  { value: 'HKD', label: 'HKD - Hong Kong Dollar', symbol: 'HK$' },
  { value: 'NOK', label: 'NOK - Norwegian Krone', symbol: 'kr' },
  { value: 'KRW', label: 'KRW - South Korean Won', symbol: '₩' },
  { value: 'TRY', label: 'TRY - Turkish Lira', symbol: '₺' },
  { value: 'RUB', label: 'RUB - Russian Ruble', symbol: '₽' },
  { value: 'BRL', label: 'BRL - Brazilian Real', symbol: 'R$' },
  { value: 'ZAR', label: 'ZAR - South African Rand', symbol: 'R' },
  { value: 'MXN', label: 'MXN - Mexican Peso', symbol: 'MX$' },
  { value: 'AED', label: 'AED - UAE Dirham', symbol: 'د.إ' },
  { value: 'SAR', label: 'SAR - Saudi Riyal', symbol: '﷼' },
  { value: 'THB', label: 'THB - Thai Baht', symbol: '฿' },
  { value: 'MYR', label: 'MYR - Malaysian Ringgit', symbol: 'RM' },
  { value: 'IDR', label: 'IDR - Indonesian Rupiah', symbol: 'Rp' },
  { value: 'PHP', label: 'PHP - Philippine Peso', symbol: '₱' },
  { value: 'PKR', label: 'PKR - Pakistani Rupee', symbol: '₨' },
  { value: 'BDT', label: 'BDT - Bangladeshi Taka', symbol: '৳' },
  { value: 'VND', label: 'VND - Vietnamese Dong', symbol: '₫' },
  { value: 'EGP', label: 'EGP - Egyptian Pound', symbol: 'E£' },
  { value: 'NGN', label: 'NGN - Nigerian Naira', symbol: '₦' },
  { value: 'ARS', label: 'ARS - Argentine Peso', symbol: 'AR$' },
  { value: 'CLP', label: 'CLP - Chilean Peso', symbol: 'CL$' },
  { value: 'COP', label: 'COP - Colombian Peso', symbol: 'CO$' },
  { value: 'PEN', label: 'PEN - Peruvian Sol', symbol: 'S/' },
  { value: 'ILS', label: 'ILS - Israeli Shekel', symbol: '₪' },
  { value: 'QAR', label: 'QAR - Qatari Riyal', symbol: '﷼' },
  { value: 'KWD', label: 'KWD - Kuwaiti Dinar', symbol: 'KD' },
  { value: 'BHD', label: 'BHD - Bahraini Dinar', symbol: 'BD' },
  { value: 'OMR', label: 'OMR - Omani Rial', symbol: '﷼' },
  { value: 'JOD', label: 'JOD - Jordanian Dinar', symbol: 'JD' },
  { value: 'LKR', label: 'LKR - Sri Lankan Rupee', symbol: '₨' },
  { value: 'NPR', label: 'NPR - Nepalese Rupee', symbol: '₨' },
  { value: 'MMK', label: 'MMK - Myanmar Kyat', symbol: 'K' },
  { value: 'KES', label: 'KES - Kenyan Shilling', symbol: 'KSh' },
  { value: 'GHS', label: 'GHS - Ghanaian Cedi', symbol: 'GH₵' },
  { value: 'TZS', label: 'TZS - Tanzanian Shilling', symbol: 'TSh' },
  { value: 'UGX', label: 'UGX - Ugandan Shilling', symbol: 'USh' },
  { value: 'MAD', label: 'MAD - Moroccan Dirham', symbol: 'DH' },
  { value: 'TWD', label: 'TWD - New Taiwan Dollar', symbol: 'NT$' },
] as const

export type CurrencyCode = (typeof CURRENCIES)[number]['value']

// Get all countries with codes
export const COUNTRIES = getData().map((country) => ({
  value: country.code,
  label: country.name,
}))

// Currency to locale mapping for proper number formatting
export const CURRENCY_LOCALE_MAP: Record<string, string> = {
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
  INR: 'en-IN',
  AUD: 'en-AU',
  CAD: 'en-CA',
  JPY: 'ja-JP',
  CNY: 'zh-CN',
  CHF: 'de-CH',
  SEK: 'sv-SE',
  NZD: 'en-NZ',
  SGD: 'en-SG',
  HKD: 'en-HK',
  NOK: 'nb-NO',
  KRW: 'ko-KR',
  TRY: 'tr-TR',
  RUB: 'ru-RU',
  BRL: 'pt-BR',
  ZAR: 'en-ZA',
  MXN: 'es-MX',
  AED: 'ar-AE',
  SAR: 'ar-SA',
  THB: 'th-TH',
  MYR: 'ms-MY',
  IDR: 'id-ID',
  PHP: 'fil-PH',
  PKR: 'ur-PK',
  BDT: 'bn-BD',
  VND: 'vi-VN',
  EGP: 'ar-EG',
  NGN: 'en-NG',
  ARS: 'es-AR',
  CLP: 'es-CL',
  COP: 'es-CO',
  PEN: 'es-PE',
  ILS: 'he-IL',
  QAR: 'ar-QA',
  KWD: 'ar-KW',
  BHD: 'ar-BH',
  OMR: 'ar-OM',
  JOD: 'ar-JO',
  LKR: 'si-LK',
  NPR: 'ne-NP',
  MMK: 'my-MM',
  KES: 'en-KE',
  GHS: 'en-GH',
  TZS: 'en-TZ',
  UGX: 'en-UG',
  MAD: 'ar-MA',
  TWD: 'zh-TW',
}

// Country to Currency Mapping
export const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  US: 'USD',
  GB: 'GBP',
  DE: 'EUR',
  FR: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  IN: 'INR',
  AU: 'AUD',
  CA: 'CAD',
  JP: 'JPY',
  CN: 'CNY',
  CH: 'CHF',
  SE: 'SEK',
  NZ: 'NZD',
  SG: 'SGD',
  HK: 'HKD',
  NO: 'NOK',
  KR: 'KRW',
  TR: 'TRY',
  RU: 'RUB',
  BR: 'BRL',
  ZA: 'ZAR',
  MX: 'MXN',
  AE: 'AED',
  SA: 'SAR',
  TH: 'THB',
  MY: 'MYR',
  ID: 'IDR',
  PH: 'PHP',
  PK: 'PKR',
  BD: 'BDT',
  VN: 'VND',
  EG: 'EGP',
  NG: 'NGN',
  AR: 'ARS',
  CL: 'CLP',
  CO: 'COP',
  PE: 'PEN',
  IL: 'ILS',
  QA: 'QAR',
  KW: 'KWD',
  BH: 'BHD',
  OM: 'OMR',
  JO: 'JOD',
  LK: 'LKR',
  NP: 'NPR',
  MM: 'MMK',
  KE: 'KES',
  GH: 'GHS',
  TZ: 'TZS',
  UG: 'UGX',
  MA: 'MAD',
  TW: 'TWD',
}

/**
 * Get currency code for a country.
 */
export function getCurrencyForCountry(countryCode: string): string {
  return COUNTRY_CURRENCY_MAP[countryCode] || 'USD'
}

/**
 * Get the currency symbol for a given currency code.
 * Falls back to the currency code if no symbol is found.
 */
export function getCurrencySymbol(currencyCode: string): string {
  const symbol = currencySymbolMap(
    currencyCode as keyof typeof currencySymbolMap
  )
  return symbol || currencyCode
}

/**
 * Get the locale for a given currency code.
 * Falls back to 'en-US' if no locale is mapped.
 */
export function getCurrencyLocale(currencyCode: string): string {
  return CURRENCY_LOCALE_MAP[currencyCode] || 'en-US'
}

/**
 * Get country info by code.
 */
export function getCountryInfo(countryCode: string) {
  return (
    COUNTRIES.find((c) => c.value === countryCode) || {
      value: countryCode,
      label: countryCode,
    }
  )
}

/**
 * Get currency info by code.
 */
export function getCurrencyInfo(currencyCode: string): {
  value: string
  label: string
  symbol: string
} {
  const found = CURRENCIES.find((c) => c.value === currencyCode)
  if (found) return { ...found }

  return {
    value: currencyCode,
    label: currencyCode,
    symbol: getCurrencySymbol(currencyCode),
  }
}
