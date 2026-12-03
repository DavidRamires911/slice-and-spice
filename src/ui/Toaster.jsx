import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

// Listens for toast() calls (utils/helpers) and shows them stacked at the bottom.
function Toaster() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function onToast(e) {
      const t = e.detail;
      setToasts((list) => [...list.slice(-2), t]);
      setTimeout(
        () => setToasts((list) => list.filter((x) => x.id !== t.id)),
        2800,
      );
    }
    window.addEventListener("ss-toast", onToast);
    return () => window.removeEventListener("ss-toast", onToast);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[1100] flex flex-col items-center gap-2 px-4 md:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex animate-fade-up items-center gap-2 rounded-full bg-char-900 px-5 py-3 text-sm font-medium text-cream-50 shadow-xl"
        >
          {t.type === "error" ? (
            <AlertCircle size={18} className="text-terra-300" />
          ) : (
            <CheckCircle2 size={18} className="text-olive-400" />
          )}
          {t.message}
        </div>
      ))}
    </div>
  );
}

export default Toaster;
