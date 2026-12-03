import { useDispatch } from "react-redux";
import { Trash2 } from "lucide-react";
import { deleteItem } from "./CartSlice";
import { useT } from "../../i18n/LanguageContext";

function DeleteItem({ id }) {
  const dispatch = useDispatch();
  const { t } = useT();

  return (
    <button
      type="button"
      onClick={() => dispatch(deleteItem(id))}
      aria-label={t("cart.remove")}
      className="grid h-8 w-8 place-items-center rounded-full text-char-600 transition-colors hover:bg-terra-50 hover:text-terra-600"
    >
      <Trash2 size={16} />
    </button>
  );
}

export default DeleteItem;
