import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useI18n } from "@/contexts/I18nContext";

/** Carrito flotante abajo a la derecha, con la cantidad de burritos. */
const FloatingCart = () => {
  const { totalItems, openCart } = useCart();
  const { t } = useI18n();

  return (
    <button
      onClick={openCart}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl ring-4 ring-background/60 transition-all duration-300 hover:-translate-y-1 hover:bg-accent md:bottom-6 md:right-6"
      aria-label={`${t("floating.cart")} (${totalItems})`}
    >
      <ShoppingBag className="h-5 w-5" />
      {totalItems > 0 && (
        <motion.span
          key={totalItems}
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold tabular-nums text-accent-foreground"
        >
          {totalItems}
        </motion.span>
      )}
    </button>
  );
};

export default FloatingCart;
