/* ==========================================================================
   UORT · Apresentação institucional — VERSÃO ESTÁTICA (PDF)
   Renderiza as mesmas lâminas da versão digital no estado final:
   sem animações, todos os elementos interativos visíveis, contadores com o
   valor final. Sinaliza data-pronto="1" quando fontes e fotos carregaram,
   para que o gerador (tools/pdf/gerar-pdf.mjs) possa imprimir.
   ========================================================================== */
(function () {
  'use strict';
  const html = document.documentElement;
  const deck = document.getElementById('deck');
  deck.innerHTML = window.UORTLaminas.render({ pdf: true });
  deck.querySelectorAll('.sl').forEach((s) => s.classList.add('is-in'));

  const imgs = Array.from(deck.querySelectorAll('img'));
  const fotos = imgs.map((img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true }); })).then(() => (img.decode ? img.decode().catch(() => {}) : null)));
  const fontes = document.fonts
    ? Promise.all(['400 20px "Plus Jakarta Sans"', '600 20px "Plus Jakarta Sans"', '600 20px Montserrat', '700 20px Montserrat', '800 20px Montserrat'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready)
    : Promise.resolve();

  Promise.all([fontes, Promise.all(fotos)]).then(() => {
    const falhas = imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src'));
    html.dataset.falhas = JSON.stringify(falhas);
    requestAnimationFrame(() => requestAnimationFrame(() => { html.dataset.pronto = '1'; }));
  });
})();
