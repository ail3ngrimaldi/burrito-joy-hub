import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/contexts/I18nContext";
import { useProductStock } from "@/hooks/useProductStock";
import { getNextCutoff, getTotalStock, splitDuration } from "@/lib/ordering";

const pad = (n: number) => String(n).padStart(2, "0");

/** Barra fina bajo el navbar: stock de la tanda, cierre de pedidos y fecha de entrega. */
const TopBar = () => {
  const { t } = useI18n();
  const { data: stockMap, isLoading, isError } = useProductStock();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { cutoff, deliveryLabel } = useMemo(() => getNextCutoff(now), [now]);
  const left = splitDuration(cutoff.getTime() - now.getTime());
  const totalStock = getTotalStock(stockMap);

  let stockText = t("top.stock", { n: totalStock });
  if (isLoading) stockText = t("top.stockChecking");
  else if (!isError && totalStock === 0) stockText = t("top.stockOut");

  const units = [
    { v: left.d, u: "d" },
    { v: left.h, u: "h" },
    { v: left.m, u: "m" },
    { v: left.s, u: "s" },
  ];

  return (
    <div className="bg-brand-orange text-brand-cream">
      <div className="mx-auto flex h-8 max-w-[1400px] items-center justify-between gap-4 px-4 md:px-8 text-[11px] md:text-xs">
        {!isError ? (
          <p className="flex min-w-0 items-center gap-2 truncate font-medium">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-brand-cream opacity-60 motion-safe:animate-ping [animation-duration:2.4s]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-cream" />
            </span>
            <span className="truncate sm:hidden">{isLoading || totalStock === 0 ? stockText : t("top.stockShort", { n: totalStock })}</span>
            <span className="hidden truncate sm:inline">{stockText}</span>
          </p>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-3 font-medium">
          <span className="hidden lg:inline">{t("top.closes")}</span>
          <span className="hidden lg:inline opacity-50">·</span>
          <span className="opacity-80">{t("top.closesIn")}</span>
          <span className="flex items-center gap-1 tabular-nums" aria-live="off">
            {units.map(({ v, u }, i) => (
              <span key={u} className={`items-baseline ${i === 3 ? "hidden sm:flex" : "flex"}`}>
                <span className="rounded bg-brand-cream/15 px-1 py-px font-semibold">{pad(v)}</span>
                <span className="ml-px opacity-70">{u}</span>
              </span>
            ))}
          </span>
          <span className="hidden md:inline opacity-50">·</span>
          <span className="hidden md:inline">{t("top.delivery", { date: deliveryLabel })}</span>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
