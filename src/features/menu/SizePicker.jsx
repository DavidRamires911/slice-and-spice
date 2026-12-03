import { useT } from "../../i18n/LanguageContext";

// Segmented control: S / M / L (P / M / G in Portuguese).
function SizePicker({ value, onChange, sizes = ["S", "M", "L"], disabled }) {
  const { t } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t("menu.size")}
      className="inline-flex rounded-full border border-cream-300 bg-cream-200/50 p-0.5"
    >
      {sizes.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          disabled={disabled}
          onClick={() => onChange(s)}
          title={t(`size.${s}.long`)}
          className={`min-w-[2.25rem] rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
            value === s
              ? "bg-char-800 text-cream-50 shadow"
              : "text-char-600 hover:text-char-900"
          }`}
        >
          {t(`size.${s}`)}
        </button>
      ))}
    </div>
  );
}

export default SizePicker;
