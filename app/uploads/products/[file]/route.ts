import { readFile } from 'node:fs/promises';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'uploads', 'products');
const TYPES: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

// entrega las imagenes subidas desde la carpeta uploads
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = path.basename(decodeURIComponent((await params).file));
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type) return new Response('No encontrado', { status: 404 });
  try {
    const data = await readFile(path.join(DIR, name));
    return new Response(new Uint8Array(data), {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('No encontrado', { status: 404 });
  }
}
