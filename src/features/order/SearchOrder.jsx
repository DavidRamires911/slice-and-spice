import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";

function SearchOrder({ compact = false }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useT();

  function handleSubmit(e) {
    e.preventDefault();
    const id = query.trim().replace(/^#/, "").toUpperCase();
    if (!id) return;
    navigate(`/order/${id}`);
    setQuery("");
  }

  return (
    <form onSubmit={handleSubmit} className="relative" role="search">
      <Search
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cream-300"
      />
      <input
        aria-label={t("search.placeholder")}
        placeholder={t("search.placeholder")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={`rounded-full border border-cream-50/15 bg-cream-50/10 py-2 pl-9 pr-3 text-sm text-cream-50 transition-all duration-300 placeholder:text-cream-300/70 focus:border-terra-400 focus:bg-cream-50/15 focus:outline-none ${
          compact ? "w-36 focus:w-44" : "w-52 focus:w-64"
        }`}
      />
    </form>
  );
}

export default SearchOrder;
