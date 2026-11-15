// crea la base de datos, las tablas y los datos de ejemplo
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');

// lee el archivo .env sin dependencias extra
async function loadEnv() {
  try {
    const txt = await readFile(path.join(root, '.env'), 'utf8');
    for (const line of txt.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
    }
  } catch { /* sin archivo .env se usan los valores por defecto */ }
}

const slugify = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

await loadEnv();
const dbName = (process.env.DB_NAME ?? 'cartgo').replace(/`/g, '');
const conn = await mysql.createConnection({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  multipleStatements: true,
});

await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
await conn.query(`USE \`${dbName}\``);
console.log(`✔ Base de datos "${dbName}" lista`);

const schema = (await readFile(path.join(root, 'database', 'schema.sql'), 'utf8')).replace(/^\s*--.*$/gm, '');
await conn.query(schema);
console.log('✔ Tablas creadas');

const [[{ n }]] = await conn.query('SELECT COUNT(*) n FROM products');
if (n > 0) {
  console.log('ℹ Ya existen productos: se omiten los datos de ejemplo.');
  await conn.end();
  process.exit(0);
}

await conn.query('INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)', ['Administrador', 'admin@cartgo.test', await bcrypt.hash('Admin123!', 10), 'admin']);
const [u] = await conn.query('INSERT INTO users (name, email, password_hash, role, phone, address, city) VALUES (?,?,?,?,?,?,?)',
  ['Camila Rojas', 'cliente@cartgo.test', await bcrypt.hash('Cliente123!', 10), 'customer', '+56 9 8765 4321', 'Av. Providencia 1234, Depto 56', 'Santiago']);
const clienteId = u.insertId;
console.log('✔ Usuarios de demo creados');

const categories = [
  ['Tecnología', 'Gadgets, audio y accesorios'],
  ['Hogar', 'Decoración y cocina'],
  ['Moda', 'Ropa, calzado y accesorios'],
  ['Deportes', 'Equipamiento y outdoor'],
  ['Belleza', 'Cuidado personal'],
  ['Libros', 'Lecturas para todos'],
];
const catIds = {};
for (const [name, desc] of categories) {
  const [r] = await conn.query('INSERT INTO categories (name, slug, description) VALUES (?,?,?)', [name, slugify(name), desc]);
  catIds[name] = r.insertId;
}
console.log('✔ Categorías creadas');

// categoria, nombre, precio, precio normal, stock, destacado, descripcion corta
const products = [
  ['Tecnología', 'Audífonos Inalámbricos Pulse', 39990, 54990, 25, 1, 'Cancelación de ruido y 30 h de batería.'],
  ['Tecnología', 'Smartwatch Orbit 2', 69990, 89990, 14, 1, 'Monitor cardíaco, GPS y pantalla AMOLED.'],
  ['Tecnología', 'Parlante Bluetooth Boom', 24990, null, 40, 0, 'Sonido 360°, resistente al agua IPX7.'],
  ['Tecnología', 'Teclado Mecánico Nova', 45990, 52990, 18, 0, 'Switches táctiles e iluminación RGB.'],
  ['Tecnología', 'Cámara Instantánea Snap', 79990, null, 8, 1, 'Fotos impresas al instante, estilo retro.'],
  ['Hogar', 'Cafetera de Émbolo Aroma', 17990, 21990, 30, 0, 'Vidrio borosilicato, 1 litro.'],
  ['Hogar', 'Set de Velas Aromáticas', 12990, null, 50, 0, 'Pack de 3 velas de soya, 40 h c/u.'],
  ['Hogar', 'Planta Monstera Deliciosa', 19990, null, 12, 1, 'Incluye macetero de cerámica.'],
  ['Hogar', 'Lámpara de Escritorio Lumen', 29990, 34990, 20, 0, 'LED regulable con carga USB.'],
  ['Moda', 'Zapatillas Urbanas Street', 49990, 64990, 22, 1, 'Suela acolchada y diseño minimalista.'],
  ['Moda', 'Mochila Explorer 25L', 34990, null, 16, 0, 'Compartimento para notebook de 15".'],
  ['Moda', 'Lentes de Sol Polarizados', 22990, 29990, 35, 0, 'Protección UV400.'],
  ['Moda', 'Chaqueta Cortaviento Breeze', 54990, null, 10, 0, 'Liviana, impermeable y plegable.'],
  ['Deportes', 'Mat de Yoga Pro', 19990, 24990, 28, 1, 'Antideslizante, 6 mm de grosor.'],
  ['Deportes', 'Balón de Fútbol Match', 15990, null, 45, 0, 'Tamaño oficial N°5.'],
  ['Deportes', 'Botella Térmica Hydro 1L', 14990, 18990, 60, 0, 'Mantiene el frío por 24 horas.'],
  ['Deportes', 'Mancuernas Ajustables 10kg', 39990, null, 9, 0, 'Par de mancuernas con discos.'],
  ['Belleza', 'Sérum Facial Vitamina C', 16990, 19990, 33, 1, 'Ilumina y unifica el tono de la piel.'],
  ['Belleza', 'Kit de Brochas de Maquillaje', 13990, null, 26, 0, '12 brochas con estuche.'],
  ['Belleza', 'Perfume Citrus Bloom 100ml', 42990, 49990, 15, 0, 'Notas cítricas y florales.'],
  ['Libros', 'Hábitos que Transforman', 14990, null, 40, 0, 'Guía práctica de productividad.'],
  ['Libros', 'Cocina Fácil en 30 Minutos', 18990, 22990, 20, 0, '100 recetas rápidas y saludables.'],
  ['Libros', 'Novela: El Último Faro', 12990, null, 30, 1, 'Un misterio junto al mar.'],
  ['Libros', 'Atlas Ilustrado del Universo', 24990, null, 12, 0, 'Para curiosos de todas las edades.'],
];

