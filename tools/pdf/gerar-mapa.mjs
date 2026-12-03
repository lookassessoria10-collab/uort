// Gera institucional/js/mapa-dados.js: o minimapa vetorial da lâmina
// "Localização" a partir de dados reais do OpenStreetMap.
//
// Fontes (uso pontual, só ao rodar este script; o site não depende delas):
//   - vias, água, parques e nomes de bairros: blocos vetoriais do OpenFreeMap
//     (esquema OpenMapTiles, dados © colaboradores do OpenStreetMap, ODbL);
//   - contorno do Centro Empresarial Thomé de Souza: API do OpenStreetMap
//     (way 109787628, Av. Antônio Carlos Magalhães, 3244).
//
// Uso (dentro de tools/pdf):  npm run mapa
// Os blocos baixados ficam em tools/pdf/cache-mapa/ (fora do Git).
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { RAIZ } from './servidor.mjs';

const UA = { 'User-Agent': 'uort-institucional-map-builder/1.0' };
const TILEJSON = 'https://tiles.openfreemap.org/planet';
const CACHE = join(RAIZ, 'tools', 'pdf', 'cache-mapa');
const DESTINO = join(RAIZ, 'institucional', 'js', 'mapa-dados.js');
const OSM_WAY = 109787628; // "Empresarial Thomé de Souza" no OpenStreetMap

// Projeção Web Mercator em pixels do nível de zoom 17 (1 unidade ≈ 1,16 m em Salvador),
// com origem no centro do edifício. Todas as coordenadas do arquivo gerado usam esse sistema.
const ZREF = 17;
const lon2t = (lon, z) => ((lon + 180) / 360) * 2 ** z;
const lat2t = (lat, z) => { const r = (lat * Math.PI) / 180; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z; };

// Recortes (oeste, sul, leste, norte)
const GERAL = [-38.545, -13.03, -38.385, -12.915]; // Salvador: Barra/Comércio até Imbuí/Boca do Rio
const DETALHE = [-38.50, -13.006, -38.438, -12.968]; // entorno do PA: Brotas, Itaigara, Pituba, Iguatemi

// Bairros e referências exibidos (nomes exatamente como no OpenStreetMap)
const BAIRROS_DETALHE = ['Caminho das Árvores', 'Itaigara', 'Pituba', 'Brotas', 'Candeal', 'Stiep', 'Pernambués', 'Costa Azul'];
const BAIRROS_DESTAQUE = ['Caminho das Árvores', 'Itaigara', 'Pituba', 'Brotas'];
const BAIRROS_GERAL = ['Barra', 'Rio Vermelho', 'Centro Histórico', 'Brotas', 'Pituba', 'Imbuí', 'Boca do Rio', 'Cabula'];
const VIAS_ROTULO = ['Avenida Antônio Carlos Magalhães', 'Avenida Tancredo Neves', 'Avenida Luís Viana Filho', 'Avenida Juracy Magalhães Júnior', 'Avenida Vasco da Gama'];
// Pontos de referência (coordenadas do OpenStreetMap/Nominatim)
const REFERENCIAS = [
  { t: 'Shopping da Bahia', lon: -38.4642793, lat: -12.9818497 },
  { t: 'Salvador Shopping', lon: -38.4546549, lat: -12.9785523 },
];

let BASE;
async function tile(z, x, y) {
  const f = join(CACHE, `${z}-${x}-${y}.pbf`);
  let buf;
  try { buf = await readFile(f); } catch {
    if (!BASE) BASE = (await (await fetch(TILEJSON, { headers: UA })).json()).tiles[0];
    const url = BASE.replace('{z}', z).replace('{x}', x).replace('{y}', y);
    const r = await fetch(url, { headers: UA });
    if (!r.ok) throw new Error(`Bloco ${z}/${x}/${y}: HTTP ${r.status}`);
    buf = Buffer.from(await r.arrayBuffer());
    await writeFile(f, buf);
  }
  return new VectorTile(new PbfReader(buf));
}

async function blocos(z, bbox, fn) {
  const [w, s, e, n] = bbox;
  for (let x = Math.floor(lon2t(w, z)); x <= Math.floor(lon2t(e, z)); x++)
    for (let y = Math.floor(lat2t(n, z)); y <= Math.floor(lat2t(s, z)); y++) fn(await tile(z, x, y), z, x, y);
}

function main(origem) {
  const ox = lon2t(origem.lon, ZREF) * 256, oy = lat2t(origem.lat, ZREF) * 256;
  const P = (lon, lat) => [lon2t(lon, ZREF) * 256 - ox, lat2t(lat, ZREF) * 256 - oy];
  // coordenada local de um bloco (extensão 4096) → sistema de referência
  const T = (z, x, y, ext) => (p) => [((x + p.x / ext) * 2 ** (ZREF - z)) * 256 - ox, ((y + p.y / ext) * 2 ** (ZREF - z)) * 256 - oy];
  const caixa = (bb) => { const [x0, y1] = P(bb[0], bb[1]); const [x1, y0] = P(bb[2], bb[3]); return [x0, y0, x1, y1]; };
  return { P, T, caixa };
}

