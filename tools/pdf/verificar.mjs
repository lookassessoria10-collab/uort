// Verificação automática da apresentação institucional (e da apresentação
// de comunicação existente). Uso: npm run verificar  [-- --capturas]
// Confere: erros de JavaScript, rolagem horizontal indevida, navegação por
// teclado, modo apresentação, link do PDF e a página inicial anterior (/).
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { iniciarServidor, RAIZ } from './servidor.mjs';
import { abrirNavegador } from './navegador.mjs';

const capturas = process.argv.includes('--capturas');
const pasta = join(RAIZ, 'tools', 'pdf', 'saida', 'digital');
if (capturas) await mkdir(pasta, { recursive: true });

const { srv, url } = await iniciarServidor();
const nav = await abrirNavegador();
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) falhas.push(msg); };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir(viewport, extra = {}) {
  const ctx = await nav.newContext({ viewport, ...extra });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('requestfailed', (r) => erros.push('falhou: ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) erros.push(`${r.status()}: ${r.url()}`); });
  return { ctx, page, erros };
}

try {
  // 1. apresentação anterior continua funcionando
  {
    const { ctx, page, erros } = await abrir({ width: 1440, height: 900 });
    await page.goto(`${url}/`, { waitUntil: 'networkidle' });
    const temHome = await page.locator('#home').count();
    ok(temHome === 1 && erros.length === 0, `Apresentação de comunicação (/) carrega sem erros${erros.length ? ': ' + erros.join(' | ') : ''}`);
    await ctx.close();
  }

  // 2. versão digital em telas de computador
  for (const vp of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }, { width: 1280, height: 1024 }]) {
    const { ctx, page, erros } = await abrir(vp);
    await page.goto(`${url}/institucional`, { waitUntil: 'networkidle' });
    await espera(400);
    const n = await page.locator('.sl').count();
    ok(n === 20, `${vp.width}×${vp.height}: 20 lâminas renderizadas`);
    const altura = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, k = 0; y < altura; y += Math.round(vp.height * 0.5), k++) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await espera(capturas ? 700 : 60);
      if (capturas && vp.width === 1920) await page.screenshot({ path: join(pasta, `d-${String(k).padStart(3, '0')}.png`) });
    }
    const hscroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(hscroll <= 0, `${vp.width}×${vp.height}: sem rolagem horizontal (${hscroll}px)`);
    ok(erros.length === 0, `${vp.width}×${vp.height}: sem erros de JavaScript ou de rede${erros.length ? ': ' + erros.join(' | ') : ''}`);

    if (vp.width === 1920) {
      // teclado e modo apresentação
      await page.evaluate(() => window.scrollTo(0, 0));
      await espera(300);
      const lidos = [];
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press('ArrowRight');
        await espera(900);
        lidos.push(await page.locator('.nav-count b').textContent());
      }
      ok(lidos.at(-1).startsWith('20'), `Setas do teclado percorrem as lâminas até a última (${[...new Set(lidos)].join(', ')})`);
      await page.keyboard.press('Home');
      await espera(3000);
      ok((await page.locator('.nav-count b').textContent()).startsWith('01'), 'Tecla Home volta ao início');
      await page.keyboard.press('p');
      ok(await page.evaluate(() => document.documentElement.classList.contains('is-present')), 'Tecla P ativa o modo apresentação');
      await page.keyboard.press('ArrowDown');
      await espera(1000);
      ok((await page.locator('.nav-count b').textContent()).startsWith('02'), 'No modo apresentação, ↓ avança para a próxima lâmina');
      await page.keyboard.press('Escape');
      ok(!(await page.evaluate(() => document.documentElement.classList.contains('is-present'))), 'Esc sai do modo apresentação');
      // menu
      await page.click('.js-menu');
      ok(await page.locator('#menu').isVisible(), 'Menu de lâminas abre');
      await page.click('#menu a[href="#pa-horario"]');
      await espera(1500);
      ok((await page.locator('.nav-count b').textContent()).startsWith('12'), 'Link do menu leva à lâmina 12 (Horários)');
      // link do PDF
      const href = await page.getAttribute('.nav .npdf', 'href');
      const r = await page.request.get(url + href);
      ok(r.status() === 200 && (r.headers()['content-type'] || '').includes('pdf'), `Botão de download aponta para um PDF existente (${href})`);
      // contadores chegaram ao valor final
      await page.evaluate(() => document.getElementById('pa-numeros').scrollIntoView());
      await espera(2600);
      const vals = await page.$$eval('#pa-numeros .num .cnt', (els) => els.map((e) => e.textContent));
      ok(vals.join(',') === '88,67', `Contadores do PA terminam em 88 e 67 (${vals.join(', ')})`);
      // mapa: carregado perto da lâmina, com o marcador da UORT
      await page.evaluate(() => document.getElementById('pa-localizacao').scrollIntoView());
      await espera(1500);
      ok(await page.locator('.mp.is-ok .mp-pin').count() === 1, 'Mapa da localização carregado com o marcador da UORT');
      ok((await page.getAttribute('#pa-localizacao .mp-acts a.btn', 'href')).startsWith('https://www.google.com/maps/'), 'Botão “Como chegar” abre o Google Maps');
      // vídeo: nenhum iframe antes do clique; iframe do Drive (/preview) depois
      ok(await page.locator('#pa-video iframe').count() === 0, 'Vídeo não é carregado antes do clique');
      await page.evaluate(() => document.getElementById('pa-video').scrollIntoView());
      await espera(600);
      await page.click('#pa-video .js-video');
      const src = await page.getAttribute('#pa-video iframe', 'src');
      ok(/^https:\/\/drive\.google\.com\/file\/d\/[^/]+\/preview$/.test(src || ''), 'Clique no play cria o player do Google Drive (/preview)');
      ok(/\/view$/.test(await page.getAttribute('#pa-video a.btn.ghost', 'href')), 'Alternativa “Assistir ao vídeo” abre o link /view');
      // âncoras antigas continuam funcionando
      for (const a of ['pa-abertura', 'estrutura-movimento', 'fisioterapia']) ok(await page.locator('#' + a).count() === 1, `Link antigo #${a} continua válido`);
      // QR Codes do PDF: leitura de volta das imagens
      const { lerQr, carregarConteudo } = await import('./gerar-qr.mjs');
      const C = await carregarConteudo();
      for (const [arq, alvo] of [[C.localizacao.qr, C.localizacao.mapsUrl], [C.video.qr, C.video.view]]) {
        const svg = await (await page.request.get(url + arq)).text();
        ok((await lerQr(svg)) === alvo, `QR Code ${arq} leva ao link correto`);
      }
    }
    await ctx.close();
  }

  // 3. celular
  {
    const { ctx, page, erros } = await abrir({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.goto(`${url}/institucional`, { waitUntil: 'networkidle' });
    ok(await page.evaluate(() => document.documentElement.classList.contains('is-mob')), 'Celular: layout em coluna ativado');
    const altura = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, k = 0; y < altura; y += 700, k++) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await espera(capturas ? 500 : 50);
      if (capturas) await page.screenshot({ path: join(pasta, `m-${String(k).padStart(3, '0')}.png`) });
    }
    const hscroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(hscroll <= 0, `Celular: sem rolagem horizontal (${hscroll}px)`);
    const estouro = await page.$$eval('.stage *', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('svg') && !e.closest('.cp-photo') && !e.closest('.gal-track'); }).map((e) => e.className || e.tagName).slice(0, 8));
    ok(estouro.length === 0, `Celular: nenhum texto ultrapassa a largura da tela${estouro.length ? ' — ' + estouro.join(', ') : ''}`);
    ok(erros.length === 0, `Celular: sem erros${erros.length ? ': ' + erros.join(' | ') : ''}`);
    await ctx.close();
  }

  // 4. movimento reduzido
  {
    const { ctx, page, erros } = await abrir({ width: 1440, height: 900 }, { reducedMotion: 'reduce' });
    await page.goto(`${url}/institucional`, { waitUntil: 'networkidle' });
    ok(await page.evaluate(() => document.documentElement.classList.contains('is-static')), 'Movimento reduzido: animações desativadas');
    ok(erros.length === 0, 'Movimento reduzido: sem erros');
    await ctx.close();
  }
} finally {
  await nav.close();
  srv.close();
}
console.log(falhas.length ? `\n${falhas.length} verificação(ões) falharam.` : '\nTodas as verificações passaram.');
process.exitCode = falhas.length ? 1 : 0;
