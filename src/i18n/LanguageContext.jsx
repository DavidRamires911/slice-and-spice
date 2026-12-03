import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { translations } from "./translations";

const STORAGE_KEY = "ss-lang";
const LanguageContext = createContext(null);

function initialLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "pt" || saved === "en") return saved;
  return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
}

// Lets code outside React (route actions, services) know the active language.
export function getCurrentLang() {
  return document.documentElement.lang === "en" ? "en" : "pt";
}

function interpolate(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      // "key.one" is used for a count of 1, when it exists
      const k = vars?.count === 1 && translations[lang][`${key}.one`] ? `${key}.one` : key;
      const str = translations[lang][k] ?? translations.pt[k];
      if (str === undefined) {
        if (import.meta.env.DEV) console.warn(`Missing translation: ${key}`);
        return key;
      }
      return interpolate(str, vars);
    },
    [lang],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useT must be used inside LanguageProvider");
  return ctx;
}
