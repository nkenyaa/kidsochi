import { ru, TranslationKeys } from './ru';

// Supported locales
export type Locale = 'ru';

// Translations map
const translations: Record<Locale, TranslationKeys> = {
  ru,
};

// Current locale (default to Russian)
let currentLocale: Locale = 'ru';

// Get current locale
export const getLocale = (): Locale => currentLocale;

// Set locale
export const setLocale = (locale: Locale): void => {
  if (translations[locale]) {
    currentLocale = locale;
  }
};

// Translation function with nested key support
type NestedKeyOf<T> = T extends object
  ? { [K in keyof T]: K extends string
      ? T[K] extends object
        ? `${K}.${NestedKeyOf<T[K]>}` | K
        : K
      : never
    }[keyof T]
  : never;

export type TranslationKey = NestedKeyOf<TranslationKeys>;

// Get nested value by path
const getNestedValue = (obj: Record<string, unknown>, path: string): string => {
  const keys = path.split('.');
  let current: unknown = obj;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path; // Return key if not found
    }
  }
  
  return typeof current === 'string' ? current : path;
};

// Main translation function
export const t = (key: string, params?: Record<string, string | number>): string => {
  const translation = getNestedValue(translations[currentLocale] as unknown as Record<string, unknown>, key);
  
  if (params) {
    return Object.entries(params).reduce(
      (result, [paramKey, value]) => result.replace(`{${paramKey}}`, String(value)),
      translation
    );
  }
  
  return translation;
};

// Hook for using translations in React
export const useTranslation = () => {
  return { t, locale: currentLocale, setLocale };
};

// Export translations for direct access
export { ru };
export type { TranslationKeys };
