/* ==========================================================================
   UORT · Apresentação institucional — LÂMINAS
   Gera o HTML das 15 lâminas a partir de UORT_INST (conteudo.js).
   É usado pelas duas rotas:
     /institucional      → versão digital (animações e interações em apresentacao.js)
     /institucional/pdf  → versão estática para o PDF (pdf.js)
   Cada lâmina é composta num palco 16:9 de 1920 × 1080 unidades (--u).
   ========================================================================== */
(function () {
  'use strict';

  const D = window.UORT_INST;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');

  // estilo com variáveis de posição (--x, --y, --w, --h) em unidades do palco
  // (--w/--h ausentes recebem "a": o calc fica inválido e a medida volta a ser automática,
  //  sem herdar a largura/altura de um bloco pai)
  const at = (x, y, w, h, extra) => {
    const o = { x, y, w: w === undefined || w === null ? 'a' : w, h: h === undefined || h === null ? 'a' : h };
    if (extra && typeof extra === 'object') Object.assign(o, extra);
    let s = Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
    if (typeof extra === 'string') s += ';--' + extra;
    return ` style="${s}"`;
  };
  const fs = (n, extra) => ` style="--fs:${n}${extra ? ';' + extra : ''}"`;

  let PDF = false;

  /* ---------------- fotografias ---------------- */
  function temFoto(key) {
    const f = D.fotos[key];
    return !!f && !(D.ocultarFotosComPessoas && f.pessoas);
  }
  function foto(key, opt) {
    opt = opt || {};
    if (!temFoto(key)) return '';
    const f = D.fotos[key];
    const base = '/institucional/img/' + f.arquivo;
    const srcset = f.larguras.map((w) => `${base}-${w}.jpg ${w}w`).join(', ');
    const src = `${base}-${f.larguras[f.larguras.length - 1]}.jpg`;
    const pos = opt.pos ? ` style="object-position:${opt.pos}"` : '';
    const lazy = PDF || opt.eager ? '' : ' loading="lazy"';
    return `<img class="${opt.cls || ''}" src="${src}" srcset="${srcset}" sizes="${opt.sizes || '50vw'}" width="${f.w}" height="${f.h}" alt="${esc(f.alt)}"${lazy} decoding="async"${pos}>`;
  }
  const legenda = (key) => (temFoto(key) && D.fotos[key].legenda ? `<figcaption>${esc(D.fotos[key].legenda)}</figcaption>` : '');

  /* ---------------- elementos gráficos derivados da marca ---------------- */
  // "U" da marca (mesmo desenho do favicon): duas hastes e a curva inferior
  const uMarca = (cls) => `<path class="${cls || ''}" d="M-58 -96V-6A58 58 0 0 0 58 -6V-96"/>`;

  const ondaCanto = (cor) => `<svg class="deco desk" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1530 0C1630 140 1748 238 1920 286V0Z" fill="${cor}" opacity=".9"/>
      <path d="M1920 520C1846 640 1830 840 1898 1080H1920Z" fill="${cor}" opacity=".45"/>
    </svg>`;

  /* ---------------- moldura de cada lâmina ---------------- */
  function rodape(meta, n, total) {
    const cap = D.capitulos.find((c) => c.id === meta.capitulo);
    return `<footer class="sl-foot a"${at(120, 1018, 1680)}>
        <span>UORT · Apresentação institucional</span>
        <span class="sl-cap">Capítulo ${cap.numero} · ${esc(cap.titulo)}</span>
        <b class="sl-pg">${pad(n)}<i> / ${pad(total)}</i></b>
      </footer>`;
  }

  function moldura(meta, n, total, inner, sangria) {
    const pin = meta.fixa ? ' sl--pin' : '';
    const alvos = meta.alvos ? ` data-alvos="${meta.alvos.join(',')}"` : '';
    return `<section class="sl sl--${meta.id} t-${meta.tema}${pin}" id="${meta.id}" data-n="${n}" data-tema="${meta.tema}" data-titulo="${esc(meta.titulo)}"${alvos} aria-label="${esc(meta.titulo)}"${meta.fixa ? ` style="--len:${meta.fixa}"` : ''}>
      <div class="sl-sticky">${sangria || ''}<div class="stage">${inner}${rodape(meta, n, total)}</div></div>
    </section>`;
  }

  /* ======================================================================
     01 · CAPA
     ====================================================================== */
  function capa() {
    const I = D.identidade;
    return `
      <svg class="deco cp-waves" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 860C320 760 520 1010 900 930S1500 700 1960 820" />
        <path d="M-40 900C340 800 560 1040 920 970S1520 750 1960 870" />
        <path d="M-40 940C360 840 600 1070 940 1010S1540 800 1960 920" />
      </svg>
      <div class="a cp-photo"${at(1060, 0, 740, 940)}>
        <div class="cp-u">${foto('fachadaLetreiro', { sizes: '(max-width: 820px) 100vw, 40vw', eager: true, pos: '50% 34%' })}</div>
        <svg class="cp-uline desk" viewBox="0 0 740 940" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 0V570A369 369 0 0 0 739 570V0"/></svg>
      </div>
      <div class="a cp-copy"${at(120, 150, 880)}>
        <p class="ey f rv"${fs(16)}>Apresentação institucional</p>
        <h1 class="cp-h">
          <span class="cp-logo rv"><img src="${I.logoBranco}" alt="UORT" width="339" height="144"></span>
          <span class="mask"><span class="f h"${fs(94)}>Estrutura e</span></span>
          <span class="mask"><span class="f h"${fs(94)}>capacidade</span></span>
          <span class="mask"><span class="f h acc"${fs(94)}>assistencial</span></span>
        </h1>
        <p class="f ld rv cp-lead"${fs(25)}>${esc(I.descritor)} em ${esc(I.cidade)}.</p>
      </div>
      <ol class="a cp-index rv"${at(120, 840, 900)}>
        ${D.capitulos.map((c) => `<li><b class="f"${fs(15)}>Capítulo ${c.numero}</b><span class="f"${fs(22)}>${esc(c.titulo)}</span></li>`).join('')}
      </ol>`;
  }

  /* ======================================================================
     02 · UMA ESTRUTURA DEDICADA AO MOVIMENTO
     ====================================================================== */
  const MV_PATH = 'M-40 640C100 640 200 760 300 760C460 760 540 600 700 600C880 600 900 780 1080 780C1260 780 1280 560 1440 560C1600 560 1640 760 1720 760C1800 760 1840 900 1840 1120';
  const MV_NOS = [
    { x: 300, y: 760, lx: 220, ly: 802, pos: 'b' },
    { x: 700, y: 600, lx: 620, ly: 452, pos: 't' },
    { x: 1080, y: 780, lx: 1000, ly: 822, pos: 'b' },
    { x: 1440, y: 560, lx: 1360, ly: 412, pos: 't' },
    { x: 1720, y: 760, lx: 1420, ly: 802, pos: 'b' },
  ];
  function estruturaMovimento() {
    const nos = D.pilares.map((p, i) => {
      const n = MV_NOS[i];
      return `<div class="a mv-node mv-${n.pos} pth"${at(n.lx, n.ly, 300)} data-px="${n.x}" data-py="${n.y}">
          <span class="f mv-i"${fs(15)}>${pad(i + 1)}</span>
          <b class="f"${fs(28)}>${esc(p.titulo)}</b>
          <span class="f mv-t"${fs(18)}>${esc(p.texto)}</span>
        </div>`;
    }).join('');
    return `
      ${ondaCanto('#e3f5f7')}
      <div class="a"${at(120, 118, 1000)}>
        <p class="ey f rv"${fs(16)}>Uma estrutura dedicada ao movimento</p>
        <h2 class="f h mv-h rv"${fs(62)}>Ortopedia e traumatologia em <em>diferentes momentos do cuidado</em></h2>
      </div>
      <p class="a f ld mv-lead rv"${at(1180, 160, 620)}${''}><span${fs(24)} class="f">A UORT é referência em ortopedia e traumatologia em Salvador. Reúne, em uma estrutura integrada, especialidades médicas, recursos tecnológicos, procedimentos, fisioterapia e um Pronto Atendimento Ortopédico.</span></p>
      <svg class="a ov desk mv-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="mv-track" d="${MV_PATH}"/>
        <path class="mv-draw drw" pathLength="1" d="${MV_PATH}"/>
        ${MV_NOS.map((n, i) => `<g class="mv-dot pth" data-px="${n.x}" data-py="${n.y}"><circle cx="${n.x}" cy="${n.y}" r="22" class="halo"/><circle cx="${n.x}" cy="${n.y}" r="9"/></g>`).join('')}
      </svg>
      <div class="mv-nodes">${nos}</div>`;
  }

  /* ======================================================================
     03 · UORT EM NÚMEROS
     ====================================================================== */
  const cnt = (v) => `<span class="cnt" data-to="${v}">${v}</span>`;
  function numeros() {
    const ind = Object.fromEntries(D.indicadores.map((i) => [i.id, i]));
    const futuros = D.indicadores.filter((i) => i.futuro && i.valor !== null && i.valor !== undefined);
    const bloco = (id, x, y, size, lx, ly, lw, extra) => {
      const i = ind[id];
      if (!i || i.valor === null) return '';
      return `<div class="nb nb-${id}">
          <span class="a f num rv-n"${at(x, y, null, null, 'fs:' + size)}>${cnt(i.valor)}</span>
          <p class="a nb-l rv"${at(lx, ly, lw)}><b class="f"${fs(30)}>${esc(i.rotulo)}</b>${extra || ''}</p>
        </div>`;
    };
    return `
      <svg class="a ov desk nb-grid"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="drw" pathLength="1" d="M120 700H1580"/>
        <path class="drw" pathLength="1" d="M760 190V960"/>
      </svg>
      <div class="a"${at(120, 118, 600)}>
        <p class="ey f rv"${fs(16)}>Indicadores institucionais</p>
        <h2 class="f h rv"${fs(56)}>UORT em números</h2>
      </div>
      ${bloco('especialidades', 104, 250, 400, 124, 590, 560)}
      ${bloco('consultorios', 820, 168, 250, 1010, 268, 280)}
      ${bloco('salas-procedimentos', 1150, 400, 250, 1340, 500, 260)}
      ${bloco('equipamentos', 810, 742, 180, 960, 776, 560, `<span class="f nb-d"${fs(19)}>2 de SIS · 1 de ondas de choque · 2 de ultrassom</span>`)}
      <div class="a nb-andares rv"${at(1660, 160, 160, 760)}>
        <svg class="desk" viewBox="0 0 160 600" aria-hidden="true">
          <path class="nb-shaft" d="M40 20V580"/>
          ${[11, 10, 9, 8, 7, 6].map((a, k) => `<path class="nb-tick${a === 6 || a === 11 ? ' on' : ''}" d="M${a === 6 || a === 11 ? 16 : 30} ${40 + k * 104}H${a === 6 || a === 11 ? 64 : 50}"/>`).join('')}
        </svg>
        <b class="f nb-fl nb-11"${fs(56)}>11º</b>
        <b class="f nb-fl nb-6"${fs(56)}>6º</b>
        <p class="f nb-fl-t"${fs(17)}>Estrutura geral no 6º e no 11º andar</p>
      </div>
      ${futuros.length ? `<div class="a nb-fut"${at(120, 730, 600)}>${futuros.map((f) => `<p><b class="f"${fs(40)}>${cnt(f.valor)}</b><span class="f"${fs(16)}>${esc(f.rotulo)}</span></p>`).join('')}${D.dataReferencia ? `<p class="nb-ref"><span class="f"${fs(14)}>Dados de referência: ${esc(D.dataReferencia)}</span></p>` : ''}</div>` : ''}`;
  }

  /* ======================================================================
     04 · ESTRUTURA FÍSICA (elevador)
     ====================================================================== */
  function estruturaFisica() {
    const [a6, a11] = D.andares;
    const item = (it) => `<li>${it.qtd ? `<b class="f"${fs(54)}>${it.qtd}</b>` : '<i class="ef-dash"></i>'}<span class="f"${fs(28)}>${esc(it.nome)}</span></li>`;
    const fy = (k) => 190 + (11 - k) * 100; // y local do andar no desenho
    return `
      <div class="a"${at(120, 118, 640)}>
        <p class="ey f rv"${fs(16)}>Estrutura física</p>
        <h2 class="f h rv"${fs(54)}>Ambientes preparados para diferentes necessidades</h2>
        <p class="f ld ef-lead rv"${fs(21)}>A estrutura geral da UORT ocupa o 6º e o 11º andar, com ambientes para consultas, procedimentos e fisioterapia.</p>
      </div>
      <div class="ef-fotos">
        ${temFoto('recepcaoGeral') ? `<figure class="a ef-f1 rv"${at(120, 560, 250, 340)}>${foto('recepcaoGeral', { sizes: '260px' })}${legenda('recepcaoGeral')}</figure>` : ''}
        ${temFoto('corredorGeral') ? `<figure class="a ef-f2 rv"${at(400, 620, 240, 280)}>${foto('corredorGeral', { sizes: '260px' })}${legenda('corredorGeral')}</figure>` : ''}
      </div>
      <svg class="a ov desk ef-svg"${at(700, 120, 1140, 860)} viewBox="0 0 1140 860" aria-hidden="true">
        <rect class="ef-shaft" x="74" y="100" width="72" height="680" rx="6"/>
        <path class="ef-rail" d="M110 ${fy(6) - 80}V${fy(11) + 4}"/>
        <rect class="ef-ghost" x="82" y="${fy(11) - 62}" width="56" height="56" rx="5"/>
        ${[10, 9, 8, 7].map((k) => `<path class="ef-mid" d="M146 ${fy(k)}H210"/>`).join('')}
        <g class="ef-slab ef-s11"><path d="M146 ${fy(11)}H1130"/><path class="ef-sl2" d="M166 ${fy(11) - 16}H1130"/></g>
        <g class="ef-slab ef-s6"><path d="M146 ${fy(6)}H1130"/><path class="ef-sl2" d="M166 ${fy(6) - 16}H1130"/></g>
        <g class="ef-cab"><rect x="82" y="${fy(6) - 62}" width="56" height="56" rx="5"/><path d="M110 ${fy(6) - 56}V${fy(6) - 12}"/></g>
        <text class="ef-tag" x="110" y="74" text-anchor="middle">ANDAR</text>
      </svg>
      <p class="a ef-disp desk"${at(760, 132, 100)}><b class="f ef-num"${fs(40)}>06</b></p>
      <div class="a ef-p ef-p11 rv"${at(1000, 160, 820)}>
        <b class="f ef-an"${fs(112)}>11º</b>
        <div><ul class="ef-list">${a11.itens.map(item).join('')}</ul><p class="f ef-h"${fs(21)}>${esc(a11.horario)}</p></div>
      </div>
      <div class="a ef-p ef-p6 rv"${at(1000, 560, 820)}>
        <b class="f ef-an"${fs(112)}>6º</b>
        <ul class="ef-list">${a6.itens.map(item).join('')}</ul>
      </div>
      <p class="a f ef-note"${at(1000, 900, 800)}${''}><span class="f"${fs(15)}>Representação conceitual, sem escala. Não corresponde à planta dos andares.</span></p>`;
  }

  /* ======================================================================
     05 · ESPECIALIDADES (mapa anatômico)
     ====================================================================== */
  const AN = { x: 780, y: 270, s: 0.9 };
  const anP = (p) => [AN.x + AN.s * p[0], AN.y + AN.s * p[1]];
  const MEIA_FIGURA = 'M186 108C186 124 184 136 176 142C160 150 140 152 126 160C112 168 106 182 104 200C102 230 104 262 100 296C98 312 96 326 94 340C90 380 86 420 82 452C80 466 76 478 72 492C68 508 70 524 78 530C86 534 92 526 94 516C96 500 98 486 100 470C104 440 110 400 116 362C118 346 120 334 122 322C126 290 132 262 140 232C142 262 142 298 144 330C146 356 140 384 140 410C140 440 146 470 150 500C154 540 156 572 160 600C162 616 160 630 158 646C154 690 156 724 160 752C162 762 160 770 152 778C142 786 140 796 150 798L190 798C194 790 192 776 190 764C188 730 190 690 192 650C194 630 194 616 192 600C194 560 196 520 198 480C199 466 200 456 200 450';
  function figura(sufixo) {
    const id = 'an-meia-' + sufixo;
    return `<g class="an-fig">
        <ellipse cx="200" cy="62" rx="34" ry="42"/>
        <path id="${id}" d="${MEIA_FIGURA}"/>
        <use href="#${id}" transform="matrix(-1 0 0 1 400 0)"/>
        <path class="an-det" d="M150 146C170 152 186 150 200 146C214 150 230 152 250 146"/>
        <path class="an-det" d="M144 412C166 432 186 442 200 444C214 442 234 432 256 412"/>
        <path class="an-spine" d="M200 138V428"/>
      </g>`;
  }
  function especialidades() {
    const reg = D.especialidades.filter((e) => !e.complementar);
    const comp = D.especialidades.filter((e) => e.complementar);
    const lideres = reg.map((e, i) => {
      const [px, py] = anP(e.ponto);
      const x2 = e.lado === 'e' ? 722 : 1198;
      const x1 = e.lado === 'e' ? px - 14 : px + 14;
      return `<g class="an-spot" data-k="${e.id}" style="--i:${i}">
          <path class="an-lead" pathLength="1" d="M${x1} ${py}H${x2}"/>
          <circle class="an-halo" cx="${px}" cy="${py}" r="17"/>
          <circle class="an-dot" cx="${px}" cy="${py}" r="7"/>
        </g>`;
    }).join('');
    const rotulos = reg.map((e, i) => {
      const [, py] = anP(e.ponto);
      const esq = e.lado === 'e';
      return `<button type="button" class="a an-lab ${esq ? 'e' : 'd'}"${at(esq ? 400 : 1216, Math.round(py - 24), esq ? 310 : 360, null, 'i:' + i)} data-k="${e.id}">
          <span class="f an-n"${fs(14)}>${pad(i + 1)}</span><b class="f"${fs(30)}>${esc(e.nome)}</b>
        </button>`;
    }).join('');
    // figura para celular: pontos numerados
    const pontosMob = reg.map((e, i) => `<g class="an-spot" data-k="${e.id}" style="--i:${i}"><circle class="an-halo" cx="${e.ponto[0]}" cy="${e.ponto[1]}" r="17"/><circle class="an-dot" cx="${e.ponto[0]}" cy="${e.ponto[1]}" r="8"/><text x="${e.ponto[0] + (e.lado === 'e' ? -26 : 26)}" y="${e.ponto[1] + 7}" text-anchor="${e.lado === 'e' ? 'end' : 'start'}">${i + 1}</text></g>`).join('');
    return `
      <div class="a"${at(120, 118, 820)}>
        <p class="ey f rv"${fs(16)}>Especialidades</p>
        <h2 class="f h rv"${fs(58)}>10 especialidades.</h2>
        <p class="f h2 acc rv"${fs(36)}>Diferentes necessidades de cuidado.</p>
      </div>
      <svg class="a ov desk an-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080">
        <ellipse class="an-orb" cx="960" cy="630" rx="256" ry="372"/>
        <path class="an-orb-l" d="M1127 340H1228"/>
        <g transform="translate(${AN.x} ${AN.y}) scale(${AN.s})">${figura('d')}</g>
        ${lideres}
      </svg>
      <svg class="mob an-svg-m" viewBox="-40 0 480 820" aria-hidden="true">${figura('m')}${pontosMob}</svg>
      <div class="an-labs">${rotulos}</div>
      <div class="a an-comp rv"${at(1240, 262, 580)}>
        <p class="ey f"${fs(14)}>Atuação complementar</p>
        <ul>${comp.map((c) => `<li data-k="${c.id}"><b class="f"${fs(24)}>${esc(c.nome)}</b><span class="f"${fs(15)}>${esc(c.texto)}</span></li>`).join('')}</ul>
      </div>
      <div class="a an-note"${at(120, 838, 520)}>
        <p class="f"${fs(16)}>Os pontos indicam as regiões anatômicas relacionadas a cada especialidade. Ortopediatria, tumor ósseo e reumatologia não se limitam a uma única região do corpo. Ilustração conceitual.</p>
        <p class="f an-hint dig"${fs(15)}>Passe o mouse ou toque em uma especialidade para destacá-la.</p>
      </div>`;
  }

  /* ======================================================================
     06 · TECNOLOGIA
     ====================================================================== */
  function gCampo() {
    const rs = [30, 56, 84, 114, 146];
    const el = rs.map((r, i) => `<ellipse class="fl fl-e" style="--k:${i}" cx="${300 - r}" cy="150" rx="${r}" ry="${(r * 0.62).toFixed(1)}"/><ellipse class="fl fl-d" style="--k:${i}" cx="${300 + r}" cy="150" rx="${r}" ry="${(r * 0.62).toFixed(1)}"/>`).join('');
    return `<svg class="tc-g tc-campo" viewBox="0 0 600 300" aria-hidden="true">${el}<rect class="tc-core" x="290" y="104" width="20" height="92" rx="6"/></svg>`;
  }
  function gOndas() {
    const r = [0, 1, 2, 3].map((k) => `<circle class="ring" style="--k:${k}" cx="300" cy="150" r="140"/>`).join('');
    const guia = [35, 70, 105, 140].map((g) => `<circle class="guide" cx="300" cy="150" r="${g}"/>`).join('');
    return `<svg class="tc-g tc-ondas" viewBox="0 0 600 300" aria-hidden="true">${guia}${r}<circle class="tc-core" cx="300" cy="150" r="9"/></svg>`;
  }
  function gPulso() {
    let d = 'M0 150';
    for (let x = 0; x <= 1320; x += 3) {
      const t = (x % 120) / 120;
      const env = t < 0.55 ? Math.pow(Math.sin((Math.PI * t) / 0.55), 2) : 0;
      d += `L${x} ${(150 - 92 * env * Math.sin((2 * Math.PI * x) / 22)).toFixed(1)}`;
    }
    const barras = Array.from({ length: 11 }, (_, i) => `<path class="tc-bar" d="M${i * 60} 268V${i % 2 ? 252 : 240}"/>`).join('');
    return `<svg class="tc-g tc-pulso" viewBox="0 0 600 300" aria-hidden="true"><path class="tc-base" d="M0 150H600"/><g class="tc-wave"><path d="${d}"/></g>${barras}</svg>`;
  }
  function tecnologia() {
    const g = { campo: gCampo, ondas: gOndas, pulso: gPulso };
    const zonas = [
      { x: 120, w: 600 },
      { x: 800, w: 420 },
      { x: 1300, w: 500 },
    ];
    const total = D.equipamentos.reduce((s, e) => s + e.qtd, 0);
    return `
      <svg class="a ov desk"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="drw tc-div" pathLength="1" d="M760 330V940"/>
        <path class="drw tc-div" pathLength="1" d="M1260 330V940"/>
      </svg>
      <div class="a"${at(120, 118, 1040)}>
        <p class="ey f rv"${fs(16)}>Tecnologia e recursos disponíveis</p>
        <h2 class="f h rv"${fs(60)}>Tecnologia a serviço do cuidado ortopédico</h2>
      </div>
      <p class="a tc-total rv"${at(1300, 150, 500)}><b class="f"${fs(64)}>${cnt(total)}</b><span class="f"${fs(19)}>aparelhos de SIS, ondas de choque e ultrassom na estrutura geral da UORT</span></p>
      ${D.equipamentos.map((e, i) => {
        const z = zonas[i];
        return `<div class="a tc-z tc-${e.id}"${at(z.x, 330, z.w, 630)}>
            <div class="tc-gbox">${g[e.grafico]()}</div>
            <p class="tc-n"><span class="f num rv-n"${fs(200)}>${cnt(e.qtd)}</span><span class="f tc-u"${fs(22)}>${e.unidade}</span></p>
            <h3 class="f tc-name"${fs(32)}>${esc(e.nome)}${e.sigla ? ` <em>${e.sigla}</em>` : ''}</h3>
            <p class="f tc-leg"${fs(16)}>Representação gráfica: ${esc(e.legenda.toLowerCase())}</p>
          </div>`;
      }).join('')}
      <p class="a f tc-note"${at(120, 972, 1680)}><span class="f"${fs(15)}>Ilustrações abstratas e conceituais: não representam modelos de equipamentos nem procedimentos. A indicação de cada recurso depende de avaliação profissional.</span></p>`;
  }

  /* ======================================================================
     07 · TRATAMENTOS E CONTINUIDADE DO CUIDADO
     ====================================================================== */
  const TR_PATH = 'M-40 640C80 640 160 640 260 640C460 640 500 860 700 860C900 860 940 560 1140 560C1360 560 1440 860 1640 860C1760 860 1840 860 1960 860';
  const TR_NOS = [
    { x: 260, y: 640, lx: 120, ly: 500, w: 420, al: 'l' },
    { x: 700, y: 860, lx: 560, ly: 900, w: 400, al: 'l' },
    { x: 1140, y: 560, lx: 680, ly: 418, w: 430, al: 'r' },
    { x: 1640, y: 860, lx: 1220, ly: 900, w: 580, al: 'r' },
  ];
  const TR_TXT = [
    'Ponto de partida de cada plano de cuidado.',
    'Orientada pela necessidade de cada paciente.',
    'Entre as possibilidades disponíveis, quando indicado.',
    'Continuidade do cuidado ao longo do processo.',
  ];
  function tratamentos() {
    const chips = D.tratamentos.map((t, i) => {
      const y = 190 + i * 66;
      return `<li class="a tr-chip"${at(1240, y, 560, 56, 'i:' + i)}><span class="f tr-ci"${fs(14)}>${pad(i + 1)}</span><b class="f"${fs(24)}>${esc(t)}</b></li>`;
    }).join('');
    const ramos = D.tratamentos.map((t, i) => {
      const y = 190 + i * 66 + 28;
      return `<path class="tr-ramo" pathLength="1" style="--i:${i}" d="M1140 548C1140 ${y + 30} 1170 ${y} 1228 ${y}"/>`;
    }).join('');
    return `
      <div class="a"${at(120, 118, 960)}>
        <p class="ey f rv"${fs(16)}>Tratamentos e continuidade do cuidado</p>
        <h2 class="f h rv"${fs(66)}>O cuidado vai além da consulta</h2>
        <p class="f ld tr-lead rv"${fs(21)}>Cada paciente possui uma necessidade específica. As condutas e os tratamentos dependem da avaliação profissional.</p>
      </div>
      <svg class="a ov desk tr-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="tr-track" d="${TR_PATH}"/>
        <path class="tr-draw drw" pathLength="1" d="${TR_PATH}"/>
        <g class="tr-ramos pth" data-px="1140" data-py="560">${ramos}</g>
        ${TR_NOS.map((n) => `<g class="tr-dot pth" data-px="${n.x}" data-py="${n.y}"><circle class="halo" cx="${n.x}" cy="${n.y}" r="24"/><circle cx="${n.x}" cy="${n.y}" r="10"/></g>`).join('')}
      </svg>
      <div class="tr-steps">
        ${D.etapasCuidado.map((e, i) => {
          const n = TR_NOS[i];
          return `<div class="a tr-node tr-${n.al} pth"${at(n.lx, n.ly, n.w)} data-px="${n.x}" data-py="${n.y}">
              <span class="f tr-i"${fs(15)}>${pad(i + 1)}</span><b class="f"${fs(30)}>${esc(e)}</b><span class="f tr-t"${fs(17)}>${TR_TXT[i]}</span>
            </div>`;
        }).join('')}
      </div>
      <div class="tr-opts pth" data-px="1140" data-py="560">
        <p class="a ey f"${at(1240, 138, 560, null, 'fs:14')}>Possibilidades de tratamento</p>
        <ul>${chips}</ul>
      </div>`;
  }

  /* ======================================================================
     08 · FISIOTERAPIA
     ====================================================================== */
  function fisioterapia() {
    const F = D.fisioterapia;
    const ticks = Array.from({ length: 13 }, (_, i) => {
      const a = (i * 10 * Math.PI) / 180;
      const r1 = i % 3 === 0 ? 316 : 326;
      return `<path d="M${(360 + r1 * Math.cos(a)).toFixed(1)} ${(340 + r1 * Math.sin(a)).toFixed(1)}L${(360 + 344 * Math.cos(a)).toFixed(1)} ${(340 + 344 * Math.sin(a)).toFixed(1)}"/>`;
    }).join('');
    // arco de 0° a 120° (raio 300) em torno da articulação (360, 340) no desenho local
    const ax = (360 + 300 * Math.cos((120 * Math.PI) / 180)).toFixed(2);
    const ay = (340 + 300 * Math.sin((120 * Math.PI) / 180)).toFixed(2);
    return `
      <svg class="deco desk fi-bg" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <path d="M1560 0C1660 150 1760 250 1920 296V0Z" fill="rgba(255,255,255,.07)"/>
      </svg>
      <div class="a"${at(120, 118, 980)}>
        <p class="ey f rv"${fs(16)}>Fisioterapia</p>
        <h2 class="f h rv"${fs(66)}>Uma estrutura dedicada à recuperação funcional</h2>
        <p class="f ld fi-lead rv"${fs(22)}>A fisioterapia integra as possibilidades de continuidade do cuidado na UORT, conforme indicação profissional.</p>
      </div>
      <svg class="a ov desk fi-line"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="drw" pathLength="1" d="M120 600H948"/>
      </svg>
      <svg class="a fi-joint"${at(940, 260, 900, 760)} viewBox="0 0 900 760" aria-hidden="true">
        <path class="fi-fixed" d="M0 340H360"/>
        <g class="fi-ticks">${ticks}</g>
        <path class="fi-arc-bg" d="M660 340A300 300 0 0 1 ${ax} ${ay}"/>
        <path class="fi-arc" pathLength="1" d="M660 340A300 300 0 0 1 ${ax} ${ay}"/>
        <g class="fi-arm"><path d="M360 340H740"/><circle cx="740" cy="340" r="10"/></g>
        <circle class="fi-c" cx="360" cy="340" r="20"/><circle class="fi-c2" cx="360" cy="340" r="7"/>
      </svg>
      <p class="a f fi-cap desk"${at(1560, 880, 300)}><span class="f"${fs(15)}>Representação conceitual da amplitude de movimento de uma articulação.</span></p>
      <div class="a fi-info rv"${at(120, 650, 960)}>
        <div class="fi-andar"><b class="f"${fs(150)}>11º</b><span class="f"${fs(26)}>andar</span></div>
        <div class="fi-hora">
          <span class="f"${fs(22)}>Sala de fisioterapia</span>
          <b class="f"${fs(30)}>${esc(F.dias)}</b>
          <b class="f fi-hh"${fs(70)}>6h30 – 19h</b>
        </div>
      </div>`;
  }

  /* ======================================================================
     09 · ABERTURA DO CAPÍTULO 02
     ====================================================================== */
  function paAbertura() {
    const sangria = `<div class="pa-bleed" aria-hidden="${temFoto('fachadaNoite') ? 'false' : 'true'}">
        <div class="pa-photo">${foto('fachadaNoite', { sizes: '100vw', pos: '50% 40%' })}</div>
        <div class="pa-shade"></div>
      </div>`;
    return {
      sangria,
      inner: `
      <div class="a pa-copy"${at(120, 420, 1300)}>
        <p class="ey f" data-at="0.2"${fs(16)}>Capítulo 02</p>
        <h2 class="pa-h">
          <span class="mask"><span class="f h" data-at="0.42"${fs(124)}>Quando o cuidado</span></span>
          <span class="mask"><span class="f h acc" data-at="0.56"${fs(124)}>não pode esperar</span></span>
        </h2>
        <p class="f pa-sub" data-at="0.7"${fs(30)}>Pronto Atendimento Ortopédico UORT</p>
        <p class="f pa-msg" data-at="0.8"${fs(36)}>${esc(D.pa.mensagem)}</p>
      </div>
      ${temFoto('fachadaNoite') ? `<p class="a f pa-cap" data-at="0.76"${at(1500, 960, 300)}><span class="f"${fs(14)}>${esc(D.fotos.fachadaNoite.legenda)}</span></p>` : ''}`,
    };
  }

  /* ======================================================================
     10 · PA EM NÚMEROS
     ====================================================================== */
  function anel(n, raio, passo) {
    const t = Array.from({ length: n }, (_, i) => {
      const a = ((-90 + (360 * i) / n) * Math.PI) / 180;
      const r1 = raio - 34, r2 = raio;
      return `<path class="tk" style="--i:${i}" d="M${(300 + r1 * Math.cos(a)).toFixed(1)} ${(300 + r1 * Math.sin(a)).toFixed(1)}L${(300 + r2 * Math.cos(a)).toFixed(1)} ${(300 + r2 * Math.sin(a)).toFixed(1)}"/>`;
    }).join('');
    return `<svg class="pn-ring" viewBox="0 0 600 600" style="--d:${passo}ms" aria-hidden="true"><circle class="pn-orb" cx="300" cy="300" r="${raio - 60}"/>${t}</svg>`;
  }
  function paNumeros() {
    const [a, r] = D.pa.indicadores;
    return `
      <div class="a"${at(120, 118, 1400)}>
        <p class="ey f rv"${fs(16)}>Pronto Atendimento em números</p>
        <h2 class="f h rv"${fs(60)}>Capacidade assistencial em números</h2>
        <p class="f ld pn-nota rv"${fs(22)}>${esc(D.pa.notaIndicadores)}</p>
      </div>
      <div class="a pn-b pn-a"${at(300, 330, 640, 640)}>
        ${anel(a.valor, 300, 18)}
        <div class="pn-c"><span class="f num rv-n"${fs(270)}>${cnt(a.valor)}</span><b class="f"${fs(30)}>${esc(a.rotulo)}</b><span class="f pn-per"${fs(22)}>${esc(a.periodo)} · média</span></div>
      </div>
      <div class="a pn-b pn-r"${at(1130, 390, 520, 520)}>
        ${anel(r.valor, 300, 24)}
        <div class="pn-c"><span class="f num rv-n"${fs(220)}>${cnt(r.valor)}</span><b class="f"${fs(28)}>${esc(r.rotulo)}</b><span class="f pn-per"${fs(21)}>${esc(r.periodo)} · média</span></div>
      </div>
      <p class="a f pn-leg rv"${at(1250, 930, 560)}><span class="f"${fs(15)}>Cada marcação dos anéis representa uma unidade da média semanal.</span></p>`;
  }

  /* ======================================================================
     11 · ESTRUTURA PRÓPRIA DO PA
     ====================================================================== */
  function paEstrutura() {
    return `
      <div class="a"${at(120, 118, 760)}>
        <p class="ey f rv"${fs(16)}>Estrutura própria do Pronto Atendimento</p>
        <h2 class="f h rv"${fs(54)}>Uma estrutura organizada para acolher e atender</h2>
        <p class="f ld pe-lead rv"${fs(18)}>Os itens representam recursos assistenciais: alguns são boxes e outros podem reunir mais de um ambiente.</p>
      </div>
      ${temFoto('boxGesso') ? `<figure class="a pe-f1 rv"${at(120, 470, 330, 480)}>${foto('boxGesso', { sizes: '(max-width: 820px) 100vw, 360px', pos: '50% 40%' })}${legenda('boxGesso')}</figure>` : ''}
      ${temFoto('ambienteLeito') ? `<figure class="a pe-f2 rv"${at(480, 610, 440, 300)}>${foto('ambienteLeito', { sizes: '(max-width: 820px) 100vw, 480px', pos: '60% 60%' })}${legenda('ambienteLeito')}</figure>` : ''}
      <ol class="a pe-list"${at(1000, 112, 820)}>
        ${D.pa.recursos.map((r, i) => `<li class="pe-i" style="--i:${i}"><span class="f pe-n"${fs(76)}>${pad(i + 1)}</span><div><b class="f"${fs(30)}>${esc(r.nome)}</b><span class="f"${fs(19)}>${esc(r.texto)}</span></div></li>`).join('')}
      </ol>`;
  }

  /* ======================================================================
     12 · CONHEÇA OS AMBIENTES (galeria)
     ====================================================================== */
  function paAmbientes() {
    const fig = (key, cls, pos, sizes) => (temFoto(key) ? `<figure class="${cls}">${foto(key, { pos, sizes })}${legenda(key)}</figure>` : '');
    const intro = `
        <p class="ey f"${fs(16)}>Pronto Atendimento · Galeria</p>
        <h2 class="f h"${fs(64)}>Conheça os ambientes</h2>
        <p class="f ld"${fs(21)}>Registros fotográficos reais do Pronto Atendimento Ortopédico UORT.</p>`;
    return `
      <div class="gal-motion">
        <div class="gal-track">
          <div class="gal-intro">${intro}<p class="f gal-hint dig"${fs(15)}>Continue rolando para percorrer a galeria →</p></div>
          ${fig('fachadaNoite', 'gal-i gal-w', '50% 45%', '(max-width: 820px) 100vw, 60vw')}
          ${fig('boxGesso', 'gal-i gal-v', '50% 40%', '(max-width: 820px) 100vw, 30vw')}
          ${fig('ambienteLeito', 'gal-i gal-l', '55% 60%', '(max-width: 820px) 100vw, 45vw')}
          ${fig('fachadaLetreiro', 'gal-i gal-v', '50% 30%', '(max-width: 820px) 100vw, 30vw')}
        </div>
      </div>
      <div class="gal-static">
        <div class="a"${at(120, 118, 520)}>${intro}</div>
        ${fig('fachadaNoite', 'a gs-1', '50% 42%', '1200px').replace('class="a gs-1"', `class="a gs-1"${at(700, 118, 1100, 560)}`)}
        ${fig('ambienteLeito', 'a gs-2', '58% 62%', '600px').replace('class="a gs-2"', `class="a gs-2"${at(120, 520, 540, 380)}`)}
        ${fig('boxGesso', 'a gs-3', '50% 24%', '600px').replace('class="a gs-3"', `class="a gs-3"${at(700, 708, 530, 262)}`)}
        ${fig('fachadaLetreiro', 'a gs-4', '50% 33%', '600px').replace('class="a gs-4"', `class="a gs-4"${at(1260, 708, 540, 262)}`)}
      </div>`;
  }

  /* ======================================================================
     13 · DO ACOLHIMENTO À ASSISTÊNCIA (fluxo)
     ====================================================================== */
  function paFluxo() {
    const X = [220, 500, 780, 1060];
    const JX = 1320, Y = 600;
    const BY = [300, 450, 600, 750, 900];
    const ramos = BY.map((y, i) => `<path class="fx-ramo" pathLength="1" style="--i:${i}" d="M${JX} ${Y}C${JX + 80} ${Y} ${JX + 70} ${y} ${JX + 150} ${y}H1474"/>`).join('');
    const nosMain = D.pa.fluxo.map((s, i) => {
      const cima = i % 2 === 1;
      return `<div class="a fx-node ${cima ? 'fx-t' : 'fx-b'} pth"${at(X[i] - 140, cima ? 488 : 648, 280)} data-px="${X[i]}" data-py="${Y}"><span class="f fx-i"${fs(15)}>${pad(i + 1)}</span><b class="f"${fs(28)}>${esc(s)}</b></div>`;
    }).join('');
    return `
      <div class="a"${at(120, 118, 1180)}>
        <p class="ey f rv"${fs(16)}>Do acolhimento à assistência</p>
        <h2 class="f h rv"${fs(60)}>Atendimento organizado em cada etapa</h2>
        <p class="f ld fx-lead rv"${fs(20)}>Após a avaliação médica, os encaminhamentos dependem da indicação para cada paciente e não representam etapas obrigatórias.</p>
      </div>
      <svg class="a ov desk fx-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="fx-track" d="M120 ${Y}H${JX}"/>
        <path class="fx-main drw" pathLength="1" d="M120 ${Y}H${JX}"/>
        <g class="fx-ramos pth" data-px="${JX}" data-py="${Y}">${ramos}</g>
        ${X.map((x) => `<g class="fx-dot pth" data-px="${x}" data-py="${Y}"><circle class="halo" cx="${x}" cy="${Y}" r="24"/><circle cx="${x}" cy="${Y}" r="10"/></g>`).join('')}
        <g class="fx-dot fx-j pth" data-px="${JX}" data-py="${Y}"><rect x="${JX - 13}" y="${Y - 13}" width="26" height="26" rx="4" transform="rotate(45 ${JX} ${Y})"/></g>
      </svg>
      <div class="fx-nodes">
        ${nosMain}
        <div class="a fx-node fx-b fx-cond pth"${at(JX - 350, 648, 360)} data-px="${JX}" data-py="${Y}"><span class="f fx-i"${fs(15)}>05</span><b class="f"${fs(28)}>${esc(D.pa.conduta)}</b></div>
      </div>
      <div class="fx-br pth" data-px="${JX}" data-py="${Y}">
        <p class="a ey ey-n f"${at(1494, 226, 420, null, 'fs:14')}>Possíveis encaminhamentos</p>
        <ul>${D.pa.encaminhamentos.map((e, i) => `<li class="a fx-b-i"${at(1494, BY[i] - 26, 340, null, 'i:' + i)}><b class="f"${fs(24)}>${esc(e)}</b></li>`).join('')}</ul>
      </div>`;
  }

  /* ======================================================================
     14 · HORÁRIO E ACESSO
     ====================================================================== */
  function paHorario() {
    const H = D.pa.horarios;
    const horas = H.reduce((s, d) => s + (d.abre === null ? 0 : d.fecha - d.abre), 0);
    const hh = (h) => pad(h) + 'h';
    const linhas = H.map((d, i) => `<div class="hr-row${d.abre === null ? ' off' : ''}" style="--i:${i}">
        <span class="f hr-day"${fs(24)}>${esc(d.dia)}</span>
        <div class="hr-track">${d.abre === null ? `<span class="f hr-none"${fs(18)}>—</span>` : `<i class="hr-bar" style="--a:${d.abre};--b:${d.fecha}"><em class="f"${fs(19)}>${hh(d.abre)} – ${hh(d.fecha)}</em></i>`}</div>
      </div>`).join('');
    return `
      <div class="a"${at(120, 118, 1300)}>
        <p class="ey f rv"${fs(16)}>Horário e acesso</p>
        <h2 class="f h rv"${fs(60)}>Pronto Atendimento Ortopédico sem agendamento prévio</h2>
      </div>
      <ul class="a hr-sum rv"${at(120, 322, 1300)}>
        <li><span class="f"${fs(17)}>Segunda a sexta</span><b class="f"${fs(34)}>07h às 19h</b></li>
        <li><span class="f"${fs(17)}>Sábado</span><b class="f"${fs(34)}>07h às 13h</b></li>
      </ul>
      <div class="a hr"${at(120, 448, 1340)}>
        <div class="hr-axis"><span></span><div class="hr-scale">${[0, 6, 12, 18, 24].map((h) => `<b class="f" style="--h:${h};--fs:15">${h}h</b>`).join('')}</div></div>
        ${linhas}
        <i class="hr-cursor desk" aria-hidden="true"></i>
      </div>
      <div class="a hr-tot rv"${at(1540, 430, 280)}>
        <b class="f num"${fs(200)}>${cnt(horas)}</b>
        <span class="f"${fs(22)}>horas semanais de funcionamento programado</span>
        <p class="f hr-calc"${fs(14)}>Cálculo: 5 dias × 12 horas + 6 horas aos sábados. Não considera alterações em feriados.</p>
        <p class="f hr-calc"${fs(14)}>Funcionamento em horários definidos: o serviço não opera 24 horas.</p>
      </div>`;
  }

  /* ======================================================================
     15 · ENCERRAMENTO
     ====================================================================== */
  function encerramento() {
    const I = D.identidade;
    const pil = [
      { t: 'Estrutura física', alvo: 'estrutura-fisica' },
      { t: 'Especialidades', alvo: 'especialidades' },
      { t: 'Tecnologia', alvo: 'tecnologia' },
      { t: 'Tratamentos', alvo: 'tratamentos' },
      { t: 'Fisioterapia', alvo: 'fisioterapia' },
      { t: 'Pronto Atendimento', alvo: 'pa-abertura' },
    ];
    const C = 340, R = 280;
    const angs = [-90, -30, 30, 90, 150, 210];
    const nos = angs.map((g, i) => {
      const a = (g * Math.PI) / 180;
      return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), g };
    });
    const lab = (n, i) => {
      const p = pil[i];
      let x, y, w = 230, cls;
      if (n.g === -90) { x = n.x - 150; y = n.y - 74; w = 300; cls = 'c'; }
      else if (n.g === 90) { x = n.x - 150; y = n.y + 30; w = 300; cls = 'c'; }
      else if (Math.cos((n.g * Math.PI) / 180) > 0) { x = n.x + 30; y = n.y - 20; cls = 'l'; }
      else { x = n.x - 30 - w; y = n.y - 20; cls = 'r'; }
      return `<a class="a en-lab en-${cls}" href="#${p.alvo}"${at(Math.round(x), Math.round(y), w, null, 'i:' + i)}><span class="f en-i"${fs(13)}>${pad(i + 1)}</span><b class="f"${fs(23)}>${p.t}</b></a>`;
    };
    return `
      <svg class="deco desk cp-waves" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 900C340 800 560 1040 920 970S1520 750 1960 870" />
        <path d="M-40 940C360 840 600 1070 940 1010S1540 800 1960 920" />
      </svg>
      <div class="a"${at(120, 118, 720)}>
        <p class="ey f rv"${fs(16)}>Encerramento</p>
        <h2 class="f h rv"${fs(56)}>Uma estrutura completa para diferentes momentos do cuidado ortopédico</h2>
      </div>
      <div class="a en-sign rv"${at(120, 640, 760)}>
        <img src="${I.logoBranco}" alt="UORT" width="339" height="144">
        <p class="f en-ass"${fs(34)}>${esc(I.assinatura)}</p>
        <div class="en-acts dig">
          <a class="en-btn" href="${I.pdf}" download="${I.pdfNome}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>Baixar apresentação em PDF</a>
          <a class="en-btn ghost" href="#capa">Voltar ao início</a>
        </div>
      </div>
      <div class="a en-rad"${at(1020, 220, 680, 680)}>
        <svg class="desk" viewBox="0 0 680 680" aria-hidden="true">
          <circle class="en-orb" cx="${C}" cy="${C}" r="${R}"/>
          <circle class="en-orb2" cx="${C}" cy="${C}" r="150"/>
          ${nos.map((n, i) => `<path class="en-ray" pathLength="1" style="--i:${i}" d="M${C} ${C}L${n.x.toFixed(1)} ${n.y.toFixed(1)}"/>`).join('')}
          ${nos.map((n, i) => `<g class="en-dot" style="--i:${i}"><circle class="halo" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="22"/><circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="9"/></g>`).join('')}
          <circle class="en-core" cx="${C}" cy="${C}" r="104"/>
          <g transform="translate(${C} ${C + 30}) scale(.62)">${uMarca('en-u')}</g>
        </svg>
        <nav class="en-labs" aria-label="Pilares da UORT">${nos.map(lab).join('')}</nav>
      </div>`;
  }

  /* ---------------- montagem ---------------- */
  const RENDER = {
    capa, 'estrutura-movimento': estruturaMovimento, numeros, 'estrutura-fisica': estruturaFisica,
    especialidades, tecnologia, tratamentos, fisioterapia, 'pa-abertura': paAbertura, 'pa-numeros': paNumeros,
    'pa-estrutura': paEstrutura, 'pa-ambientes': paAmbientes, 'pa-fluxo': paFluxo, 'pa-horario': paHorario, encerramento,
  };

  function render(opts) {
    PDF = !!(opts && opts.pdf);
    const total = D.laminas.length;
    return D.laminas.map((meta, i) => {
      const out = RENDER[meta.id]();
      return typeof out === 'string' ? moldura(meta, i + 1, total, out) : moldura(meta, i + 1, total, out.inner, out.sangria);
    }).join('\n');
  }

  window.UORTLaminas = { render };
})();