// Douglas–Peucker
function simplificar(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    let dmax = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      // anel fechado (a = b): distância ao ponto; caso contrário, distância à reta
      const d = L ? Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L : Math.hypot(pts[i][0] - ax, pts[i][1] - ay);
      if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax > tol) { keep[idx] = 1; pilha.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const dentro = (p, c, m = 0) => p[0] >= c[0] - m && p[0] <= c[2] + m && p[1] >= c[1] - m && p[1] <= c[3] + m;
// caminho SVG compacto (coordenadas inteiras, comandos relativos)
function caminho(linhas, fechar) {
  let d = '';
  for (const l of linhas) {
    if (l.length < 2) continue;
    let [px, py] = [Math.round(l[0][0]), Math.round(l[0][1])];
    d += `M${px} ${py}`;
    let seg = '';
    for (let i = 1; i < l.length; i++) {
      const x = Math.round(l[i][0]), y = Math.round(l[i][1]);
      if (x === px && y === py) continue;
      seg += ` ${x - px} ${y - py}`; px = x; py = y;
    }
    if (!seg) { d = d.slice(0, d.lastIndexOf('M')); continue; }
    d += 'l' + seg.trim() + (fechar ? 'z' : '');
  }
  return d.replace(/ -/g, '-');
}

await mkdir(CACHE, { recursive: true });

// 1. edifício (API do OpenStreetMap)
const wayJson = await (await fetch(`https://api.openstreetmap.org/api/0.6/way/${OSM_WAY}/full.json`, { headers: UA })).json();
const nos = new Map(wayJson.elements.filter((e) => e.type === 'node').map((n) => [n.id, n]));
const way = wayJson.elements.find((e) => e.type === 'way');
if (!/Thom/.test(way.tags.name) || way.tags['addr:housenumber'] !== '3244') throw new Error('O objeto do OpenStreetMap não corresponde ao Centro Empresarial Thomé de Souza');
const anel = way.nodes.map((id) => nos.get(id));
const origem = {
  lat: anel.slice(0, -1).reduce((s, n) => s + n.lat, 0) / (anel.length - 1),
  lon: anel.slice(0, -1).reduce((s, n) => s + n.lon, 0) / (anel.length - 1),
};
const { P, T, caixa } = main(origem);
const edificio = caminho([anel.map((n) => P(n.lon, n.lat))], true);

const CG = caixa(GERAL), CD = caixa(DETALHE);
const out = { agua: [], parques: [], principais: [], secundarias: [], locais: [], acm: [] };
const lugares = new Map();
const nomes = new Map(); // nome da via → linhas

// 2. visão geral (zoom 13): água, parques, vias estruturais e bairros
await blocos(13, GERAL, (t, z, x, y) => {
  const L = t.layers;
  const tr = (f) => f.loadGeometry().map((r) => r.map(T(z, x, y, f.extent)));
  if (L.water) for (let i = 0; i < L.water.length; i++) { const f = L.water.feature(i); if (f.type === 3) out.agua.push(...tr(f).map((r) => simplificar(r, 5))); }
  if (L.park) for (let i = 0; i < L.park.length; i++) { const f = L.park.feature(i); if (f.type === 3) out.parques.push(...tr(f).map((r) => simplificar(r, 5))); }
  if (L.transportation) for (let i = 0; i < L.transportation.length; i++) {
    const f = L.transportation.feature(i); const c = f.properties.class;
    if (f.type !== 2 || f.properties.brunnel === 'tunnel') continue;
    if (['motorway', 'trunk', 'primary'].includes(c)) out.principais.push(...tr(f).map((l) => simplificar(l, 3)));
    else if (c === 'secondary') out.secundarias.push(...tr(f).map((l) => simplificar(l, 3)));
  }
  if (L.place) for (let i = 0; i < L.place.length; i++) { const f = L.place.feature(i); const n = f.properties.name; if (!lugares.has(n)) lugares.set(n, { classe: f.properties.class, p: tr(f)[0][0] }); }
});

// 3. detalhe (zoom 14): vias locais e nomes de vias
await blocos(14, DETALHE, (t, z, x, y) => {
  const L = t.layers;
  const tr = (f) => f.loadGeometry().map((r) => r.map(T(z, x, y, f.extent)));
  if (L.transportation) for (let i = 0; i < L.transportation.length; i++) {
    const f = L.transportation.feature(i); const c = f.properties.class;
    if (f.type !== 2 || f.properties.brunnel === 'tunnel') continue;
    if (['tertiary', 'minor'].includes(c)) out.locais.push(...tr(f).filter((l) => l.some((p) => dentro(p, CD, 200))).map((l) => simplificar(l, 1.5)));
  }
  if (L.transportation_name) for (let i = 0; i < L.transportation_name.length; i++) {
    const f = L.transportation_name.feature(i); const n = f.properties.name;
    if (!VIAS_ROTULO.includes(n) || f.type !== 2) continue;
    if (!nomes.has(n)) nomes.set(n, []);
    nomes.get(n).push(...tr(f));
  }
});
// Avenida ACM: traçado completo dentro do recorte de detalhe (zoom 14, bloco a bloco)
const compr = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
out.acm = (nomes.get('Avenida Antônio Carlos Magalhães') || []).filter((l) => compr(l) > 120).map((l) => simplificar(l, 1.5));
if (!out.acm.length) throw new Error('Avenida Antônio Carlos Magalhães não encontrada nos dados');

// recorta para a área útil (com folga) e remove repetições entre blocos
const recorte = (linhas, c, m) => linhas.filter((l) => l.some((p) => dentro(p, c, m)));
out.agua = recorte(out.agua, CG, 3000);
out.parques = recorte(out.parques, CG, 500);
out.principais = recorte(out.principais, CG, 800);
out.secundarias = recorte(out.secundarias, CG, 800);

// 4. rótulos de vias: trecho mais longo e reto, longe do marcador
const rotulosVias = [];
for (const [n, linhas] of nomes) {
  let melhor = null;
  for (const l0 of linhas) {
    const l = simplificar(l0, 6);
    for (let i = 0; i < l.length - 1; i++) {
      const a = l[i], b = l[i + 1];
      const comp = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (!dentro(m, CD, -150) || Math.hypot(m[0], m[1]) < 420) continue;
      if (!melhor || comp > melhor.comp) melhor = { comp, m, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
  }
  if (melhor && melhor.comp > 160) {
    let ang = melhor.ang; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    rotulosVias.push({ t: n.replace('Avenida ', 'Av. '), x: Math.round(melhor.m[0]), y: Math.round(melhor.m[1]), ang: Math.round(ang), via: n });
  }
}

// 5. bairros
const rotulos = [];
const faltando = [];
for (const n of new Set([...BAIRROS_DETALHE, ...BAIRROS_GERAL])) {
  const l = lugares.get(n);
  if (!l) { faltando.push(n); continue; }
  rotulos.push({
    t: n, x: Math.round(l.p[0]), y: Math.round(l.p[1]),
    nivel: BAIRROS_DETALHE.includes(n) ? (BAIRROS_DESTAQUE.includes(n) ? 'destaque' : 'bairro') : 'geral',
    geral: BAIRROS_GERAL.includes(n),
  });
}
if (faltando.length) console.warn('Bairros não encontrados no OpenStreetMap:', faltando.join(', '));
const referencias = REFERENCIAS.map((r) => { const [x, y] = P(r.lon, r.lat); return { t: r.t, x: Math.round(x), y: Math.round(y) }; });

const dados = {
  fonte: 'Dados © colaboradores do OpenStreetMap (ODbL) · blocos vetoriais OpenMapTiles via OpenFreeMap',
  gerado: new Date().toISOString().slice(0, 10),
  origem: { lat: +origem.lat.toFixed(7), lon: +origem.lon.toFixed(7), osm: `way/${OSM_WAY}` },
  unidade: 'pixels Web Mercator no zoom 17, origem no centro do edifício',
  quadros: { geral: CG.map(Math.round), detalhe: CD.map(Math.round) },
  agua: caminho(out.agua, true),
  parques: caminho(out.parques, true),
  principais: caminho(out.principais),
  secundarias: caminho(out.secundarias),
  locais: caminho(out.locais),
  acm: caminho(out.acm),
  edificio,
  rotulos,
  vias: rotulosVias,
  referencias,
};
const js = `/* Gerado por tools/pdf/gerar-mapa.mjs em ${dados.gerado}. Não editar à mão.\n   ${dados.fonte}. */\nwindow.UORT_MAPA = ${JSON.stringify(dados)};\n`;
await writeFile(DESTINO, js);
console.log(`Mapa gerado: ${DESTINO} (${(js.length / 1024).toFixed(0)} KB)`);
console.log('Origem (centro do edifício):', dados.origem);
console.log('Vias rotuladas:', rotulosVias.map((v) => `${v.t} (${v.ang}°)`).join(' · '));
console.log('Camadas (KB):', Object.fromEntries(['agua', 'parques', 'principais', 'secundarias', 'locais', 'acm'].map((k) => [k, Math.round(dados[k].length / 1024)])));
