// Gera os QR Codes do PDF a partir dos links de institucional/js/conteudo.js
// e confere cada um lendo a imagem de volta (decodificação com jsQR).
//   institucional/img/qr-localizacao.svg → Google Maps (localização da UORT)
//   institucional/img/qr-video.svg       → vídeo do Pronto Atendimento no Google Drive
// Uso (dentro de tools/pdf):  npm run qr
import QRCode from 'qrcode';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import vm from 'node:vm';
import { RAIZ } from './servidor.mjs';

export async function carregarConteudo() {
  const ctx = { window: {} };
  vm.runInNewContext(await readFile(join(RAIZ, 'institucional', 'js', 'conteudo.js'), 'utf8'), ctx);
  return ctx.window.UORT_INST;
}

// lê um QR Code em SVG e devolve o texto
export async function lerQr(svg) {
  const { data, info } = await sharp(Buffer.from(svg), { density: 300 }).resize(600, 600, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const r = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  return r ? r.data : null;
}

if (import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const D = await carregarConteudo();
  const alvos = [
    { arquivo: D.localizacao.qr, url: D.localizacao.mapsUrl },
    { arquivo: D.video.qr, url: D.video.view },
  ];
  for (const a of alvos) {
    const svg = await QRCode.toString(a.url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0c1d3e', light: '#ffffff' } });
    const lido = await lerQr(svg);
    if (lido !== a.url) throw new Error(`QR Code ${a.arquivo} não confere: lido "${lido}"`);
    await writeFile(join(RAIZ, a.arquivo.replace(/^\//, '')), svg);
    console.log(`✔ ${a.arquivo} → ${a.url}`);
  }
}
