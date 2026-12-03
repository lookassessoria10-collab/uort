// Servidor estático mínimo da raiz do repositório, com o mesmo comportamento
// da Vercel para pastas: /institucional → institucional/index.html.
// Uso direto:  node servidor.mjs [porta]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, dirname, extname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.pdf': 'application/pdf', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon',
};

export function iniciarServidor(porta = 0) {
  const srv = createServer(async (req, res) => {
    try {
      let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let arquivo = normalize(join(RAIZ, caminho));
      if (!arquivo.startsWith(RAIZ)) throw new Error('fora da raiz');
      let st = await stat(arquivo).catch(() => null);
      if (st && st.isDirectory()) { arquivo = join(arquivo, 'index.html'); st = await stat(arquivo).catch(() => null); }
      if (!st) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('404'); }
      const corpo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': TIPOS[extname(arquivo).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(corpo);
    } catch {
      res.writeHead(500); res.end();
    }
  });
  return new Promise((ok) => srv.listen(porta, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await iniciarServidor(+(process.argv[2] || 5180));
  console.log(`Servindo ${RAIZ} em ${url}  (apresentação institucional: ${url}/institucional)`);
}
