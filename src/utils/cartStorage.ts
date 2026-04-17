import type { ICart } from "../types/cart";
import type { CartItem, Product } from "../types/product";

const CART_KEY = "carrito";

type StoredCartItem = CartItem | Product;

interface StoredCart {
  products?: StoredCartItem[];
}

const crearCarritoVacio = (): ICart => ({ products: [] });

export function guardarCarrito(carrito: ICart): void {
  localStorage.setItem(CART_KEY, JSON.stringify(carrito));
}

export function obtenerCarrito(): ICart {
  const carritoGuardado = localStorage.getItem(CART_KEY);

  if (!carritoGuardado) {
    const carritoInicial = crearCarritoVacio();
    guardarCarrito(carritoInicial);
    return carritoInicial;
  }

  try {
    const carritoParseado = JSON.parse(carritoGuardado) as StoredCart;

    if (!Array.isArray(carritoParseado.products)) {
      return crearCarritoVacio();
    }

    const carritoNormalizado: ICart = {
      products: carritoParseado.products.reduce<CartItem[]>((items, item) => {
        const itemCarrito: CartItem = "product" in item ? item : { product: item, cantidad: 1 };
        const itemExistente = items.find((actual) => actual.product.id === itemCarrito.product.id);

        if (itemExistente) {
          itemExistente.cantidad += itemCarrito.cantidad;
        } else {
          items.push({ ...itemCarrito });
        }

        return items;
      }, [])
    };

    guardarCarrito(carritoNormalizado);
    return carritoNormalizado;
  } catch {
    localStorage.removeItem(CART_KEY);
    return crearCarritoVacio();
  }
}

export function contarProductosCarrito(carrito: ICart): number {
  return carrito.products.reduce((total, item) => total + item.cantidad, 0);
}
