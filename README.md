<p align="left">
  <img src="public/logo.svg" alt="Cartgo logo" width="56" height="56" />
</p>

# Cartgo

Desarrollado por [Faundezz21](https://github.com/Faundezz21) · [Portafolio](https://cfdevelopment.cl)

<p align="left">
  <a href="https://cartgo.cfdevelopment.cl"><img src="https://img.shields.io/badge/Demo_en_vivo-cartgo.cfdevelopment.cl-E5243B?style=for-the-badge&logo=vercel&logoColor=white" alt="Demo en vivo" /></a>
</p>

Tienda ecommerce Full Stack hecha con **Next.js 15 (React 19) + TypeScript + MySQL**, desplegada en **Vercel**.

<p align="center">
  <img src="docs/captura.webp" alt="Portada de la tienda Cartgo con banners, categorías y ofertas del día" width="100%" />
</p>


## Funcionalidades

**Tienda**
- Portada con banners de promociones, categorías, ofertas del día con cuenta regresiva, más vendidos y novedades
- Catálogo con búsqueda, filtros (categoría, precio, ofertas, stock), orden y paginación
- Ficha de producto con stock, descuento, cuotas sin interés, reseñas y productos relacionados
- Carro con cantidades, cupones de descuento y barra de envío gratis
- Checkout con validación y control de stock en una transacción, 3 métodos de pago
- Registro, inicio de sesión, mi cuenta, seguimiento y cancelación de pedidos
- Favoritos y newsletter
- Diseño adaptable a celular

**Panel de administración** (`/admin`)
- Resumen con ingresos, pedidos, ticket promedio, ventas de 7 días, más vendidos y stock bajo
- Productos: crear, editar, ocultar, eliminar y subir imágenes
- Precios: edición en la tabla y ajustes masivos (subir/bajar %, monto fijo, ofertas, redondeo a 990)
- Pedidos con cambio de estado y reposición de stock, categorías, clientes (roles) y cupones

## Requisitos

- Node.js 20 o superior
- MySQL 8 (por ejemplo, el de Laragon)

## Instalación

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Luego abre http://localhost:3000

- `npm run db:setup` crea la base `cartgo`, las tablas y los datos de ejemplo (si ya hay productos, no los duplica).
- La conexión a MySQL y la clave de sesión se configuran en `.env` (usa `.env.example` como base y cambia `SESSION_SECRET`).

Para producción:

```bash
npm run build
npm start
```

## Cuentas de demo

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@cartgo.test` | `Admin123!` |
| Cliente | `cliente@cartgo.test` | `Cliente123!` |

Cupones: `BIENVENIDA10` (10%) y `ENVIO5000` ($5.000 sobre $30.000).

## Estructura

```
app/(tienda)/      páginas de la tienda
app/admin/         panel de administración
app/actions/       acciones del servidor (carro, pedidos, sesión, admin)
components/        componentes de React
lib/               conexión a MySQL, sesión, carro, catálogo y utilidades
database/          esquema SQL
scripts/           script de instalación de la base de datos
uploads/products/  imágenes de productos (fotos de Unsplash)
```

La configuración de la tienda (envío gratis, cuotas, IVA, contacto) está en `lib/config.ts`.

## Licencia

Distribuido bajo licencia **MIT**. Ver [`LICENSE`](LICENSE).
