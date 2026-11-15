import Link from "next/link";
import { ShoppingCart } from "lucide-react";

type CartButtonProps = {
  count?: number;
};

// Carrito de la barra. Sofía le pone el número de productos en feature/cart
export default function CartButton({ count = 0 }: CartButtonProps) {
  return (
    <Link href="/cart" prefetch={false} aria-label="Cart" className="btn btn-ghost btn-square relative size-11 lg:size-13">
      <ShoppingCart className="size-5" strokeWidth={1.75} />
      {count > 0 && <span className="badge badge-accent badge-xs absolute top-2 right-1.5">{count}</span>}
    </Link>
  );
}
