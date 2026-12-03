// Gera institucional/uort-apresentacao-institucional.pdf a partir da rota
// estática /institucional/pdf (mesmos dados e componentes da versão digital).
//
// Uso (dentro de tools/pdf):
//   npm install          (uma vez)
//   npm run pdf          gera o PDF
//   npm run pdf -- --png gera também uma imagem PNG de cada página em tools/pdf/saida/
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { iniciarServidor, RAIZ } from './servidor.mjs';
import { abrirNavegador } from './navegador.mjs';

const DESTINO = join(RAIZ, 'institucional', 'uort-apresentacao-institucional.pdf');
const comPng = process.argv.includes('--png');

const { srv, url } = await iniciarServidor();
const nav = await abrirNavegador();
try {
  const ctx = await nav.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });

  await page.goto(`${url}/institucional/pdf/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('html[data-pronto="1"]', { timeout: 60000 });
  const falhas = JSON.parse(await page.getAttribute('html', 'data-falhas'));
  if (falhas.length) throw new Error('Fotos que não carregaram: ' + falhas.join(', '));
  if (erros.length) throw new Error('Erros na página: ' + erros.join(' | '));

  const total = await page.locator('.sl').count();
  await page.emulateMedia({ media: 'print' });

  if (comPng) {
    const pasta = join(RAIZ, 'tools', 'pdf', 'saida');
    await mkdir(pasta, { recursive: true });
    for (let i = 0; i < total; i++) {
      await page.locator('.sl').nth(i).screenshot({ path: join(pasta, `pagina-${String(i + 1).padStart(2, '0')}.png`) });
    }
    console.log(`PNGs de conferência em ${pasta}`);
  }

  const pdf = await page.pdf({
    width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }, tagged: true, outline: true,
  });
  await writeFile(DESTINO, pdf);

  // conferência: uma página por lâmina
  const bruto = (await readFile(DESTINO)).toString('latin1');
  const paginas = (bruto.match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`PDF gerado: ${DESTINO}`);
  console.log(`${total} lâminas · ${paginas} páginas · ${(pdf.length / 1024 / 1024).toFixed(2)} MB`);
  if (paginas !== total) { console.error('ATENÇÃO: o número de páginas difere do número de lâminas.'); process.exitCode = 1; }
} finally {
  await nav.close();
  srv.close();
}
