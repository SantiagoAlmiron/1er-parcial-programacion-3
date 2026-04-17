import type { ICart } from "../../../types/cart";
import type { CartItem } from "../../../types/product";
import { contarProductosCarrito, guardarCarrito, obtenerCarrito } from "../../../utils/cartStorage";

const listaCarrito = document.querySelector<HTMLDivElement>("#lista-carrito");
const cantidadTotalCarrito = document.querySelector<HTMLParagraphElement>("#cantidad-total-carrito");
const resumenCantidadCarrito = document.querySelector<HTMLElement>("#resumen-cantidad-carrito");
const resumenTotalCarrito = document.querySelector<HTMLElement>("#resumen-total-carrito");
const botonVaciarCarrito = document.querySelector<HTMLButtonElement>("#vaciar-carrito");

const formatoMoneda: Intl.NumberFormat = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

const calcularCantidadTotal = (productos: CartItem[]): number => {
  return contarProductosCarrito({ products: productos });
};

const calcularImporteTotal = (productos: CartItem[]): number => {
  return productos.reduce((total: number, item: CartItem) => {
    return total + item.product.precio * item.cantidad;
  }, 0);
};

const actualizarResumenCarrito = (productos: CartItem[]): void => {
  const cantidadTotal: number = calcularCantidadTotal(productos);
  const importeTotal: number = calcularImporteTotal(productos);

  // Estos valores muestran la cantidad total y el precio final del carrito.
  if (cantidadTotalCarrito) {
    cantidadTotalCarrito.textContent = `${cantidadTotal} producto(s)`;
  }

  if (resumenCantidadCarrito) {
    resumenCantidadCarrito.textContent = cantidadTotal.toString();
  }

  if (resumenTotalCarrito) {
    resumenTotalCarrito.textContent = formatoMoneda.format(importeTotal);
  }
};

const eliminarProductoDelCarrito = (idProducto: number): void => {
  const carrito: ICart = obtenerCarrito();
  const itemExistente = carrito.products.find((item: CartItem) => item.product.id === idProducto);

  if (!itemExistente) {
    return;
  }

  itemExistente.cantidad -= 1;

  const carritoActualizado: ICart = {
    products: carrito.products.filter((item: CartItem) => item.cantidad > 0)
  };

  guardarCarrito(carritoActualizado);
  renderizarCarrito();
};

const crearItemCarrito = (item: CartItem): HTMLElement => {
  const articulo: HTMLElement = document.createElement("article");
  articulo.className = "cart-item";
  articulo.innerHTML = `
    <img src="${item.product.imagen}" alt="${item.product.nombre}">
    <div class="cart-item-info">
      <h3>${item.product.nombre}</h3>
      <p>${formatoMoneda.format(item.product.precio)} por unidad</p>
    </div>
    <div class="cart-item-quantity">
      <span>Cantidad</span>
      <strong>${item.cantidad}</strong>
    </div>
    <p class="cart-item-subtotal">${formatoMoneda.format(item.product.precio * item.cantidad)}</p>
    <button type="button" class="cart-item-remove">Eliminar</button>
  `;

  const botonEliminar = articulo.querySelector<HTMLButtonElement>(".cart-item-remove");
  botonEliminar?.addEventListener("click", () => {
    eliminarProductoDelCarrito(item.product.id);
  });

  return articulo;
};

const renderizarCarrito = (): void => {
  if (!listaCarrito) {
    return;
  }

  const carrito: ICart = obtenerCarrito();

  listaCarrito.innerHTML = "";
  actualizarResumenCarrito(carrito.products);

  if (carrito.products.length === 0) {
    listaCarrito.innerHTML = `
      <p class="empty-state">Todavia no agregaste productos al carrito.</p>
    `;
    return;
  }

  carrito.products.forEach((item: CartItem) => {
    listaCarrito.appendChild(crearItemCarrito(item));
  });
};

const vaciarCarrito = (): void => {
  // Dejamos el carrito vacio tambien en localStorage.
  guardarCarrito({ products: [] });
  renderizarCarrito();
};

const inicializarCarrito = (): void => {
  renderizarCarrito();
  botonVaciarCarrito?.addEventListener("click", vaciarCarrito);
};

document.addEventListener("DOMContentLoaded", inicializarCarrito);
