/* ==========================================================================
   UORT · Apresentação institucional — LÂMINAS
   Gera o HTML das 20 lâminas a partir de UORT_INST (conteudo.js).
     Capítulo 01 · Pronto Atendimento Ortopédico (lâminas 01–12)
     Capítulo 02 · A estrutura por trás do cuidado (lâminas 13–20)
   É usado pelas duas rotas:
     /institucional      → versão digital (animações e interações em apresentacao.js)
     /institucional/pdf  → versão estática para o PDF (pdf.js)
   Cada lâmina é composta num palco 16:9 de 1920 × 1080 unidades (--u).
   Classes utilitárias: .dig = só na versão digital · .so = só na versão
   estática (PDF / movimento reduzido) · .mo = só com movimento.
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
  const cnt = (v) => `<span class="cnt" data-to="${v}">${v}</span>`;
  const ext = ' target="_blank" rel="noopener"';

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

  /* ---------------- ícones de linha (grade 24 × 24) ---------------- */
  const ICO = {
    recepcao: '<path d="M3 20h18M5 20v-6h14v6"/><circle cx="12" cy="7.5" r="3"/><path d="M9 14v-1.5a3 3 0 0 1 6 0V14"/>',
    triagem: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8 13.5h2l1.4-3 2.2 6 1.4-3H16"/>',
    consultorio: '<path d="M6 3v5.5a4 4 0 0 0 8 0V3"/><path d="M10 12.5V15a4.5 4.5 0 0 0 9 0v-1.5"/><circle cx="19" cy="11.5" r="2"/>',
    procedimentos: '<path d="m4.5 15.5 11-11 4 4-11 11z"/><path d="m9 11 4 4M11 9l4 4M7.5 18.5l-2 2"/>',
    medicacao: '<path d="M6 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><path d="M4 12h16v5H4zM6 17v3M18 17v3"/><path d="M12 1.8c1.3 1.6 2 2.6 2 3.4a2 2 0 0 1-4 0c0-.8.7-1.8 2-3.4z" transform="translate(0 .4) scale(1)"/>',
    raiox: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9.5 9.5 5 5"/><circle cx="8.2" cy="9.4" r="1.5"/><circle cx="9.4" cy="8.2" r="1.5"/><circle cx="14.6" cy="15.8" r="1.5"/><circle cx="15.8" cy="14.6" r="1.5"/>',
    observacao: '<path d="M3 19V8M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="12" r="1.8"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pdf: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/>',
    rota: '<path d="M5 19c3-6 11-2 14-12"/><circle cx="5" cy="19" r="2"/><path d="m15 6 4 1 1-4"/>',
    topo: '<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  };
  const icone = (k, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k] || ''}</svg>`;

  /* ---------------- elementos gráficos derivados da marca ---------------- */
  // "U" da marca (mesmo desenho do favicon): duas hastes e a curva inferior
  const uMarca = (cls, extra) => `<path class="${cls || ''}"${extra || ''} d="M-58 -96V-6A58 58 0 0 0 58 -6V-96"/>`;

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
    // identificadores antigos continuam válidos como links (#pa-abertura, #fisioterapia…)
    const ancoras = (meta.ancoras || []).map((a) => `<i class="sl-anc" id="${a}" aria-hidden="true"></i>`).join('');
    return `<section class="sl sl--${meta.id} t-${meta.tema}${pin}" id="${meta.id}" data-n="${n}" data-cap="${meta.capitulo}" data-tema="${meta.tema}" data-titulo="${esc(meta.titulo)}"${alvos} aria-label="${esc(meta.titulo)}"${meta.fixa ? ` style="--len:${meta.fixa}"` : ''}>
      ${ancoras}<div class="sl-sticky">${sangria || ''}<div class="stage">${inner}${rodape(meta, n, total)}</div></div>
    </section>`;
  }

  // traçado com pontos que acendem quando a linha chega até eles (.pth)
  const pontos = (nos, cls) => nos.map((n) => `<g class="${cls} pth" data-px="${n.x}" data-py="${n.y}"><circle class="halo" cx="${n.x}" cy="${n.y}" r="22"/><circle cx="${n.x}" cy="${n.y}" r="9"/></g>`).join('');

  /* ======================================================================
     CAPÍTULO 01 · PRONTO ATENDIMENTO ORTOPÉDICO
     ====================================================================== */

  /* 01 · CAPA ------------------------------------------------------------ */
  function capa() {
    const I = D.identidade, P = D.pa;
    // três faixas concêntricas no desenho do "U" cobrem a foto e se recolhem na abertura
    const faixas = [62, 187, 312].map((x, i) => `<path class="cp-band" style="--i:${i}" pathLength="1" d="M${x} -20V570A${370 - x} ${370 - x} 0 0 0 ${740 - x} 570V-20"/>`).join('');
    return `
      <svg class="deco cp-waves" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 860C320 760 520 1010 900 930S1500 700 1960 820" />
        <path d="M-40 900C340 800 560 1040 920 970S1520 750 1960 870" />
        <path d="M-40 940C360 840 600 1070 940 1010S1540 800 1960 920" />
      </svg>
      <div class="a cp-photo"${at(1060, 0, 740, 940)}>
        <div class="cp-u">${foto('fachadaLetreiro', { sizes: '(max-width: 820px) 100vw, 40vw', eager: true, pos: '50% 34%' })}
          <svg class="cp-curtain mo" viewBox="0 0 740 940" preserveAspectRatio="none" aria-hidden="true">${faixas}</svg>
        </div>
        <svg class="cp-uline desk" viewBox="0 0 740 940" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 0V570A369 369 0 0 0 739 570V0"/></svg>
      </div>
      <div class="a cp-copy"${at(120, 132, 900)}>
        <p class="ey f rv"${fs(16)}>Apresentação institucional</p>
        <span class="cp-logo rv"><img src="${I.logoBranco}" alt="UORT" width="339" height="144"></span>
        <h1 class="cp-h" aria-label="${esc(P.nome)}">
          <span class="mask"><span class="f h"${fs(90)}>Pronto Atendimento</span></span>
          <span class="mask"><span class="f h"${fs(90)}>Ortopédico</span></span>
          <span class="mask"><span class="f h acc"${fs(90)}>UORT</span></span>
        </h1>
        <p class="f ld rv cp-lead"${fs(26)}>${esc(P.subtitulo)}</p>
      </div>
      <ol class="a cp-index rv"${at(120, 840, 900)}>
        ${D.capitulos.map((c) => `<li><b class="f"${fs(15)}>Capítulo ${c.numero}</b><span class="f"${fs(22)}>${esc(c.titulo)}</span></li>`).join('')}
      </ol>`;
  }

  /* 02 · ACESSO IMEDIATO -------------------------------------------------- */
  const AC_PATH = 'M-40 790C120 790 200 770 330 770C500 770 580 700 760 700C940 700 1010 800 1190 800C1370 800 1440 710 1620 710C1760 710 1860 780 1960 940';
  const AC_NOS = [{ x: 330, y: 770 }, { x: 760, y: 700 }, { x: 1190, y: 800 }, { x: 1620, y: 710 }];
  const AC_ICO = ['consultorio', 'raiox', 'procedimentos', 'observacao'];
  function paAcesso() {
    const A = D.pa.acesso;
    const nos = A.pilares.map((p, i) => {
      const n = AC_NOS[i];
      return `<div class="a ac-node pth"${at(n.x - 160, n.y + 44, 320)} data-px="${n.x}" data-py="${n.y}">
          <span class="ac-ic">${icone(AC_ICO[i])}</span>
          <span class="f ac-i"${fs(14)}>${pad(i + 1)}</span>
          <b class="f"${fs(28)}>${esc(p.titulo)}</b>
          <span class="f ac-t"${fs(18)}>${esc(p.texto)}</span>
        </div>`;
    }).join('');
    return `
      <div class="a"${at(120, 112, 1000)}>
        <p class="ey f rv"${fs(16)}>${esc(D.pa.nome)}</p>
        <h2 class="ac-h">
          <span class="mask"><span class="f h"${fs(80)}>Salvador já tem</span></span>
          <span class="mask"><span class="f h"${fs(80)}>acesso imediato.</span></span>
        </h2>
        <p class="f ac-dest rv"${fs(40)}>${esc(A.destaque)}</p>
      </div>
      <div class="a ac-copy"${at(1180, 150, 620)}>
        <p class="f ld rv"${fs(24)}>${esc(A.texto)}</p>
        <p class="f ac-nota rv"${fs(15)}>${esc(A.nota)}</p>
      </div>
      <svg class="a ov desk ac-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="ac-track" d="${AC_PATH}"/>
        <path class="ac-draw drw" pathLength="1" d="${AC_PATH}"/>
        ${pontos(AC_NOS, 'ac-dot')}
      </svg>
      <div class="ac-nodes">${nos}</div>
      <p class="a f ac-next dig" data-at=".86"${at(1560, 950, 260, null, 'fs:14')}>Localização ↓</p>`;
  }

  /* 03 · LOCALIZAÇÃO ------------------------------------------------------- */
  function paLocalizacao() {
    const L = D.localizacao, tel = D.contatos[0];
    const passos = ['Salvador', 'Caminho das Árvores', 'Av. ACM', 'UORT'];
    const sangria = `<div class="mp-wrap">
        <div class="mp" role="img" aria-label="Mapa: a UORT na Avenida Antônio Carlos Magalhães, no Caminho das Árvores, perto do Shopping da Bahia e do Salvador Shopping, em Salvador."></div>
        <div class="mp-veil"></div>
        <p class="mp-attr"><a href="${L.atribuicaoUrl}"${ext}>${esc(L.atribuicao)}</a></p>
      </div>`;
    return {
      sangria,
      inner: `
      <div class="a mp-copy"${at(120, 112, 700)}>
        <p class="ey f rv"${fs(16)}>Localização</p>
        <h2 class="f h rv"${fs(50)}>${esc(L.titulo)}</h2>
        <ol class="mp-steps dig rv">${passos.map((p, i) => `<li data-k="${i}"><i></i><span class="f"${fs(15)}>${p}</span></li>`).join('')}</ol>
      </div>
      <div class="a mp-card" data-at=".8"${at(120, 560, 650)}>
        <p class="f mp-pre"${fs(14)}>${icone('pin')}Endereço</p>
        <p class="f mp-ed"${fs(30)}>${esc(L.edificio)}</p>
        <p class="f mp-end"${fs(21)}>${esc(L.logradouro)}<br>${esc(L.bairro)} · ${esc(L.cidade)}<br>CEP ${esc(L.cep)}</p>
        <p class="mp-tel"><span class="f"${fs(14)}>${esc(tel.rotulo)}</span><a class="f" href="${tel.href}"${fs(28)}>${esc(tel.valor)}</a></p>
        <div class="mp-acts">
          <a class="btn dig" href="${L.mapsUrl}"${ext}>${icone('rota')}Como chegar</a>
          <a class="mp-qr so" href="${L.mapsUrl}"${ext}><img src="${L.qr}" alt="QR Code: rota até a UORT no Google Maps" width="132" height="132"><span class="f"${fs(15)}>Aponte a câmera para abrir a rota no Google Maps</span></a>
        </div>
      </div>`,
    };
  }

  /* 04 · O PA EM NÚMEROS -------------------------------------------------- */
  function paNumeros() {
    const [a, r] = D.pa.indicadores;
    const marcas = (n) => `<div class="pn-ticks" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
    const bloco = (ind, x, w, limiar, cls) => `
      <div class="a pn-n ${cls}"${at(x, 300, w)}>
        <span class="mask"><span class="f num" data-at="${limiar}"${fs(430)}>${cnt(ind.valor)}</span></span>
        <div class="pn-g" data-at="${limiar + 0.04}">${marcas(ind.valor)}</div>
        <p class="f pn-l" data-at="${limiar + 0.08}"${fs(38)}><b>${esc(ind.rotulo)}</b> ${esc(ind.periodo)}</p>
      </div>`;
    return `
      <div class="a"${at(120, 112, 1300)}>
        <p class="ey f rv"${fs(16)}>O Pronto Atendimento em números</p>
        <h2 class="f h rv"${fs(52)}>Capacidade assistencial do Pronto Atendimento</h2>
      </div>
      <svg class="a ov desk pn-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="drw" pathLength="1" d="M990 300V930"/>
      </svg>
      ${bloco(a, 120, 820, 0.06, 'pn-a')}
      ${bloco(r, 1080, 740, 0.5, 'pn-r')}
      <p class="a f pn-nota" data-at=".1"${at(120, 958, 1200)}><span class="f"${fs(17)}>${esc(D.pa.notaIndicadores)}</span></p>`;
  }

  /* 05 · POR DENTRO DO PA (vídeo) ----------------------------------------- */
  function paVideo() {
    const V = D.video;
    const capa = foto(V.capa, { cls: 'vd-capa', sizes: '(max-width: 820px) 80vw, 460px', pos: '50% 30%' });
    const play = `<span class="vd-play" aria-hidden="true">${icone('play')}</span>`;
    // PDF: capa + ícone de play com link; digital: o iframe do Drive só é criado no clique
    const player = PDF
      ? `<a class="vd-player" href="${V.view}"${ext}>${capa}${play}</a>`
      : `<div class="vd-player" data-src="${V.preview}">${capa}<button type="button" class="vd-btn js-video" aria-label="Reproduzir o vídeo “${esc(V.titulo)}”">${play}<span class="f vd-lb"${fs(16)}>Reproduzir</span></button></div>`;
    return `
      ${ondaCanto('#e3f5f7')}
      <div class="a vd-copy"${at(120, 112, 560)}>
        <p class="ey f rv"${fs(16)}>Por dentro do PA</p>
        <h2 class="f h rv"${fs(54)}>${esc(V.titulo)}</h2>
        <p class="f ld rv"${fs(22)}>Um percurso em vídeo pela estrutura do Pronto Atendimento Ortopédico UORT.</p>
        <ul class="vd-meta rv">
          <li><span class="f"${fs(13)}>Duração</span><b class="f"${fs(30)}>${esc(V.duracao)}</b></li>
          <li><span class="f"${fs(13)}>Formato</span><b class="f"${fs(30)}>Vertical</b></li>
        </ul>
      </div>
      <div class="a vd-frame rv"${at(744, 128, 432, 768)}>${player}</div>
      <div class="a vd-side rv"${at(1300, 520, 500)}>
        <p class="f ld dig"${fs(18)}>O vídeo é exibido a partir do Google Drive e só é carregado quando você clicar em reproduzir.</p>
        <a class="btn ghost dig" href="${V.view}"${ext}>${icone('externo')}Assistir ao vídeo</a>
        <a class="vd-qr so" href="${V.view}"${ext}><img src="${V.qr}" alt="QR Code: vídeo do Pronto Atendimento no Google Drive" width="150" height="150"><span class="f"${fs(16)}>Aponte a câmera ou clique para assistir ao vídeo no Google Drive</span></a>
      </div>`;
  }

  /* 06 · ESTRUTURA FÍSICA E ASSISTENCIAL ---------------------------------- */
  function paEstrutura() {
    const R = D.pa.recursos;
    return `
      <div class="a"${at(120, 112, 780)}>
        <p class="ey f rv"${fs(16)}>Estrutura física e assistencial</p>
        <h2 class="f h rv"${fs(52)}>Uma estrutura própria para o atendimento ortopédico</h2>
        <p class="f ld pe-lead rv"${fs(18)}>Os itens representam recursos assistenciais: alguns são boxes e outros podem reunir mais de um ambiente.</p>
      </div>
      <p class="a pe-tot rv"${at(490, 430, 420)}><b class="f num"${fs(120)}>${cnt(R.length)}</b><span class="f"${fs(20)}>recursos assistenciais no Pronto Atendimento</span></p>
      ${temFoto('boxGesso') ? `<figure class="a pe-f1 rv"${at(120, 470, 330, 480)}>${foto('boxGesso', { sizes: '(max-width: 820px) 100vw, 360px', pos: '50% 40%' })}${legenda('boxGesso')}</figure>` : ''}
      ${temFoto('ambienteLeito') ? `<figure class="a pe-f2 rv"${at(480, 690, 440, 260)}>${foto('ambienteLeito', { sizes: '(max-width: 820px) 100vw, 480px', pos: '60% 60%' })}${legenda('ambienteLeito')}</figure>` : ''}
      <ol class="a pe-list"${at(1000, 104, 820)}>
        ${R.map((r, i) => `<li class="pe-i" style="--i:${i}"><span class="f pe-n"${fs(60)}>${pad(i + 1)}</span><span class="pe-ic">${icone(r.icone)}</span><div><b class="f"${fs(28)}>${esc(r.nome)}</b><span class="f"${fs(18)}>${esc(r.texto)}</span></div></li>`).join('')}
      </ol>`;
  }

  /* 07 · CONHEÇA NOSSA ESTRUTURA (galeria imersiva) ------------------------ */
  function paAmbientes() {
    const fotos = D.galeria.filter(temFoto);
    const n = fotos.length;
    const FORMATO = { fachadaNoite: 'gal-w', fachadaLetreiro: 'gal-v', boxGesso: 'gal-v', ambienteLeito: 'gal-l' };
    const POS = { fachadaNoite: '50% 45%', fachadaLetreiro: '50% 30%', boxGesso: '50% 40%', ambienteLeito: '55% 60%' };
    const num = (i) => `<span class="gal-num"><b>${pad(i + 1)}</b> / ${pad(n)}</span>`;
    const intro = `
        <p class="ey f"${fs(16)}>Pronto Atendimento · Galeria</p>
        <h2 class="f h"${fs(64)}>Conheça nossa estrutura</h2>
        <p class="f ld"${fs(21)}>Registros fotográficos reais do Pronto Atendimento Ortopédico UORT.</p>`;
    // versão estática (PDF): as quatro fotos de uma vez
    const QS = [at(700, 112, 1100, 560), at(120, 520, 540, 400), at(700, 700, 530, 270), at(1270, 700, 530, 270)];
    const PS = ['50% 42%', '58% 62%', '50% 24%', '50% 33%'];
    const ordemPdf = ['fachadaNoite', 'ambienteLeito', 'boxGesso', 'fachadaLetreiro'].filter((k) => fotos.includes(k));
    return `
      <div class="gal-motion">
        <div class="gal-mhead mob">${intro}</div>
        <div class="gal-track" tabindex="0" aria-label="Galeria de fotos do Pronto Atendimento">
          <div class="gal-intro">${intro}<p class="f gal-hint dig"${fs(15)}>Continue rolando para percorrer a galeria →</p></div>
          ${fotos.map((k, i) => `<figure class="gal-i ${FORMATO[k] || 'gal-w'}" style="--k:${i}">${foto(k, { pos: POS[k], sizes: '(max-width: 820px) 86vw, 60vw' })}${num(i)}${legenda(k)}</figure>`).join('')}
        </div>
        <div class="gal-prog dig" aria-hidden="true"><span class="gal-cnt"><b>01</b> / ${pad(n)}</span><span class="gal-bar">${fotos.map(() => '<i></i>').join('')}</span></div>
      </div>
      <div class="gal-static">
        <div class="a"${at(120, 112, 520)}>${intro}</div>
        ${ordemPdf.map((k, j) => `<figure class="a gs-${j + 1}"${QS[j]}>${foto(k, { pos: PS[j], sizes: '1200px' })}${num(fotos.indexOf(k))}${legenda(k)}</figure>`).join('')}
      </div>`;
  }

  /* 08 · RAIO X ------------------------------------------------------------ */
  // mão em traço (ilustração conceitual, não é exame): ossos como cápsulas
  function osso(x1, y1, x2, y2, w) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
    return `<rect x="${(-w / 2).toFixed(1)}" y="0" width="${w}" height="${L.toFixed(1)}" rx="${(w / 2).toFixed(1)}" transform="translate(${x1} ${y1}) rotate(${ang.toFixed(1)})"/>`;
  }
  function mao() {
    const dedos = [
      [[365, 585, 430, 500, 28], [438, 490, 478, 430, 22], [484, 421, 505, 380, 18]],
      [[340, 550, 355, 400, 24], [357, 388, 366, 300, 20], [367, 290, 371, 240, 17], [372, 231, 374, 198, 15]],
      [[305, 548, 305, 390, 25], [305, 378, 305, 282, 21], [305, 272, 305, 218, 18], [305, 209, 305, 175, 15]],
      [[270, 552, 258, 402, 23], [257, 390, 248, 300, 19], [247, 290, 242, 240, 16], [241, 231, 238, 200, 14]],
      [[240, 565, 215, 430, 21], [213, 419, 198, 350, 17], [196, 340, 188, 302, 15], [186, 293, 181, 268, 13]],
    ];
    const carpo = [[262, 616, 24, 17], [303, 611, 21, 16], [343, 614, 22, 17], [376, 624, 15, 14], [252, 577, 18, 15], [289, 572, 18, 15], [326, 571, 18, 15], [361, 581, 17, 16]];
    return `
      <path class="rx-pele" d="M228 800C226 740 214 690 205 640C190 560 150 470 160 420C168 380 196 360 205 392C214 430 224 470 232 500L226 260C224 230 250 222 258 250L276 380L292 160C294 132 320 132 320 160L326 372L352 196C356 168 384 170 382 200L370 400L404 470C424 420 452 376 478 360C504 344 528 360 516 386C494 440 470 500 446 560C424 620 404 690 396 800"/>
      ${osso(250, 800, 258, 652, 36)}${osso(330, 800, 336, 642, 48)}
      ${carpo.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}
      ${dedos.flat().map((o) => osso(...o)).join('')}`;
  }
  function paRaiox() {
    const R = D.pa.raiox;
    const ind = D.pa.indicadores.find((i) => i.id === 'raiox');
    const cantos = [[0, 0, 1, 1], [700, 0, -1, 1], [0, 860, 1, -1], [700, 860, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 46}V${y}H${x + sx * 46}"/>`).join('');
    return `
      <div class="a"${at(120, 112, 860)}>
        <p class="ey f rv"${fs(16)}>Raio X digital</p>
        <h2 class="f h rv"${fs(60)}>${esc(R.titulo)}</h2>
      </div>
      <div class="a rx-num"${at(120, 440, 860)}>
        <span class="mask"><span class="f num" data-at=".6"${fs(300)}>${cnt(ind.valor)}</span></span>
        <p class="f rx-l" data-at=".64"${fs(38)}><b>${esc(ind.rotulo)}</b> ${esc(ind.periodo)}</p>
        <p class="f ld rx-c" data-at=".7"${fs(23)}>${esc(R.complemento)}</p>
        <p class="f rx-src" data-at=".74"${fs(15)}>${esc(D.pa.notaIndicadores)}</p>
      </div>
      <div class="a rx-film"${at(1100, 110, 700, 860)}>
        <svg class="rx-frame" viewBox="0 0 700 860" preserveAspectRatio="none" aria-hidden="true">${cantos}</svg>
        <svg class="rx-svg" viewBox="80 140 520 680" aria-hidden="true">
          <g class="rx-base">${mao()}</g>
          <g class="rx-on">${mao()}</g>
          <g class="rx-scan mo"><rect x="80" y="-3" width="520" height="6"/><rect class="rx-glow" x="80" y="-40" width="520" height="40"/></g>
        </svg>
        <p class="f rx-tag"${fs(13)}>Ilustração conceitual</p>
      </div>
      <p class="a f rx-note"${at(1100, 984, 700)}><span class="f"${fs(14)}>Representação gráfica: não é exame de paciente e não representa o equipamento da unidade.</span></p>`;
  }

  /* 09 · PROCEDIMENTOS E MEDICAÇÃO ---------------------------------------- */
  function paProcedimentos() {
    const P = D.pa.procedimentos;
    const [n1, n2] = P.nucleos;
    const lista = (it) => `<ul class="pr-ul">${it.map((t) => `<li><i></i><span class="f"${fs(26)}>${esc(t)}</span></li>`).join('')}</ul>`;
    return `
      <div class="a"${at(120, 112, 1200)}>
        <p class="ey f rv"${fs(16)}>Procedimentos e medicação</p>
        <h2 class="f h rv"${fs(56)}>Recursos para diferentes necessidades assistenciais</h2>
      </div>
      ${temFoto(n1.foto) ? `<figure class="a pr-foto rv"${at(120, 330, 400, 600)}>${foto(n1.foto, { sizes: '(max-width: 820px) 100vw, 420px', pos: '50% 38%' })}${legenda(n1.foto)}</figure>` : ''}
      <div class="a pr-n rv"${at(590, 340, 520)}>
        <span class="pr-ic">${icone('procedimentos')}</span>
        <span class="f pr-i"${fs(15)}>01</span>
        <h3 class="f"${fs(40)}>${esc(n1.titulo)}</h3>
        ${lista(n1.itens)}
      </div>
      <svg class="a ov desk pr-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true"><path class="drw" pathLength="1" d="M1180 340V860"/></svg>
      <div class="a pr-n rv"${at(1260, 340, 540)}>
        <span class="pr-ic">${icone('medicacao')}</span>
        <span class="f pr-i"${fs(15)}>02</span>
        <h3 class="f"${fs(40)}>${esc(n2.titulo)}</h3>
        ${lista(n2.itens)}
      </div>
      <p class="a f pr-nota rv"${at(590, 900, 1210)}><span class="f"${fs(18)}>${esc(P.nota)}</span></p>`;
  }

  /* 10 · OBSERVAÇÃO -------------------------------------------------------- */
  function paObservacao() {
    const O = D.pa.observacao;
    const C = { x: 350, y: 380 }, R = 280;
    const pt = (h, r) => { const a = ((-90 + h * 30) * Math.PI) / 180; return [(C.x + r * Math.cos(a)).toFixed(1), (C.y + r * Math.sin(a)).toFixed(1)]; };
    const ticks = Array.from({ length: 48 }, (_, i) => {
      const h = i / 4, maior = i % 4 === 0;
      const [x1, y1] = pt(h, R + (maior ? 22 : 30)), [x2, y2] = pt(h, R + 42);
      return `<path class="${maior ? 'ob-tk ob-tk1' : 'ob-tk'}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
    }).join('');
    const horas = [0, 3, 6, 9].map((h) => { const [x, y] = pt(h, R + 82); return `<text x="${x}" y="${(+y + 9).toFixed(1)}" text-anchor="middle" class="ob-hl${h === 6 ? ' on' : ''}">${h === 0 ? '0h · 12h' : h + 'h'}</text>`; }).join('');
    return `
      <div class="a"${at(120, 112, 900)}>
        <p class="ey f rv"${fs(16)}>Observação</p>
        <h2 class="f h rv"${fs(58)}>Assistência também durante o período de observação</h2>
      </div>
      <div class="a ob-dest"${at(120, 470, 820)}>
        <p class="ob-big" data-at=".55"><b class="f num"${fs(170)}>${O.de} a ${O.ate}</b><span class="f"${fs(56)}>horas</span></p>
        <p class="f ob-t" data-at=".6"${fs(28)}>${esc(O.texto)}</p>
        <p class="f ob-nota" data-at=".66"${fs(17)}>${esc(O.nota)}</p>
      </div>
      <svg class="a ob-clock"${at(1120, 150, 700, 760)} viewBox="0 0 700 760" aria-hidden="true">
        <circle class="ob-face" cx="${C.x}" cy="${C.y}" r="${R}"/>
        ${ticks}
        <path class="ob-a1" pathLength="1" d="M${C.x} ${C.y - R}A${R} ${R} 0 0 1 ${C.x} ${C.y + R}"/>
        <path class="ob-a2-bg" d="M${C.x} ${C.y + R}A${R} ${R} 0 0 1 ${C.x} ${C.y - R}"/>
        <path class="ob-a2" pathLength="1" d="M${C.x} ${C.y + R}A${R} ${R} 0 0 1 ${C.x} ${C.y - R}"/>
        ${horas}
        <g class="ob-hand"><path d="M${C.x} ${C.y}V${C.y - R + 36}"/><circle cx="${C.x}" cy="${C.y - R + 36}" r="9"/></g>
        <circle class="ob-c" cx="${C.x}" cy="${C.y}" r="16"/>
        <text class="ob-cap" x="${C.x}" y="${C.y + 74}" text-anchor="middle">período de observação</text>
        <text class="ob-cap2" x="${C.x}" y="${C.y + 108}" text-anchor="middle">6 a 12 horas, quando indicado</text>
      </svg>`;
  }

  /* 11 · DO ACOLHIMENTO À CONDUTA MÉDICA (fluxo) --------------------------- */
  function paFluxo() {
    const X = [220, 520, 820, 1120];
    const JX = X[3], Y = 600;
    const BY = [300, 450, 600, 750, 900];
    const ramoD = (y) => `M${JX} ${Y}C${JX + 90} ${Y} ${JX + 80} ${y} ${JX + 170} ${y}H1430`;
    const ramos = BY.map((y, i) => `<path class="fx-ramo" pathLength="1" style="--i:${i}" d="${ramoD(y)}"/>`).join('');
    const pos = [
      { x: X[0] - 140, y: 648, w: 280, c: 'fx-b' },
      { x: X[1] - 140, y: 488, w: 280, c: 'fx-t' },
      { x: X[2] - 140, y: 648, w: 280, c: 'fx-b' },
      { x: JX - 340, y: 488, w: 310, c: 'fx-t fx-cond' },
    ];
    const nos = D.pa.fluxo.map((s, i) => `<div class="a fx-node ${pos[i].c} pth"${at(pos[i].x, pos[i].y, pos[i].w)} data-px="${X[i]}" data-py="${Y}"><span class="f fx-i"${fs(15)}>${pad(i + 1)}</span><b class="f"${fs(28)}>${esc(s)}</b></div>`).join('');
    // pontos animados que percorrem o fluxo (somente com movimento)
    const viagens = BY.map((y, i) => `<circle r="7" class="fx-viaj"><animateMotion dur="5.2s" begin="${(i * 1.04).toFixed(2)}s" repeatCount="indefinite" path="M120 ${Y}H${JX}${ramoD(y).replace(`M${JX} ${Y}`, '')}"/></circle>`).join('');
    return `
      <div class="a"${at(120, 112, 1300)}>
        <p class="ey f rv"${fs(16)}>Fluxo assistencial</p>
        <h2 class="f h rv"${fs(60)}>Do acolhimento à conduta médica</h2>
        <p class="f ld fx-lead rv"${fs(20)}>${esc(D.pa.notaFluxo)}</p>
      </div>
      <svg class="a ov desk fx-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="fx-track" d="M120 ${Y}H${JX}"/>
        <path class="fx-main drw" pathLength="1" d="M120 ${Y}H${JX}"/>
        <g class="fx-ramos pth" data-px="${JX}" data-py="${Y}">${ramos}<g class="fx-flow mo">${viagens}</g></g>
        ${pontos(X.slice(0, 3).map((x) => ({ x, y: Y })), 'fx-dot')}
        <g class="fx-dot fx-j pth" data-px="${JX}" data-py="${Y}"><circle class="halo" cx="${JX}" cy="${Y}" r="26"/><rect x="${JX - 13}" y="${Y - 13}" width="26" height="26" rx="4" transform="rotate(45 ${JX} ${Y})"/></g>
      </svg>
      <div class="fx-nodes">${nos}</div>
      <div class="fx-br pth" data-px="${JX}" data-py="${Y}">
        <p class="a ey ey-n f"${at(1450, 222, 420, null, 'fs:14')}>Possíveis encaminhamentos</p>
        <ul>${D.pa.encaminhamentos.map((e, i) => `<li class="a fx-b-i"${at(1450, BY[i] - 26, 400, null, 'i:' + i)}><b class="f"${fs(24)}>${esc(e)}</b></li>`).join('')}</ul>
      </div>`;
  }

  /* 12 · HORÁRIOS ---------------------------------------------------------- */
  function paHorario() {
    const H = D.pa.horarios;
    const horas = H.reduce((s, d) => s + (d.abre === null ? 0 : d.fecha - d.abre), 0);
    const hh = (h) => pad(h) + 'h';
    const cols = H.map((d, i) => `<div class="hr-col${d.abre === null ? ' off' : ''}" style="--i:${i}">
        <span class="f hr-d"${fs(20)}>${esc(d.curto)}</span>
        <div class="hr-tr">${d.abre === null ? `<span class="f hr-none"${fs(15)}>—</span>` : `<i class="hr-bar" style="--a:${d.abre};--b:${d.fecha}"><em class="f"${fs(15)}>${hh(d.abre)}<br>${hh(d.fecha)}</em></i>`}</div>
      </div>`).join('');
    return `
      <div class="a"${at(120, 112, 1100)}>
        <p class="ey f rv"${fs(16)}>Horários</p>
        <h2 class="f h rv"${fs(60)}>Atendimento ao longo da semana</h2>
      </div>
      <p class="a hr-badge rv"${at(120, 268, 900)}><i></i><b class="f"${fs(24)}>Atendimento sem agendamento prévio</b></p>
      <div class="a hr-grid rv"${at(120, 350, 1080, 620)}>
        <div class="hr-axis">${[0, 6, 12, 18, 24].map((h) => `<b class="f" style="--h:${h};--fs:14">${h}h</b>`).join('')}</div>
        <div class="hr-cols">${cols}</div>
      </div>
      <div class="a hr-tot"${at(1320, 330, 500)}>
        <ul class="hr-sum rv">
          <li><span class="f"${fs(15)}>Segunda a sexta</span><b class="f"${fs(32)}>07h às 19h</b></li>
          <li><span class="f"${fs(15)}>Sábado</span><b class="f"${fs(32)}>07h às 13h</b></li>
        </ul>
        <p class="hr-66" data-at=".42"><b class="f num"${fs(220)}>${cnt(horas)}</b><span class="f"${fs(24)}>horas semanais de funcionamento regular</span></p>
        <p class="f hr-calc" data-at=".46"${fs(14)}>Cálculo: 5 dias × 12 horas + 6 horas aos sábados. Não considera feriados. O Pronto Atendimento funciona em horários definidos e não opera 24 horas.</p>
      </div>`;
  }

  /* ======================================================================
     CAPÍTULO 02 · A ESTRUTURA POR TRÁS DO CUIDADO
     ====================================================================== */

  /* 13 · TRANSIÇÃO --------------------------------------------------------- */
  function transicao() {
    const T = D.transicao;
    return {
      sangria: '<div class="tz-bg" aria-hidden="true"></div>',
      inner: `
      <svg class="a tz-u"${at(1180, 120, 640, 820)} viewBox="-150 -150 300 384" aria-hidden="true">
        ${uMarca('tz-u0')}${uMarca('tz-u1', ' pathLength="1"')}
      </svg>
      <div class="a tz-copy"${at(120, 330, 1200)}>
        <p class="ey f" data-at=".06"${fs(16)}>Capítulo 02 · A estrutura por trás do cuidado</p>
        <h2 class="tz-h">
          <span class="mask"><span class="f h" data-at=".14"${fs(68)}>O Pronto Atendimento faz parte</span></span>
          <span class="mask"><span class="f h acc" data-at=".24"${fs(68)}>de uma estrutura ainda maior</span></span>
        </h2>
        <p class="f ld tz-sub" data-at=".36"${fs(28)}>${esc(T.subtitulo)}</p>
      </div>`,
    };
  }

  /* 14 · UORT EM NÚMEROS (estrutura geral) --------------------------------- */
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
      <div class="a"${at(120, 112, 620)}>
        <p class="ey f rv"${fs(16)}>Estrutura geral da UORT</p>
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
      <p class="a f nb-sep rv"${at(124, 940, 620)}><span class="f"${fs(15)}>Números da estrutura geral da UORT, apresentados separadamente dos indicadores do Pronto Atendimento.</span></p>
      ${futuros.length ? `<div class="a nb-fut"${at(120, 730, 600)}>${futuros.map((f) => `<p><b class="f"${fs(40)}>${cnt(f.valor)}</b><span class="f"${fs(16)}>${esc(f.rotulo)}</span></p>`).join('')}${D.dataReferencia ? `<p class="nb-ref"><span class="f"${fs(14)}>Dados de referência: ${esc(D.dataReferencia)}</span></p>` : ''}</div>` : ''}`;
  }

  /* 15 · ESTRUTURA FÍSICA GERAL (elevador) --------------------------------- */
  function estruturaFisica() {
    const [a6, a11] = D.andares;
    const item = (it) => `<li>${it.qtd ? `<b class="f"${fs(54)}>${it.qtd}</b>` : '<i class="ef-dash"></i>'}<span class="f"${fs(28)}>${esc(it.nome)}</span></li>`;
    const fy = (k) => 190 + (11 - k) * 100; // y local do andar no desenho
    return `
      <div class="a"${at(120, 112, 640)}>
        <p class="ey f rv"${fs(16)}>Estrutura física geral</p>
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
      <p class="a f ef-note"${at(1000, 900, 800)}><span class="f"${fs(15)}>Representação conceitual, sem escala. Não corresponde à planta dos andares.</span></p>`;
  }

  /* 16 · ESPECIALIDADES (mapa anatômico) ----------------------------------- */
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
    const pontosMob = reg.map((e, i) => `<g class="an-spot" data-k="${e.id}" style="--i:${i}"><circle class="an-halo" cx="${e.ponto[0]}" cy="${e.ponto[1]}" r="17"/><circle class="an-dot" cx="${e.ponto[0]}" cy="${e.ponto[1]}" r="8"/><text x="${e.ponto[0] + (e.lado === 'e' ? -26 : 26)}" y="${e.ponto[1] + 7}" text-anchor="${e.lado === 'e' ? 'end' : 'start'}">${i + 1}</text></g>`).join('');
    return `
      <div class="a"${at(120, 112, 820)}>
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

  /* 17 · TECNOLOGIA -------------------------------------------------------- */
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
    const zonas = [{ x: 120, w: 600 }, { x: 800, w: 420 }, { x: 1300, w: 500 }];
    const total = D.equipamentos.reduce((s, e) => s + e.qtd, 0);
    return `
      <svg class="a ov desk"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="drw tc-div" pathLength="1" d="M760 330V940"/>
        <path class="drw tc-div" pathLength="1" d="M1260 330V940"/>
      </svg>
      <div class="a"${at(120, 112, 1040)}>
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

  /* 18 · TRATAMENTOS E FISIOTERAPIA ---------------------------------------- */
  function tratamentos() {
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
      <div class="a"${at(120, 112, 900)}>
        <p class="ey f rv"${fs(16)}>Tratamentos e fisioterapia</p>
        <h2 class="f h rv"${fs(60)}>O cuidado vai além da consulta</h2>
        <p class="f ld tf-lead rv"${fs(21)}>Possibilidades de tratamento disponíveis na UORT. As condutas e os tratamentos dependem da avaliação profissional de cada paciente.</p>
      </div>
      <ol class="a tf-list"${at(120, 470, 780)}>
        ${D.tratamentos.map((t, i) => `<li class="tf-i rv" style="--i:${i}"><span class="f tf-n"${fs(15)}>${pad(i + 1)}</span><b class="f"${fs(32)}>${esc(t)}</b>${i === 0 ? `<span class="f tf-tag"${fs(14)}>11º andar</span>` : ''}</li>`).join('')}
      </ol>
      <svg class="a fi-joint"${at(1000, 150, 820, 692)} viewBox="0 0 900 760" aria-hidden="true">
        <path class="fi-fixed" d="M0 340H360"/>
        <g class="fi-ticks">${ticks}</g>
        <path class="fi-arc-bg" d="M660 340A300 300 0 0 1 ${ax} ${ay}"/>
        <path class="fi-arc" pathLength="1" d="M660 340A300 300 0 0 1 ${ax} ${ay}"/>
        <g class="fi-arm"><path d="M360 340H740"/><circle cx="740" cy="340" r="10"/></g>
        <circle class="fi-c" cx="360" cy="340" r="20"/><circle class="fi-c2" cx="360" cy="340" r="7"/>
      </svg>
      <p class="a f fi-cap desk"${at(1560, 660, 260)}><span class="f"${fs(14)}>Representação conceitual da amplitude de movimento de uma articulação.</span></p>
      <div class="a fi-info rv"${at(1000, 760, 820)}>
        <div class="fi-andar"><b class="f"${fs(130)}>11º</b><span class="f"${fs(24)}>andar</span></div>
        <div class="fi-hora">
          <span class="f"${fs(18)}>Sala de fisioterapia</span>
          <b class="f"${fs(26)}>${esc(F.dias)}</b>
          <b class="f fi-hh"${fs(60)}>06h30 – 19h</b>
        </div>
      </div>`;
  }

  /* 19 · CONTINUIDADE DO CUIDADO ------------------------------------------- */
  const MV_PATH = 'M-40 640C100 640 200 760 300 760C460 760 540 600 700 600C880 600 900 780 1080 780C1260 780 1280 560 1440 560C1600 560 1640 760 1720 760C1800 760 1840 900 1840 1120';
  const MV_NOS = [
    { x: 300, y: 760, lx: 200, ly: 802, pos: 'b' },
    { x: 700, y: 600, lx: 600, ly: 452, pos: 't' },
    { x: 1080, y: 780, lx: 980, ly: 822, pos: 'b' },
    { x: 1440, y: 560, lx: 1340, ly: 412, pos: 't' },
    { x: 1720, y: 760, lx: 1420, ly: 802, pos: 'b' },
  ];
  function continuidade() {
    const C = D.continuidade;
    const nos = C.etapas.map((p, i) => {
      const n = MV_NOS[i];
      return `<div class="a mv-node mv-${n.pos}${i === 0 ? ' mv-pa' : ''} pth"${at(n.lx, n.ly, 320)} data-px="${n.x}" data-py="${n.y}">
          <span class="f mv-i"${fs(15)}>${pad(i + 1)}</span>
          <b class="f"${fs(28)}>${esc(p.titulo)}</b>
          <span class="f mv-t"${fs(18)}>${esc(p.texto)}</span>
        </div>`;
    }).join('');
    return `
      ${ondaCanto('#e3f5f7')}
      <div class="a"${at(120, 112, 1000)}>
        <p class="ey f rv"${fs(16)}>Continuidade do cuidado</p>
        <h2 class="f h mv-h rv"${fs(62)}>${esc(C.titulo)}</h2>
      </div>
      <p class="a f ld mv-lead rv"${at(1180, 150, 620)}><span class="f"${fs(21)}>${esc(C.nota)}</span></p>
      <svg class="a ov desk mv-svg"${at(0, 0, 1920, 1080)} viewBox="0 0 1920 1080" aria-hidden="true">
        <path class="mv-track" d="${MV_PATH}"/>
        <path class="mv-draw drw" pathLength="1" d="${MV_PATH}"/>
        ${pontos(MV_NOS, 'mv-dot')}
      </svg>
      <div class="mv-nodes">${nos}</div>`;
  }

  /* 20 · ENCERRAMENTO ------------------------------------------------------ */
  function encerramento() {
    const I = D.identidade, L = D.localizacao, V = D.video, tel = D.contatos[0];
    const pil = [
      { t: 'Pronto Atendimento', alvo: 'pa-acesso' },
      { t: 'Localização', alvo: 'pa-localizacao' },
      { t: 'Estrutura do PA', alvo: 'pa-estrutura' },
      { t: 'Especialidades', alvo: 'especialidades' },
      { t: 'Tecnologia', alvo: 'tecnologia' },
      { t: 'Tratamentos', alvo: 'tratamentos' },
    ];
    const C = 280, R = 220;
    const angs = [-90, -30, 30, 90, 150, 210];
    const nos = angs.map((g) => { const a = (g * Math.PI) / 180; return { x: C + R * Math.cos(a), y: C + R * Math.sin(a), g }; });
    const lab = (n, i) => {
      const p = pil[i];
      let x, y, w = 220, cls;
      if (n.g === -90) { x = n.x - 140; y = n.y - 70; w = 280; cls = 'c'; }
      else if (n.g === 90) { x = n.x - 140; y = n.y + 28; w = 280; cls = 'c'; }
      else if (Math.cos((n.g * Math.PI) / 180) > 0) { x = n.x + 28; y = n.y - 20; cls = 'l'; }
      else { x = n.x - 28 - w; y = n.y - 20; cls = 'r'; }
      return `<a class="a en-lab en-${cls}" href="#${p.alvo}"${at(Math.round(x), Math.round(y), w, null, 'i:' + i)}><span class="f en-i"${fs(13)}>${pad(i + 1)}</span><b class="f"${fs(21)}>${p.t}</b></a>`;
    };
    return `
      <svg class="deco desk cp-waves" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 900C340 800 560 1040 920 970S1520 750 1960 870" />
        <path d="M-40 940C360 840 600 1070 940 1010S1540 800 1960 920" />
      </svg>
      <div class="a"${at(120, 112, 900)}>
        <p class="ey f rv"${fs(16)}>Encerramento</p>
        <h2 class="f h rv"${fs(52)}>Uma estrutura preparada para diferentes momentos do cuidado ortopédico</h2>
      </div>
      <div class="a en-info rv"${at(120, 420, 900)}>
        <b class="f en-pa"${fs(30)}>${esc(D.pa.nome)}</b>
        <dl>
          <div><dt class="f"${fs(13)}>Horário</dt><dd class="f"${fs(20)}>Segunda a sexta, 07h às 19h · Sábado, 07h às 13h<br>Atendimento sem agendamento prévio</dd></div>
          <div><dt class="f"${fs(13)}>Endereço</dt><dd class="f"${fs(20)}>${esc(L.edificio)} · ${esc(L.logradouro)}<br>${esc(L.bairro)} · ${esc(L.cidade)} · CEP ${esc(L.cep)}</dd></div>
          <div><dt class="f"${fs(13)}>${esc(tel.rotulo)}</dt><dd class="f"${fs(26)}><a href="${tel.href}">${esc(tel.valor)}</a></dd></div>
        </dl>
      </div>
      <div class="a en-acts dig rv"${at(120, 820, 920)}>
        <a class="btn" href="${I.pdf}" download="${I.pdfNome}">${icone('pdf')}Baixar PDF</a>
        <a class="btn ghost" href="${L.mapsUrl}"${ext}>${icone('rota')}Como chegar</a>
        <a class="btn ghost" href="${V.view}"${ext}>${icone('play')}Assistir ao vídeo</a>
        <a class="btn ghost" href="#capa">${icone('topo')}Voltar ao início</a>
      </div>
      <div class="a en-rad"${at(1220, 150, 560, 560)}>
        <svg class="desk" viewBox="0 0 560 560" aria-hidden="true">
          <circle class="en-orb" cx="${C}" cy="${C}" r="${R}"/>
          <circle class="en-orb2" cx="${C}" cy="${C}" r="120"/>
          ${nos.map((n, i) => `<path class="en-ray" pathLength="1" style="--i:${i}" d="M${C} ${C}L${n.x.toFixed(1)} ${n.y.toFixed(1)}"/>`).join('')}
          ${nos.map((n, i) => `<g class="en-dot" style="--i:${i}"><circle class="halo" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="20"/><circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="8"/></g>`).join('')}
          <circle class="en-core" cx="${C}" cy="${C}" r="84"/>
          <g transform="translate(${C} ${C + 24}) scale(.5)">${uMarca('en-u')}</g>
        </svg>
        <nav class="en-labs" aria-label="Seções da apresentação">${nos.map(lab).join('')}</nav>
      </div>
      <div class="a en-sign rv"${at(1220, 790, 600)}>
        <img src="${I.logoBranco}" alt="UORT" width="339" height="144">
        <p class="f en-ass"${fs(28)}>${esc(I.assinatura)}</p>
      </div>`;
  }

  /* ---------------- montagem ---------------- */
  const RENDER = {
    capa, 'pa-acesso': paAcesso, 'pa-localizacao': paLocalizacao, 'pa-numeros': paNumeros, 'pa-video': paVideo,
    'pa-estrutura': paEstrutura, 'pa-ambientes': paAmbientes, 'pa-raiox': paRaiox, 'pa-procedimentos': paProcedimentos,
    'pa-observacao': paObservacao, 'pa-fluxo': paFluxo, 'pa-horario': paHorario,
    transicao, numeros, 'estrutura-fisica': estruturaFisica, especialidades, tecnologia, tratamentos, continuidade, encerramento,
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
