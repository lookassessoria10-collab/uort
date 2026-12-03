// Otimiza as fotografias originais da UORT para a apresentação institucional.
//
// Uso:  node otimizar-fotos.mjs <pasta-com-os-originais>
//
// A pasta de originais deve conter os arquivos com os nomes listados em FOTOS
// (baixados do Google Drive da UORT). As saídas vão para institucional/img/ em
// JPEG progressivo (largura média e grande), sem metadados (EXIF/GPS).
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const saida = join(raiz, 'institucional', 'img');

// original → nome de saída e larguras geradas
const FOTOS = [
  { original: 'pa-01.jpg', nome: 'pa-box-gesso', larguras: [800, 1600] },
  { original: 'pa-02.jpg', nome: 'pa-fachada-letreiro', larguras: [800, 1600] },
  { original: 'pa-03.jpg', nome: 'pa-fachada-noite', larguras: [1200, 2400] },
  { original: 'pa-04.jpg', nome: 'pa-ambiente-leito', larguras: [1200, 2400] },
  // estrutura geral: os originais disponíveis têm baixa resolução (≈ 380 × 510 px)
  { original: 'geral-01.webp', nome: 'geral-corredor', larguras: [382] },
  { original: 'geral-02.webp', nome: 'geral-recepcao', larguras: [287] },
];

const origem = process.argv[2];
if (!origem) {
  console.error('Informe a pasta com os originais: node otimizar-fotos.mjs <pasta>');
  process.exit(1);
}
await mkdir(saida, { recursive: true });

for (const f of FOTOS) {
  const entrada = join(origem, f.original);
  const meta = await sharp(entrada).metadata();
  for (const w of f.larguras) {
    const largura = Math.min(w, meta.width);
    const arquivo = join(saida, `${f.nome}-${w}.jpg`);
    await sharp(entrada)
      .rotate()
      .resize({ width: largura, withoutEnlargement: true })
      .jpeg({ quality: w <= 400 ? 88 : 80, progressive: true, mozjpeg: true })
      .toFile(arquivo);
    const { size } = await stat(arquivo);
    const m = await sharp(arquivo).metadata();
    console.log(`${f.nome}-${w}.jpg  ${m.width}×${m.height}  ${(size / 1024).toFixed(0)} KB`);
  }
}
