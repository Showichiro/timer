import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import translation_en from "./en.json";
import translation_ja from "./ja.json";

export const resolveLanguage = (browserLanguage?: string): "ja" | "en" => {
  const normalized = browserLanguage?.trim().toLowerCase() ?? "";
  if (normalized === "ja" || normalized.startsWith("ja-")) {
    return "ja";
  }
  return "en";
};

const browserLanguage =
  typeof window !== "undefined" ? window.navigator.language : undefined;

const resources = {
  ja: {
    translation: translation_ja,
  },
  en: {
    translation: translation_en,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: resolveLanguage(browserLanguage),
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
