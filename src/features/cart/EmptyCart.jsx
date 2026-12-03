import { useT } from "../../i18n/LanguageContext";
import Button from "../../ui/Button";
import PizzaSpinner from "../../ui/PizzaSpinner";

function EmptyCart() {
  const { t } = useT();

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <PizzaSpinner size={88} className="mb-6 opacity-90 [animation-duration:12s]" />
      <h1 className="h-display mb-2 text-3xl">{t("cart.emptyTitle")}</h1>
      <p className="mb-8 text-char-600">{t("cart.emptyText")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/menu">{t("cart.toMenu")}</Button>
        <Button to="/build" variant="secondary">
          {t("nav.build")}
        </Button>
      </div>
    </div>
  );
}

export default EmptyCart;
