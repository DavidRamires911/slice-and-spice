import { useRouteError } from "react-router-dom";
import { useT } from "../i18n/LanguageContext";
import Button from "./Button";
import LogoMark from "./LogoMark";
import LinkButton from "./LinkButton";

function Error() {
  const error = useRouteError();
  const { t } = useT();

  const message = error?.message ?? "";
  let text = error?.data || message;
  if (message.startsWith("not-found:"))
    text = t("error.orderNotFound", { id: message.split(":")[1] });
  else if (error?.status === 404) text = t("error.pageNotFound");

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
      <LogoMark className="mb-6 h-24 w-24 -rotate-12 drop-shadow-lg" />
      <h1 className="h-display mb-3 text-3xl">{t("error.title")}</h1>
      <p className="mb-8 text-char-600">{text}</p>
      <div className="flex items-center gap-4">
        <Button to="/menu">{t("error.toMenu")}</Button>
        <LinkButton to="-1">&larr; {t("common.back")}</LinkButton>
      </div>
    </div>
  );
}

export default Error;
