import { useT } from "../i18n/LanguageContext";

function LanguageToggle() {
  const { lang, setLang } = useT();

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex rounded-full border border-cream-50/20 p-0.5 text-xs font-bold"
    >
      {["pt", "en"].map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
            lang === l
              ? "bg-cream-50 text-char-900"
              : "text-cream-200 hover:text-cream-50"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export default LanguageToggle;