const ids = [];
for (const [i, [cat, name, price, compare, stock, featured, short]] of products.entries()) {
  const slug = slugify(name);
  // usa la foto del producto si esta en uploads/products
  let image = null;
  try { await access(path.join(root, 'uploads', 'products', `${slug}.jpg`)); image = `${slug}.jpg`; } catch { /* sin foto */ }
  const long = `${short}\n\nDiseñado para acompañarte todos los días, combina calidad, buen diseño y un precio justo. Envío a todo el país y garantía de satisfacción de 30 días.\n\n• Materiales de alta calidad\n• Garantía de 6 meses\n• Despacho en 24 a 72 horas hábiles`;
  const [r] = await conn.query(
    'INSERT INTO products (category_id, name, slug, short_description, description, price, compare_price, stock, sku, image, featured, active) VALUES (?,?,?,?,?,?,?,?,?,?,?,1)',
    [catIds[cat], name, slug, short, long, price, compare, stock, `CG-${String(i + 1).padStart(4, '0')}`, image, featured],
  );
  ids.push(r.insertId);
}
console.log(`✔ ${products.length} productos de ejemplo creados`);

await conn.query("INSERT INTO coupons (code, type, value, min_total, active) VALUES ('BIENVENIDA10', 'percent', 10, 0, 1), ('ENVIO5000', 'fixed', 5000, 30000, 1)");
await conn.query('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?,?,?,?), (?,?,?,?), (?,?,?,?)', [
  ids[0], clienteId, 5, 'Excelente sonido y la batería dura muchísimo. ¡Muy recomendados!',
  ids[1], clienteId, 4, 'Muy completo, la app podría mejorar pero el reloj es genial.',
  ids[9], clienteId, 5, 'Súper cómodas, las uso todos los días.',
]);
const ymd = new Date().toISOString().slice(2, 10).replace(/-/g, '');
const [o] = await conn.query(
  `INSERT INTO orders (order_number, user_id, customer_name, email, phone, address, city, subtotal, discount, shipping, total, payment_method, status)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  [`CG-${ymd}-1001`, clienteId, 'Camila Rojas', 'cliente@cartgo.test', '+56 9 8765 4321', 'Av. Providencia 1234, Depto 56', 'Santiago', 64980, 0, 0, 64980, 'transfer', 'shipped'],
);
await conn.query('INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?,?,?,?,?), (?,?,?,?,?)', [
  o.insertId, ids[0], 'Audífonos Inalámbricos Pulse', 39990, 1,
  o.insertId, ids[2], 'Parlante Bluetooth Boom', 24990, 1,
]);
console.log('✔ Cupones, reseñas y pedido de ejemplo creados');
await conn.end();
