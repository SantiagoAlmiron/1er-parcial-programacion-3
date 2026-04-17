// Importaciones
import type { ICategory } from "../../../types/category";
import type { Product } from "../../../types/product";
import type { ICart } from "../../../types/cart";
import { getCategories, PRODUCTS } from "../../../data/data";
import { contarProductosCarrito, guardarCarrito, obtenerCarrito } from "../../../utils/cartStorage";

// Selectores
const contenedorCategorias = document.querySelector<HTMLUListElement>("#lista-categorias");
const contenedorProductos = document.querySelector<HTMLElement>("#contenedor-productos");
const formBusqueda = document.querySelector<HTMLFormElement>("#form-busqueda");
const inputBusqueda = document.querySelector<HTMLInputElement>("#buscar");
const resumenProductos = document.querySelector<HTMLParagraphElement>("#resumen-productos");
const botonCarrito = document.querySelector<HTMLButtonElement>("#boton-carrito");
const contadorCarrito = document.querySelector<HTMLSpanElement>("#contador-carrito");


//Variables
const productos: Product[] = PRODUCTS;
const categorias: ICategory[] = getCategories();
const carrito: ICart = obtenerCarrito();
let categoriaActiva: string = "Todos";
const rutaCarrito: string = "../cart/cart.html";


// Métodos

const obtenerCantidadProductosCarrito = (): number => {
  return contarProductosCarrito(carrito);
};

const actualizarContadorCarrito = (): void => {
  if (!contadorCarrito) {
    return;
  }

  // Actualizamos el numero que se ve en el icono del carrito.
  contadorCarrito.textContent = obtenerCantidadProductosCarrito().toString();
};

const irAlCarrito = (): void => {
  // El icono del carrito funciona como boton y redirige a la vista del carrito.
  window.location.href = rutaCarrito;
};

const formatoMoneda: Intl.NumberFormat = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

const actualizarResumen = (cantidad: number): void => {
  if (!resumenProductos) {
    return;
  }

  const etiquetaCategoria: string = categoriaActiva === "Todos" ? "todas las categorías" : categoriaActiva;
  resumenProductos.textContent = `${cantidad} producto(s) en ${etiquetaCategoria.toLowerCase()}.`;
};

const crearCardProducto = (producto: Product): HTMLElement => {
  const article: HTMLElement = document.createElement("article");
  article.className = "product-card";
  article.innerHTML = `
    <img src="${producto.imagen}" alt="${producto.nombre}">
    <div class="product-body">
      <span class="product-category">${producto.categorias.map((c) => c.nombre).join(", ")}</span>
      <h3 class="product-title">${producto.nombre}</h3>
      <p class="product-description">${producto.descripcion}</p>
      <div class="product-footer">
        <p class="product-price">${formatoMoneda.format(producto.precio)}</p>
        <button type="button" data-id="${producto.id}">Agregar</button>
      </div>
    </div>
  `;

  const botonAgregar: HTMLButtonElement | null = article.querySelector<HTMLButtonElement>("button");
    botonAgregar?.addEventListener("click", () => {
      agregarProductoAlCarrito(producto.id);
    });

  return article;
};

const cargarProductos = (listaProductos: Product[]): void => {
  if (!contenedorProductos) {
    return;
  }

  contenedorProductos.innerHTML = "";

  if (listaProductos.length === 0) {
    contenedorProductos.innerHTML = `
      <p class="empty-state">No se encontraron productos para la búsqueda aplicada.</p>
    `;
    actualizarResumen(0);
    return;
  }

  listaProductos.forEach((producto: Product) => {
    const card: HTMLElement = crearCardProducto(producto);
    contenedorProductos.appendChild(card);
  });

  actualizarResumen(listaProductos.length);
};

const cargarCategorias = (): void => {
  if (!contenedorCategorias) {
    return;
  }

  contenedorCategorias.innerHTML = "";

  const itemTodos: HTMLLIElement = document.createElement("li");
  itemTodos.innerHTML = `
    <a
      href="#contenedor-productos"
      class="category-link${categoriaActiva === "Todos" ? " is-active" : ""}"
      data-categoria="Todos"
    >
      Todos
    </a>
  `;
  contenedorCategorias.appendChild(itemTodos);

  categorias.forEach((categoria: ICategory) => {
    const item: HTMLLIElement = document.createElement("li");
    item.innerHTML = `
      <a
        href="#contenedor-productos"
        class="category-link${categoria.nombre === categoriaActiva ? " is-active" : ""}"
        data-categoria="${categoria.nombre}"
      >
        ${categoria.nombre}
      </a>
    `;
    contenedorCategorias.appendChild(item);
  });
};

const obtenerProductosFiltrados = (): Product[] => {
  const termino: string = inputBusqueda ? inputBusqueda.value.trim().toLowerCase() : "";

  return productos.filter((producto: Product) => {
    const coincideCategoria: boolean = categoriaActiva === "Todos" || producto.categorias.some((c) => c.nombre === categoriaActiva);
    const coincideBusqueda: boolean = producto.nombre.toLowerCase().includes(termino);

    return coincideCategoria && coincideBusqueda;
  });
};

const refrescarVista = (): void => {
  cargarCategorias();
  cargarProductos(obtenerProductosFiltrados());
};

const inicializarEventos = (): void => {
  if (!contenedorCategorias) {
    return;
  }

  contenedorCategorias.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const link = target.closest<HTMLAnchorElement>("a[data-categoria]");

    if (!link) {
      return;
    }

    const nuevaCategoria = link.dataset.categoria;

    if (!nuevaCategoria) {
      return;
    }

    event.preventDefault();
    categoriaActiva = nuevaCategoria;
    refrescarVista();
  });


  if (formBusqueda) {
    formBusqueda.addEventListener("submit", (event) => {
      event.preventDefault();
      cargarProductos(obtenerProductosFiltrados());
    });
  }

  if (inputBusqueda) {
    inputBusqueda.addEventListener("input", () => {
      cargarProductos(obtenerProductosFiltrados());
    });
  }

  if (botonCarrito) {
    botonCarrito.addEventListener("click", irAlCarrito);
  }
};

const inicializarTienda = (): void => {
  if (!contenedorCategorias || !contenedorProductos) {
    return;
  }

  inicializarEventos();
  refrescarVista();
  actualizarContadorCarrito();
};

const agregarProductoAlCarrito = (idProducto: number): void => {
  const producto: Product | undefined = productos.find((p) => p.id === idProducto);
  if (!producto) {
    return;
  }

  const itemExistente = carrito.products.find((item) => item.product.id === idProducto);

  if (itemExistente) {
    itemExistente.cantidad += 1;
  } else {
    carrito.products = [...carrito.products, { product: producto, cantidad: 1 }];
  }

  // Guardamos el carrito actualizado para poder recuperarlo en otra pantalla.
  guardarCarrito(carrito);

  // Reflejamos en el navbar la nueva cantidad de productos agregados.
  actualizarContadorCarrito();
};

document.addEventListener("DOMContentLoaded", inicializarTienda);
