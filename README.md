# Food Store - Primer Parcial Programacion 3

Este proyecto es una aplicacion frontend hecha con Vite, TypeScript, HTML y CSS para el primer parcial de Programacion 3.

La idea principal es simular una tienda de comidas donde se pueden ver productos, buscar por nombre, filtrar por categoria y agregar productos a un carrito. El carrito se guarda en `localStorage`, por eso los productos siguen cargados aunque se cambie de pagina dentro del sitio.

## Funcionalidades

- Catalogo de productos generado desde datos locales.
- Busqueda de productos por nombre.
- Filtro por categoria.
- Carrito de compras con persistencia en `localStorage`.
- Vista de carrito con nombre, precio, cantidad y total de la compra.
- Opcion para eliminar unidades del carrito o vaciarlo completo.

## Tecnologias usadas

- HTML5
- CSS3
- TypeScript
- Vite
- localStorage

## Como ejecutar el proyecto

Primero hay que instalar las dependencias:

```bash
pnpm install
```

Despues se levanta el servidor de desarrollo:

```bash
pnpm dev
```

La aplicacion se puede abrir desde la URL que muestra la terminal, normalmente:

```bash
http://localhost:5173
```

## Build

Para generar la version final del proyecto:

```bash
pnpm build
```

## Estructura principal

Las partes mas importantes del parcial estan en:

- `src/pages/store/home`: pagina del catalogo.
- `src/pages/store/cart`: pagina del carrito.
- `src/data/data.ts`: productos y categorias.
- `src/types`: interfaces usadas por TypeScript.

## Nota

Este trabajo no usa backend. Los datos estan cargados en archivos locales y el carrito se guarda en el navegador usando `localStorage`, como pide la consigna del parcial.
