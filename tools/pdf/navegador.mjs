// Abre um Chromium para as rotinas locais: tenta o Google Chrome instalado,
// depois o Microsoft Edge e, por fim, o Chromium baixado pelo Playwright
// (npx playwright-core install chromium).
import { chromium } from 'playwright-core';

export async function abrirNavegador() {
  const tentativas = [{ channel: 'chrome' }, { channel: 'msedge' }, {}];
  let erro;
  for (const t of tentativas) {
    try { return await chromium.launch({ ...t, headless: true }); } catch (e) { erro = e; }
  }
  throw new Error('Nenhum Chromium disponível. Instale o Google Chrome ou rode: npx playwright-core install chromium\n' + erro.message);
}
