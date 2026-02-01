import getRequestConfig, {
  LOCALES,
  DEFAULT_LOCALE,
  type Locale,
} from "@/lib/i18n/request";

export const locales = LOCALES;
export type { Locale };
export const defaultLocale = DEFAULT_LOCALE;

export default getRequestConfig;