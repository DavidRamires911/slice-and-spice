import { Clock, MapPin, Phone, Mail } from "lucide-react";
import { OPENING_HOURS, RESTAURANT } from "../data/restaurant";
import { useT } from "../i18n/LanguageContext";
import { isSupabaseEnabled } from "../services/supabase";
import Logo from "./Logo";

function Footer() {
  const { t } = useT();

  return (
    <footer className="paper-dark mt-20 bg-char-900 text-cream-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-cream-300/80">{t("footer.tagline")}</p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-serif text-lg text-cream-50">{t("footer.visit")}</h3>
          <p className="flex items-start gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-terra-400" />
            {RESTAURANT.street}
            <br />
            {RESTAURANT.postcode} {RESTAURANT.city}
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-serif text-lg text-cream-50">{t("footer.hours")}</h3>
          <p className="flex items-center gap-2">
            <Clock size={16} className="text-terra-400" />
            {t("footer.everyDay")} · {OPENING_HOURS.open}–{OPENING_HOURS.close}
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="font-serif text-lg text-cream-50">{t("footer.contact")}</h3>
          <a
            href={`tel:${RESTAURANT.phone.replace(/\s/g, "")}`}
            className="flex items-center gap-2 hover:text-cream-50"
          >
            <Phone size={16} className="text-terra-400" /> {RESTAURANT.phone}
          </a>
          <a
            href={`mailto:${RESTAURANT.email}`}
            className="flex items-center gap-2 hover:text-cream-50"
          >
            <Mail size={16} className="text-terra-400" /> {RESTAURANT.email}
          </a>
        </div>
      </div>
      <div className="border-t border-cream-50/10 px-6 py-4 text-center text-xs text-cream-300/60">
        © {new Date().getFullYear()} Slice & Spice · {t("footer.demo")} ·{" "}
        {isSupabaseEnabled ? "Supabase ✓" : t("footer.localMode")} · Photos:
        Unsplash · Map: © OpenStreetMap
      </div>
    </footer>
  );
}

export default Footer;
