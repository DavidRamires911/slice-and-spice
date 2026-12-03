import { Bike, ChefHat, ClipboardCheck, Flame, PartyPopper } from "lucide-react";
import { STEPS } from "./tracking";
import { useT } from "../../i18n/LanguageContext";

const ICONS = {
  received: ClipboardCheck,
  preparing: ChefHat,
  baking: Flame,
  delivering: Bike,
  delivered: PartyPopper,
};

function StatusTimeline({ stepIndex, stepProgress }) {
  const { t } = useT();

  return (
    <ol className="relative space-y-0">
      {STEPS.map((step, i) => {
        const Icon = ICONS[step];
        const done = i < stepIndex || stepIndex === STEPS.length - 1;
        const current = i === stepIndex && stepIndex < STEPS.length - 1;
        const isLast = i === STEPS.length - 1;

        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span className="absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 -translate-x-1/2 overflow-hidden bg-cream-300">
                <span
                  className="block w-full bg-terra-500 transition-all duration-700"
                  style={{ height: done ? "100%" : current ? `${stepProgress * 100}%` : "0%" }}
                />
              </span>
            )}
            <span
              className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition-colors duration-500 ${
                done
                  ? "border-terra-500 bg-terra-500 text-cream-50"
                  : current
                    ? "border-terra-500 bg-cream-50 text-terra-600"
                    : "border-cream-300 bg-cream-50 text-char-600/50"
              }`}
            >
              {current && <span className="absolute inset-0 animate-pulse_ring rounded-full bg-terra-400" />}
              <Icon size={18} className="relative" />
            </span>
            <div className="pt-1.5">
              <p className={`font-semibold ${done || current ? "text-char-900" : "text-char-600/60"}`}>
                {t(`status.${step}`)}
              </p>
              {current && <p className="text-sm text-char-600">{t(`status.${step}.desc`)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default StatusTimeline;
