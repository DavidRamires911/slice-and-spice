import { useDispatch } from "react-redux";
import { Minus, Plus } from "lucide-react";
import Button from "../../ui/Button";
import { decreaseItemQuantity, increaseItemQuantity } from "./CartSlice";
import { useT } from "../../i18n/LanguageContext";

function UpdateItemQuantity({ id, currentQuantity }) {
  const dispatch = useDispatch();
  const { t } = useT();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="round"
        aria-label={t("cart.decrease")}
        onClick={() => dispatch(decreaseItemQuantity(id))}
      >
        <Minus size={14} />
      </Button>
      <span className="w-5 text-center text-sm font-bold tabular-nums">
        {currentQuantity}
      </span>
      <Button
        variant="round"
        aria-label={t("cart.increase")}
        onClick={() => dispatch(increaseItemQuantity(id))}
      >
        <Plus size={14} />
      </Button>
    </div>
  );
}

export default UpdateItemQuantity;
