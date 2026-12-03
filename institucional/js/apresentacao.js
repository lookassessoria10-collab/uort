/* ==========================================================================
   UORT · Apresentação institucional — VERSÃO DIGITAL
   Renderiza as lâminas (laminas.js) e controla: progresso de scroll por
   lâmina (--p), lâminas fixadas, contadores, mapa anatômico, galeria
   horizontal, navegação, teclado, tela cheia e modo apresentação.
   Sem dependências externas.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.UORT_INST;
  const html = document.documentElement;
  const deck = document.getElementById('deck');
  deck.innerHTML = window.UORTLaminas.render({ pdf: false });

  const STATIC = html.classList.contains('is-static');
  const slides = Array.from(deck.querySelectorAll('.sl'));
  const total = slides.length;
  const pad = (n) => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isMob = () => html.classList.contains('is-mob');
  const pinned = (s) => s.classList.contains('sl--pin') && !isMob() && !STATIC;

  /* ---------------- ícones ---------------- */
  const ICON = {
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    pres: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
    top: '<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',
    pdf: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    prev: '<path d="m15 6-6 6 6 6"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

  /* ---------------- navegação ---------------- */
  const I = D.identidade;
  const nav = document.createElement('header');
  nav.className = 'nav';
  nav.innerHTML = `
    <a class="nav-logo" href="#capa" aria-label="UORT — voltar ao início"><img class="lg-l" src="${I.logoBranco}" alt="UORT" width="339" height="144"><img class="lg-d" src="${I.logo}" alt="" width="339" height="144"></a>
    <nav class="nav-ch" aria-label="Capítulos">${D.menu.map((m) => `<a href="#${m.alvo}" data-grupo="${m.grupo.join(' ')}">${m.rotulo}</a>`).join('')}</nav>
    <div class="nav-tools">
      <p class="nav-count" aria-live="polite"><b>01 / ${pad(total)}</b><span></span></p>
      <button class="nbtn opt js-pres" type="button" title="Modo apresentação (P)" aria-label="Modo apresentação">${ic('pres')}</button>
      <button class="nbtn opt js-full" type="button" title="Tela cheia (F)" aria-label="Tela cheia">${ic('full')}</button>
      <button class="nbtn opt js-top" type="button" title="Voltar ao início (Home)" aria-label="Voltar ao início">${ic('top')}</button>
      <a class="npdf" href="${I.pdf}" download="${I.pdfNome}" title="Baixar a apresentação em PDF">${ic('pdf')}<b>PDF</b></a>
      <button class="nbtn js-menu" type="button" title="Todas as lâminas (M)" aria-label="Abrir menu de lâminas" aria-expanded="false" aria-controls="menu">${ic('menu')}</button>
    </div>
    <div class="nav-prog" aria-hidden="true">${D.capitulos.map((c, k) => `<i class="np-${k + 1}" title="Capítulo ${c.numero} · ${c.titulo}"><b></b></i>`).join('')}</div>`;
  document.body.prepend(nav);

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'menu';
  menu.hidden = true;
  const caps = D.capitulos.map((c) => `
      <h3>Capítulo ${c.numero} · ${c.titulo}</h3>
      <ol>${D.laminas.map((l, i) => (l.capitulo === c.id ? `<li><a href="#${l.id}" data-i="${i}"><span>${pad(i + 1)}</span>${l.titulo}</a></li>` : '')).join('')}</ol>`).join('');
  menu.innerHTML = `
    <div class="menu-panel" role="dialog" aria-modal="true" aria-label="Lâminas da apresentação">
      <div class="menu-head"><b>Lâminas</b><button class="nbtn js-mclose" type="button" aria-label="Fechar menu" style="color:#e6f6f8">${ic('close')}</button></div>
      ${caps}
      <div class="menu-acts">
        <a class="npdf" href="${I.pdf}" download="${I.pdfNome}">${ic('pdf')}<b style="display:inline">Baixar apresentação em PDF</b></a>
        <button type="button" class="js-pres">${ic('pres')}Modo apresentação</button>
        <button type="button" class="js-full">${ic('full')}Tela cheia</button>
      </div>
      <p class="menu-keys"><kbd>←</kbd> <kbd>→</kbd> lâmina anterior e seguinte · <kbd>P</kbd> modo apresentação · <kbd>F</kbd> tela cheia · <kbd>Home</kbd> início · <kbd>Esc</kbd> sair</p>
    </div>`;
  document.body.append(menu);

  const hud = document.createElement('div');
  hud.className = 'pres-hud';
  hud.innerHTML = `<button type="button" class="js-prev" aria-label="Lâmina anterior">${ic('prev').replace('<svg', '<svg width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:2"')}</button><span class="hud-n">01 / ${pad(total)}</span><button type="button" class="js-next" aria-label="Próxima lâmina">${ic('next').replace('<svg', '<svg width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:2"')}</button><button type="button" class="js-pres">Sair</button>`;
  document.body.append(hud);

  const countB = nav.querySelector('.nav-count b');
  const countS = nav.querySelector('.nav-count span');
  const chLinks = Array.from(nav.querySelectorAll('.nav-ch a'));
  const menuLinks = Array.from(menu.querySelectorAll('ol a'));

  /* ---------------- revelações escalonadas ---------------- */
  slides.forEach((s) => {
    const base = s.id === 'capa' ? 0.55 : 0.05;
    s.querySelectorAll('.rv, .rv-n, .mask > span:not([data-at])').forEach((el, k) => el.style.setProperty('--rd', (base + k * 0.08).toFixed(2) + 's'));
  });

  /* ---------------- contadores ---------------- */
  const counters = Array.from(deck.querySelectorAll('.cnt'));
  if (!STATIC) counters.forEach((c) => { c.textContent = '0'; });
  function runCounters(s) {
    s.querySelectorAll('.cnt').forEach((c) => {
      if (c.dataset.done) return;
      const g = c.closest('[data-at]');
      if (g && !g.classList.contains('on')) return;
      c.dataset.done = '1';
      const to = +c.dataset.to;
      const t0 = performance.now();
      const dur = 1500 + Math.min(to, 100) * 4;
      const step = (t) => {
        const k = clamp((t - t0) / dur, 0, 1);
        c.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------------- entrada das lâminas ---------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        if (!STATIC) runCounters(e.target);
      }
    });
  }, { threshold: [0.22] });
  slides.forEach((s) => (STATIC ? s.classList.add('is-in') : io.observe(s)));
  // lâminas fixadas e longas: a entrada também conta quando o palco aparece
  const ioSticky = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const s = e.target.closest('.sl');
        s.classList.add('is-in');
        if (!STATIC) runCounters(s);
      }
    });
  }, { threshold: [0.4] });
  slides.forEach((s) => ioSticky.observe(s.querySelector('.sl-sticky')));

  /* ---------------- limiares dos traçados ---------------- */
  // elementos .pth acendem quando o traçado da lâmina chega até eles
  function medirTracados() {
    slides.forEach((s) => {
      const ref = s.querySelector('path.drw.mv-draw, path.drw.ac-draw, path.drw.fx-main');
      if (!ref) return;
      const len = ref.getTotalLength();
      const pts = [];
      for (let k = 0; k <= 600; k++) pts.push(ref.getPointAtLength((len * k) / 600));
      const spd = parseFloat(getComputedStyle(s).getPropertyValue('--spd')) || 1;
      s.querySelectorAll('.pth').forEach((el) => {
        const px = +el.dataset.px, py = +el.dataset.py;
        let best = 0, bd = Infinity;
        pts.forEach((p, k) => { const d = (p.x - px) ** 2 + (p.y - py) ** 2; if (d < bd) { bd = d; best = k; } });
        el.dataset.at2 = ((best / 600) / spd - 0.01).toFixed(3);
      });
    });
  }

  /* ---------------- galeria horizontal ---------------- */
  const galSlide = document.getElementById('pa-ambientes');
  function medirGaleria() {
    if (!galSlide) return;
    const track = galSlide.querySelector('.gal-track');
    const stage = galSlide.querySelector('.stage');
    const vw = document.documentElement.clientWidth;
    const extra = (vw - stage.getBoundingClientRect().width) / 2; // faixa fora do palco
    const shift = Math.max(0, track.scrollWidth - stage.getBoundingClientRect().width - extra);
    track.style.setProperty('--shift', shift + 'px');
  }
  const galFigs = galSlide ? Array.from(galSlide.querySelectorAll('.gal-track .gal-i')) : [];
  const galCnt = galSlide && galSlide.querySelector('.gal-cnt b');
  const galBar = galSlide ? Array.from(galSlide.querySelectorAll('.gal-bar i')) : [];
  function galAtual(idx) {
    if (galCnt) galCnt.textContent = pad(idx + 1);
    galBar.forEach((b, k) => b.classList.toggle('on', k <= idx));
  }
  function galeria() {
    if (!galFigs.length || isMob()) return;
    const vw = document.documentElement.clientWidth;
    let idx = 0, best = Infinity;
    galFigs.forEach((f, k) => {
      const r = f.getBoundingClientRect();
      f.style.setProperty('--r', clamp((vw - r.left) / (r.width * 0.7), 0, 1).toFixed(3));
      const d = Math.abs(r.left + r.width / 2 - vw / 2);
      if (d < best) { best = d; idx = k; }
    });
    galAtual(idx);
  }
  if (galSlide) {
    const tr = galSlide.querySelector('.gal-track');
    tr.addEventListener('scroll', () => {
      if (!isMob()) return;
      const w = galFigs[0].getBoundingClientRect().width + 12;
      galAtual(clamp(Math.round(tr.scrollLeft / w), 0, galFigs.length - 1));
    }, { passive: true });
  }

  /* ---------------- mapa da localização (carregado perto da lâmina) ---------------- */
  const mpSlide = document.getElementById('pa-localizacao');
  const mpRoot = mpSlide && mpSlide.querySelector('.mp');
  const mpPassos = mpSlide ? Array.from(mpSlide.querySelectorAll('.mp-steps li')) : [];
  const FASES = ['geral', 'detalhe', 'acm', 'predio'];
  let mapaOk = false, mapaPedido = false;
  const uPx = () => (isMob() ? 0.5 : deck.querySelector('.stage').getBoundingClientRect().width / 1920);
  function desenharMapa(p) {
    if (!mapaOk) return;
    const M = window.UORTMapa;
    const final = STATIC || isMob();
    mpRoot.classList.toggle('is-final', final);
    if (final) { mpRoot.dataset.fase = 'final'; mpPassos.forEach((li) => li.classList.add('on')); return M.aplicar(mpRoot, isMob() ? M.CAM.movel : M.CAM.estatico, uPx()); }
    if (p === undefined) p = parseFloat(mpSlide.style.getPropertyValue('--p')) || 0;
    const f = M.fase(p);
    mpRoot.dataset.fase = f;
    mpPassos.forEach((li, k) => li.classList.toggle('on', k <= FASES.indexOf(f)));
    mpRoot.style.setProperty('--acm', clamp((p - 0.4) / 0.18, 0, 1).toFixed(3));
    M.aplicar(mpRoot, M.camEm(p), uPx());
  }
  function falhaMapa() {
    mpRoot.classList.add('is-erro');
    mpRoot.innerHTML = '<p class="mp-erro">Mapa indisponível no momento. Use o botão “Como chegar”.</p>';
  }
  function carregarMapa() {
    if (mapaPedido || !mpRoot) return;
    mapaPedido = true;
    const pronto = () => {
      if (!window.UORT_MAPA || !window.UORTMapa) return falhaMapa();
      window.UORTMapa.montar(mpRoot, window.UORT_MAPA);
      mapaOk = true;
      desenharMapa();
    };
    if (window.UORT_MAPA) return pronto();
    const sc = document.createElement('script');
    sc.src = '/institucional/js/mapa-dados.js';
    sc.onload = pronto;
    sc.onerror = falhaMapa;
    document.head.append(sc);
  }
  if (mpSlide) {
    const ioMapa = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { carregarMapa(); ioMapa.disconnect(); } }, { rootMargin: '150% 0px' });
    ioMapa.observe(mpSlide);
  }

  /* ---------------- vídeo: o iframe do Google Drive só é criado no clique ---------------- */
  function abrirVideo(pl) {
    if (!pl || pl.classList.contains('is-on')) return;
    const f = document.createElement('iframe');
    f.src = pl.dataset.src;
    f.title = 'Vídeo: ' + D.video.titulo;
    f.allow = 'fullscreen; encrypted-media; picture-in-picture';
    f.setAttribute('allowfullscreen', '');
    pl.append(f);
    pl.classList.add('is-on');
  }

  /* ---------------- progresso em dois capítulos ---------------- */
  const np = Array.from(nav.querySelectorAll('.nav-prog i'));
  const iniCap2 = slides.find((s) => s.dataset.cap !== slides[0].dataset.cap);
  let corte = 0.6;
  function medirCapitulos() {
    const docH = document.documentElement.scrollHeight - vh;
    if (iniCap2 && docH > 0) corte = clamp((iniCap2.getBoundingClientRect().top + window.scrollY) / docH, 0.05, 0.95);
    if (np[0]) np[0].style.setProperty('--g', corte.toFixed(3));
    if (np[1]) np[1].style.setProperty('--g', (1 - corte).toFixed(3));
  }

  /* ---------------- progresso de cada lâmina ---------------- */
  let vh = window.innerHeight;
  let atual = -1;
  const efNum = document.querySelector('.ef-num');
  const peList = document.querySelector('.pe-list');
  const peItems = peList ? Array.from(peList.children) : [];

  function progresso(s) {
    const r = s.getBoundingClientRect();
    if (pinned(s)) return clamp(-r.top / (r.height - vh), 0, 1);
    return clamp((vh * 0.9 - r.top) / (r.height * 0.75), 0, 1);
  }

  function atualizar() {
    ticking = false;
    if (STATIC) { desenharMapa(); return marcarAtual(); }
    slides.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
      const p = progresso(s);
      s.style.setProperty('--p', p.toFixed(4));
      s.querySelectorAll('[data-at]').forEach((el) => el.classList.toggle('on', p >= +el.dataset.at));
      s.querySelectorAll('.pth').forEach((el) => el.classList.toggle('on', p >= +(el.dataset.at2 || 0)));
      runCounters(s);
      if (s === mpSlide) desenharMapa(p);
      if (s === galSlide) galeria();
      if (s.id === 'estrutura-fisica' && efNum) {
        const q = clamp((p - 0.12) / 0.66, 0, 1);
        efNum.textContent = pad(Math.round(6 + 5 * q));
      }
      if (s.id === 'pa-estrutura' && peList && !isMob()) {
        const idx = Math.min(peItems.length - 1, Math.floor(p * peItems.length));
        peList.classList.add('has-act');
        peItems.forEach((li, k) => { li.classList.toggle('is-act', k === idx); li.classList.toggle('is-past', k < idx); });
      }
    });
    marcarAtual();
  }

  function marcarAtual() {
    const mid = vh * 0.5;
    let idx = 0;
    slides.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= mid) idx = k; });
    const docH = document.documentElement.scrollHeight - vh;
    const P = docH > 0 ? window.scrollY / docH : 0;
    if (np[0]) np[0].style.setProperty('--f', clamp(P / corte, 0, 1).toFixed(4));
    if (np[1]) np[1].style.setProperty('--f', clamp((P - corte) / (1 - corte), 0, 1).toFixed(4));
    if (idx === atual) return;
    atual = idx;
    const s = slides[idx];
    countB.textContent = `${pad(idx + 1)} / ${pad(total)}`;
    countS.textContent = s.dataset.titulo;
    hud.querySelector('.hud-n').textContent = `${pad(idx + 1)} / ${pad(total)}`;
    html.dataset.ui = s.dataset.tema === 'light' ? 'light' : 'dark';
    chLinks.forEach((a) => a.classList.toggle('on', a.dataset.grupo.split(' ').includes(s.id)));
    menuLinks.forEach((a) => a.classList.toggle('on', +a.dataset.i === idx));
    if (history.replaceState) history.replaceState(null, '', '#' + s.id);
  }

  let ticking = false;
  const pedir = () => { if (!ticking) { ticking = true; requestAnimationFrame(atualizar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', () => { vh = window.innerHeight; medirGaleria(); medirCapitulos(); desenharMapa(); pedir(); });
  window.addEventListener('uort:layout', () => { vh = window.innerHeight; medirGaleria(); medirTracados(); medirCapitulos(); desenharMapa(); pedir(); });

  /* ---------------- mapa anatômico ---------------- */
  const an = document.getElementById('especialidades');
  if (an) {
    const set = (k) => {
      an.classList.toggle('has-hot', !!k);
      an.querySelectorAll('[data-k]').forEach((el) => el.classList.toggle('is-hot', el.dataset.k === k));
    };
    let fixo = null;
    an.querySelectorAll('.an-spot').forEach((g) => { g.style.pointerEvents = 'auto'; g.style.cursor = 'pointer'; });
    an.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-k]'); if (t && !fixo) set(t.dataset.k); });
    an.addEventListener('mouseout', (e) => { const t = e.target.closest('[data-k]'); if (t && !fixo && !t.contains(e.relatedTarget)) set(null); });
    an.addEventListener('focusin', (e) => { const t = e.target.closest('[data-k]'); if (t) set(t.dataset.k); });
    an.addEventListener('focusout', () => { if (!fixo) set(null); });
    an.addEventListener('click', (e) => {
      const t = e.target.closest('[data-k]');
      if (!t) { fixo = null; return set(null); }
      fixo = fixo === t.dataset.k ? null : t.dataset.k;
      set(fixo);
    });
  }

  /* ---------------- alvos de navegação (setas) ---------------- */
  function alvos() {
    const out = [];
    slides.forEach((s) => {
      const top = s.getBoundingClientRect().top + window.scrollY;
      if (pinned(s) && s.dataset.alvos) {
        const dist = s.offsetHeight - vh;
        s.dataset.alvos.split(',').forEach((a) => out.push(Math.round(top + dist * +a)));
      } else out.push(Math.round(top));
    });
    return out;
  }
  function ir(dir) {
    const y = window.scrollY;
    const lista = alvos();
    let dest;
    if (dir > 0) dest = lista.find((t) => t > y + 4);
    else dest = lista.slice().reverse().find((t) => t < y - 4);
    if (dest === undefined) dest = dir > 0 ? lista[lista.length - 1] : 0;
    window.scrollTo({ top: dest, behavior: STATIC ? 'auto' : 'smooth' });
  }
  function irPara(id) {
    const s = document.getElementById(id);
    if (!s) return;
    const top = s.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: STATIC ? 'auto' : 'smooth' });
  }

  /* ---------------- modo apresentação e tela cheia ---------------- */
  let idleT;
  function mostrarHud() {
    hud.classList.add('show');
    html.classList.remove('idle');
    clearTimeout(idleT);
    idleT = setTimeout(() => { hud.classList.remove('show'); if (html.classList.contains('is-present')) html.classList.add('idle'); }, 2200);
  }
  function apresentar(on) {
    const v = on === undefined ? !html.classList.contains('is-present') : on;
    html.classList.toggle('is-present', v);
    if (v) mostrarHud(); else html.classList.remove('idle');
    fecharMenu();
  }
  function telaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (html.requestFullscreen) html.requestFullscreen().catch(() => {});
  }
  document.addEventListener('mousemove', () => { if (html.classList.contains('is-present')) mostrarHud(); }, { passive: true });

  /* ---------------- menu ---------------- */
  const btnMenu = nav.querySelector('.js-menu');
  function abrirMenu() { menu.hidden = false; btnMenu.setAttribute('aria-expanded', 'true'); menu.querySelector('.js-mclose').focus(); }
  function fecharMenu() { if (menu.hidden) return; menu.hidden = true; btnMenu.setAttribute('aria-expanded', 'false'); }
  btnMenu.addEventListener('click', abrirMenu);
  menu.addEventListener('click', (e) => { if (e.target === menu || e.target.closest('.js-mclose') || e.target.closest('ol a')) fecharMenu(); });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.js-video')) abrirVideo(e.target.closest('.vd-player'));
    if (e.target.closest('.js-pres')) apresentar();
    else if (e.target.closest('.js-full')) telaCheia();
    else if (e.target.closest('.js-top')) irPara('capa');
    else if (e.target.closest('.js-prev')) ir(-1);
    else if (e.target.closest('.js-next')) ir(1);
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) {
      e.preventDefault();
      irPara(a.getAttribute('href').slice(1));
    }
  });

  /* ---------------- teclado ---------------- */
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    const pres = html.classList.contains('is-present');
    const k = e.key;
    if (k === 'Escape') { if (!menu.hidden) fecharMenu(); else if (pres) apresentar(false); return; }
    if (!menu.hidden) return;
    if (k === 'ArrowRight' || k === 'PageDown' || (pres && (k === 'ArrowDown' || k === ' '))) { e.preventDefault(); ir(1); if (pres) mostrarHud(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || (pres && k === 'ArrowUp')) { e.preventDefault(); ir(-1); if (pres) mostrarHud(); }
    else if (k === 'Home') { e.preventDefault(); irPara('capa'); }
    else if (k === 'End') { e.preventDefault(); irPara(slides[total - 1].id); }
    else if (k === 'p' || k === 'P') apresentar();
    else if (k === 'f' || k === 'F') telaCheia();
    else if (k === 'm' || k === 'M') abrirMenu();
  });

  /* ---------------- início ---------------- */
  function iniciar() {
    medirTracados();
    medirGaleria();
    medirCapitulos();
    const alvo = location.hash.slice(1);
    if (alvo && document.getElementById(alvo) && alvo !== 'capa') {
      const s = document.getElementById(alvo);
      window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY);
    }
    atualizar();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar); else iniciar();
  window.addEventListener('load', () => { medirGaleria(); medirCapitulos(); pedir(); });
  iniciar();
})();
