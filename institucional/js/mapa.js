/* ==========================================================================
   UORT · Apresentação institucional — MAPA DA LOCALIZAÇÃO (lâmina 03)
   Desenha o minimapa a partir de window.UORT_MAPA (mapa-dados.js, gerado por
   tools/pdf/gerar-mapa.mjs com dados do OpenStreetMap). Sem API paga e sem
   depender de servidor de mapas: os dados ficam no próprio site.

   Coordenadas: pixels Web Mercator no zoom 17, com origem no centro do
   edifício. Uma "câmera" { x, y, s, fx, fy } põe o ponto (x, y) do mapa na
   fração (fx, fy) da caixa, com escala s (unidades do palco por pixel do mapa).
   Usado pela versão digital (câmera animada pelo scroll) e pelo PDF (câmera fixa).
   ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // enquadramentos da sequência (versão digital) e das versões estáticas
  const CAM = {
    geral: { x: 300, y: -1500, s: 0.118, fx: 0.6, fy: 0.54 },
    detalhe: { x: -222, y: -83, s: 0.3, fx: 0.62, fy: 0.5 },
    acm: { x: -430, y: -640, s: 0.6, fx: 0.62, fy: 0.52 },
    predio: { x: 0, y: 0, s: 1.55, fx: 0.64, fy: 0.5 },
    estatico: { x: -250, y: -200, s: 0.32, fx: 0.66, fy: 0.5 },
    movel: { x: -60, y: -260, s: 0.3, fx: 0.5, fy: 0.5 },
  };
  // progresso da lâmina → enquadramento
  const SEQ = [[0, 'geral'], [0.1, 'geral'], [0.38, 'detalhe'], [0.56, 'acm'], [0.76, 'predio'], [1, 'predio']];
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  function mix(a, b, t) {
    return {
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t),
      s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), t)),
    };
  }
  function camEm(p) {
    for (let i = 1; i < SEQ.length; i++) {
      if (p <= SEQ[i][0]) {
        const [p0, a] = SEQ[i - 1], [p1, b] = SEQ[i];
        return mix(CAM[a], CAM[b], p1 > p0 ? ease((p - p0) / (p1 - p0)) : 1);
      }
    }
    return CAM.predio;
  }
  const fase = (p) => (p < 0.24 ? 'geral' : p < 0.48 ? 'detalhe' : p < 0.66 ? 'acm' : 'predio');

  // espessura dos traços em unidades do palco (constante na tela durante o zoom)
  const TRACO = { 'mp-loc': 1.1, 'mp-sec': 1.9, 'mp-pri': 3.4, 'mp-acm-g': 20, 'mp-acm': 7, 'mp-ed': 2 };

  /* ---------------- marcação ---------------- */
  function markup(M) {
    const rot = M.rotulos.map((r, i) => `<span class="mp-lb mp-${r.nivel}${r.geral ? ' mp-g' : ''}" data-x="${r.x}" data-y="${r.y}" style="--i:${i % 8}"><b>${esc(r.t)}</b></span>`).join('');
    const vias = M.vias.map((v, i) => `<span class="mp-lb mp-via${/Carlos Magalh/.test(v.via) ? ' mp-via-acm' : ''}" data-x="${v.x}" data-y="${v.y}" style="--i:${i};--a:${v.ang}deg"><b>${esc(v.t)}</b></span>`).join('');
    const refs = M.referencias.map((r, i) => {
      const iguatemi = /Shopping da Bahia/.test(r.t);
      const extra = iguatemi ? '<small>Região do Iguatemi</small>' : '';
      return `<span class="mp-ref${iguatemi ? ' mp-ref-e' : ''}" data-x="${r.x}" data-y="${r.y}" style="--i:${i}"><i></i><b>${esc(r.t)}${extra}</b></span>`;
    }).join('');
    return `
      <svg class="mp-svg" aria-hidden="true">
        <rect class="mp-land" width="100%" height="100%"/>
        <g class="mp-cam">
          <path class="mp-agua" d="${M.agua}"/>
          <path class="mp-parq" d="${M.parques}"/>
          <path class="mp-loc" d="${M.locais}"/>
          <path class="mp-sec" d="${M.secundarias}"/>
          <path class="mp-pri" d="${M.principais}"/>
          <path class="mp-acm-g" pathLength="1" d="${M.acm}"/>
          <path class="mp-acm" pathLength="1" d="${M.acm}"/>
          <path class="mp-ed" d="${M.edificio}"/>
        </g>
      </svg>
      <div class="mp-lbs">${rot}${vias}${refs}
        <span class="mp-pin" data-x="0" data-y="0"><i class="mp-pulse"></i><i class="mp-pulse mp-p2"></i><i class="mp-dot"></i><b>UORT<small>Pronto Atendimento</small></b></span>
      </div>`;
  }

  function montar(root, M) {
    root.innerHTML = markup(M);
    root.classList.add('is-ok');
    root._g = root.querySelector('.mp-cam');
    root._tr = Object.keys(TRACO).map((c) => [root.querySelector('.' + c), TRACO[c]]);
    root._lbs = Array.from(root.querySelectorAll('[data-x]')).map((el) => ({ el, x: +el.dataset.x, y: +el.dataset.y }));
    return root;
  }

  // posiciona a câmera (u = tamanho de 1 unidade do palco em px)
  function aplicar(root, cam, u) {
    if (!root._g) return;
    const W = root.clientWidth, H = root.clientHeight;
    const k = cam.s * u;
    const tx = cam.fx * W - cam.x * k, ty = cam.fy * H - cam.y * k;
    root._g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(5)})`);
    root._tr.forEach(([el, w]) => { if (el) el.style.strokeWidth = ((w * u) / k).toFixed(3); });
    const m = 40;
    root._lbs.forEach((l) => {
      const X = tx + l.x * k, Y = ty + l.y * k;
      l.el.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`;
      l.el.classList.toggle('fora', X < -m || X > W + m || Y < -m || Y > H + m);
    });
  }

  window.UORTMapa = { CAM, camEm, fase, montar, aplicar };
})();
