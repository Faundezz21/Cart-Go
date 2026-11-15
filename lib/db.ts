import mysql, { type Pool, type PoolConnection, type ResultSetHeader } from 'mysql2/promise';

// reutiliza el pool entre recargas en desarrollo
const g = globalThis as unknown as { cartgoPool?: Pool };

export const pool: Pool =
  g.cartgoPool ??
  mysql.createPool({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'cartgo',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true,
  });

if (process.env.NODE_ENV !== 'production') g.cartgoPool = pool;

type Params = unknown[];

export async function all<T = Record<string, unknown>>(sql: string, params: Params = [], conn?: PoolConnection): Promise<T[]> {
  const [rows] = await (conn ?? pool).query(sql, params);
  return rows as T[];
}

export async function one<T = Record<string, unknown>>(sql: string, params: Params = [], conn?: PoolConnection): Promise<T | null> {
  const rows = await all<T>(sql, params, conn);
  return rows[0] ?? null;
}

export async function value<T = unknown>(sql: string, params: Params = [], conn?: PoolConnection): Promise<T | null> {
  const row = await one<Record<string, T>>(sql, params, conn);
  return row ? (Object.values(row)[0] as T) : null;
}

export async function exec(sql: string, params: Params = [], conn?: PoolConnection): Promise<ResultSetHeader> {
  const [res] = await (conn ?? pool).query(sql, params);
  return res as ResultSetHeader;
}

// ejecuta un bloque dentro de una transaccion
export async function transaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
