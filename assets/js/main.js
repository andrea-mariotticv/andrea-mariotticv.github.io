/* =========================================================
   ANDREA MARIOTTI — logica del sito
   (non serve modificare questo file: i contenuti stanno in data.js)
   ========================================================= */
(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, m =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  /* ---------- ICONE ---------- */
  const ICON = {
    play:      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    eye:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    heart:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.8a4.1 4.1 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/></svg>',
    arrow:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>'
  };

  const BLOB_CLASSES = ["blob--cyan", "blob--green", "blob--blue", "blob--teal"];

  /* ---------- immagini con fallback elegante ---------- */
  function imgWithFallback(src, alt, fallbackHTML) {
    const wrap = document.createElement("div");
    wrap.innerHTML = fallbackHTML;
    if (!src) return wrap.innerHTML;
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" data-fallback>` + fallbackHTML;
  }
  function wireFallbacks(root) {
    $$("img[data-fallback]", root).forEach(img => {
      img.addEventListener("error", () => { img.remove(); }, { once: true });
      img.addEventListener("load", () => {
        const fb = img.parentElement && img.parentElement.querySelector(".reel__fb,.work__fb");
        if (fb) fb.remove();
      }, { once: true });
    });
  }

  /* ---------- 1. CONTENUTI SOCIAL ---------- */
  function renderContenuti() {
    const grid = $("#reelsGrid");
    if (!grid || typeof CONTENUTI === "undefined") return;

    grid.innerHTML = CONTENUTI.map((c, i) => {
      const blob = BLOB_CLASSES[i % BLOB_CLASSES.length];
      const fb = `<div class="reel__fb"><div class="blob blob--soft ${blob}" style="width:78%;aspect-ratio:1;position:absolute;inset:0;margin:auto"></div><span>${esc(c.categoria || "reel")}</span></div>`;
      const stats = [
        c.views ? `<span>${ICON.eye}${esc(c.views)}</span>` : "",
        c.likes ? `<span>${ICON.heart}${esc(c.likes)}</span>` : ""
      ].join("");

      /* i post sono 4:5: stanno dentro la card senza essere tagliati,
         con la stessa immagine sfocata a riempire lo sfondo */
      const isPost = (c.formato || c.categoria) === "post";
      const bg = isPost && c.img
        ? `<i class="reel__bg" style="background-image:url('${esc(c.img)}')"></i>` : "";

      return `
      <a class="reel reveal${isPost ? " reel--post" : ""}" data-d="${i % 4}" data-cat="${esc(c.categoria || "reel")}"
         href="${esc(c.link || "#")}" ${c.link && c.link !== "#" ? 'target="_blank" rel="noopener"' : ""}
         aria-label="${esc(c.titolo)}">
        <div class="reel__media">${bg}${imgWithFallback(c.img, c.titolo, fb)}</div>
        <div class="reel__top">
          <span class="chip">${isPost ? "Post" : "Reel"}</span>
        </div>
        ${isPost ? "" : `<span class="reel__play" aria-hidden="true">${ICON.play}</span>`}
        <div class="reel__info">
          <p class="reel__title">${esc(c.titolo)}</p>
          ${stats ? `<div class="reel__stats">${stats}</div>` : ""}
        </div>
      </a>`;
    }).join("");

    wireFallbacks(grid);
    initFilters(grid);
    initIncastro(grid);
  }

  /* Ogni card occupa tante righe da 1px quanto e' alta (piu' il distacco):
     cosi' la griglia incastra reel 9:16 e post 4:5 senza lasciare buchi.
     Vale anche sul telefono, dove i contenuti stanno tre per riga. Se un
     giorno non fossero piu' in griglia, le card tornano normali da sole. */
  function initIncastro(grid) {
    const calcola = () => {
      const cards = $$(".reel", grid);
      if (getComputedStyle(grid).display !== "grid") {
        cards.forEach(c => { c.style.gridRowEnd = ""; });
        return;
      }
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      cards.forEach(c => { c.style.gridRowEnd = ""; });
      cards.forEach(c => {
        const h = c.getBoundingClientRect().height;
        if (h > 0) c.style.gridRowEnd = "span " + Math.round(h + gap);
      });
    };
    calcola();
    requestAnimationFrame(calcola);
    window.addEventListener("resize", () => {
      clearTimeout(initIncastro._t);
      initIncastro._t = setTimeout(calcola, 150);
    }, { passive: true });
    grid.addEventListener("ricalcola", calcola);
  }

  function initFilters(grid) {
    const bar = $("#reelFilters");
    if (!bar) return;
    const cats = [...new Set(CONTENUTI.map(c => (c.categoria || "reel").toLowerCase()))];
    const label = { reel: "Reel", post: "Post" };

    bar.innerHTML = [`<button class="filter is-active" data-f="all">Tutti</button>`]
      .concat(cats.map(c => `<button class="filter" data-f="${esc(c)}">${esc(label[c] || c)}</button>`))
      .join("");

    bar.addEventListener("click", e => {
      const btn = e.target.closest(".filter");
      if (!btn) return;
      $$(".filter", bar).forEach(b => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.f;
      $$(".reel", grid).forEach(card => {
        const show = f === "all" || card.dataset.cat.toLowerCase() === f;
        card.classList.toggle("is-hidden", !show);
      });
      grid.dispatchEvent(new Event("ricalcola"));
    });
  }

  /* ---------- 2. SITI WEB ---------- */
  function renderSiti() {
    const grid = $("#worksGrid");
    if (!grid || typeof SITI === "undefined") return;

    grid.innerHTML = SITI.map((s, i) => {
      const blob = BLOB_CLASSES[i % BLOB_CLASSES.length];
      const fb = `<div class="work__fb"><div class="blob blob--soft ${blob}" style="width:60%;aspect-ratio:1;position:absolute;inset:0;margin:auto"></div><span>${esc(s.titolo)}</span></div>`;
      const live = s.link && s.link !== "#";
      return `
      <article class="work reveal ${s.wide ? "work--wide" : ""}" data-d="${i % 4}">
        <div class="work__shot">
          <div class="browser"><i></i><i></i><i></i><u>${esc(s.url || "")}</u></div>
          <div class="work__img">${imgWithFallback(s.img, "Anteprima del sito " + s.titolo, fb)}</div>
        </div>
        ${s.stato ? `<span class="work__status">${s.stato.toLowerCase() === "online" ? '<i class="dot" style="width:6px;height:6px"></i>' : ""}${esc(s.stato)}</span>` : ""}
        <div class="work__body">
          <div class="work__row">
            <h3 class="work__title">${esc(s.titolo)}</h3>
            <span class="work__year">${esc(s.anno || "")}</span>
          </div>
          <p class="work__desc">${esc(s.descrizione)}</p>
          ${(s.tags && s.tags.length) ? `<div class="work__tags">${s.tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
          <a class="work__link" href="${esc(s.link || "#")}" ${live ? 'target="_blank" rel="noopener"' : 'aria-disabled="true"'}>
            ${live ? "Visita il sito" : "Presto online"} ${ICON.arrow}
          </a>
        </div>
      </article>`;
    }).join("");

    wireFallbacks(grid);
  }

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CAN_HOVER = window.matchMedia("(hover:hover)").matches;

  /* ---------- 2b. NOME IN HERO: una lettera alla volta ---------- */
  /* quanti pezzi per lettera: abbastanza per leggere la rottura, non tanti
     da far faticare il telefono */
  const COCCI = 6;

  /* Spacca una lettera in COCCI pezzi che combaciano fra loro: i tagli
     partono tutti dallo stesso punto dentro la lettera e arrivano al bordo,
     come un vetro che si rompe. Ogni pezzo e' una copia della lettera
     ritagliata, con la sua direzione di volo, la sua rotazione e il suo
     ritardo. I numeri sono casuali ma sempre gli stessi, cosi' la rottura
     e' identica a ogni visita e non sembra un difetto. */
  function spaccaLettera(outer, ch, idx) {
    let seme = (idx * 7919 + ch.charCodeAt(0) * 40503) % 2147483647 || 7;
    const caso = () => { seme = (seme * 48271) % 2147483647; return seme / 2147483647; };

    const cx = 36 + caso() * 28;               /* centro della rottura, in % */
    const cy = 34 + caso() * 32;
    const giro = Math.PI * 2, passo = giro / COCCI;

    /* un taglio per ogni pezzo: sbilanciati, ma senza accavallarsi */
    const ang = [];
    for (let k = 0; k < COCCI; k++) ang.push((k + 0.5) * passo + (caso() - 0.5) * passo * 0.6);

    /* dove il taglio incontra il bordo della lettera */
    const bordo = a => {
      const dx = Math.cos(a), dy = Math.sin(a);
      let t = Infinity;
      if (dx > 1e-6) t = Math.min(t, (100 - cx) / dx);
      if (dx < -1e-6) t = Math.min(t, -cx / dx);
      if (dy > 1e-6) t = Math.min(t, (100 - cy) / dy);
      if (dy < -1e-6) t = Math.min(t, -cy / dy);
      return [cx + dx * t, cy + dy * t];
    };
    /* i quattro spigoli vanno dati al pezzo che li contiene, altrimenti
       restano fuori e la lettera non si ricompone */
    const spigoli = [[0, 0], [100, 0], [100, 100], [0, 100]].map(p => ({
      p: p, a: Math.atan2(p[1] - cy, p[0] - cx)
    }));

    for (let k = 0; k < COCCI; k++) {
      const a0 = ang[k];
      const a1 = k === COCCI - 1 ? ang[0] + giro : ang[k + 1];
      const dentro = spigoli.map(s => {
        let a = s.a;
        while (a < a0) a += giro;
        return { a: a, p: s.p };
      }).filter(s => s.a < a1).sort((m, n) => m.a - n.a);

      const pts = [[cx, cy], bordo(a0)]
        .concat(dentro.map(s => s.p), [bordo(a1)]);

      /* direzione: ogni pezzo scappa dalla parte sua, con una spinta verso
         l'alto come tutto il resto della hero */
      let mx = 0, my = 0;
      pts.forEach(p => { mx += p[0]; my += p[1]; });
      mx = mx / pts.length - 50; my = my / pts.length - 50;
      const l0 = Math.hypot(mx, my) || 1;
      const vx = (mx / l0) * 1.35 + (caso() - 0.5) * 0.5;
      const vy = (my / l0) - 1.05 + (caso() - 0.5) * 0.5;
      const l1 = Math.hypot(vx, vy) || 1;
      /* quanta strada fa: in altezze di lettera, cosi' sul telefono i pezzi
         restano vicini alla scritta invece di schizzare fuori schermo */
      const via = 0.42 + caso() * 1.15;
      /* i pezzi non partono tutti insieme: una lettera dopo l'altra */
      const dl = Math.min(0.46, idx * 0.025 + caso() * 0.16);

      const el = document.createElement("span");
      el.className = "coccio";
      el.setAttribute("aria-hidden", "true");
      const copia = document.createElement("span");
      copia.className = "char__in";
      copia.textContent = ch;
      el.appendChild(copia);

      el.style.clipPath = "polygon(" +
        pts.map(p => p[0].toFixed(1) + "% " + p[1].toFixed(1) + "%").join(",") + ")";
      el.style.setProperty("--dx", ((vx / l1) * via).toFixed(3));
      el.style.setProperty("--dy", ((vy / l1) * via).toFixed(3));
      el.style.setProperty("--dz", ((caso() * 2 - 1) * 150).toFixed(0));
      el.style.setProperty("--rx", (caso() * 2 - 1).toFixed(2));
      el.style.setProperty("--ry", (caso() * 2 - 1).toFixed(2));
      el.style.setProperty("--rt", ((caso() * 2 - 1) * 190).toFixed(0));
      el.style.setProperty("--dl", dl.toFixed(3));
      el.style.setProperty("--k", (1 / (1 - dl)).toFixed(3));
      outer.appendChild(el);
    }
  }

  function initHeroName() {
    const h1 = $("#heroName");
    if (!h1) return;
    if (REDUCED) { h1.classList.add("is-ready"); return; }

    let i = 0;
    $$(".hero__line", h1).forEach(line => {
      const text = line.textContent.trim();
      line.textContent = "";
      [...text].forEach(ch => {
        const outer = document.createElement("span");
        if (ch === " ") {
          outer.className = "char char--space";
          outer.innerHTML = "&nbsp;";
        } else {
          outer.className = "char";
          const inner = document.createElement("span");
          inner.className = "char__in";
          inner.textContent = ch;
          outer.appendChild(inner);
          spaccaLettera(outer, ch, i);
        }
        outer.style.setProperty("--i", i++);
        line.appendChild(outer);
      });
    });
    requestAnimationFrame(() => h1.classList.add("is-ready"));
    /* se la pagina si apre in secondo piano i frame non arrivano e le lettere
       resterebbero invisibili: dopo mezzo secondo le accendo comunque */
    setTimeout(() => h1.classList.add("is-ready"), 500);
  }

  /* ---------- 2c. HERO: sequenza 3D a scorrimento ---------- */
  /* Il nome resta fermo al centro mentre palline, preview dei contenuti e
     parole chiave salgono verso l'alto a profondita' diverse.            */

  const HERO_WORDS = ["Web Design", "Reel", "Social Media", "UI / UX", "Content Creation", "Branding"];
  const WORD_STYLE = ["fill", "out", "grad", "out", "fill", "out"];
  const WORD_SIZE  = [54, 76, 46, 66, 42, 60];
  /* Su mobile il titolo e' alto circa 64px: le parole devono leggersi bene
     ma restare sotto, con la prima ("Web Design") un gradino piu' bassa
     delle altre, cosi' la gerarchia si vede. */
  const WORD_SIZE_SM = [44, 60, 50, 56, 48, 54];

  /* x = % della larghezza dal centro · z = profondita' · st = quando entra
     m = 1 → resta anche su schermi piccoli

     Le palline possono sovrapporsi: danno profondita'.
     Preview e parole no. Girano su quattro corsie (-41 -25 +27 +42):
     due elementi vicini nel tempo stanno sempre da lati opposti, e due
     elementi dallo stesso lato distano almeno 0.12 di progresso, cioe'
     mezzo schermo in verticale. Su mobile ne resta circa la meta',
     sempre a lati alterni, e le corsie si stringono.
     Tutte hanno z negativo: passano dietro al nome, mai davanti.        */
  const HERO_LAYOUT = [
    /* --- palline --- */
    { k: "ball", c: "teal",   s: 190, x: -36, z: -520, zt: 300, st: -0.30, m: 1 },
    { k: "ball", c: "blue",   s: 150, x:  40, z: -400, zt: 260, st: -0.14, m: 1 },
    { k: "ball", c: "amber",  s:  44, x: -47, z:  130, zt: 180, st: -0.08, m: 1, g: 1 },
    { k: "ball", c: "lime",   s:  52, x:  47, z:   70, zt: 160, st: -0.05, m: 1, g: 1 },
    { k: "ball", c: "cyan",   s: 220, x: -10, z: -620, zt: 320, st:  0.03, m: 1 },
    { k: "ball", c: "green",  s:  74, x:  18, z: -250, zt: 220, st:  0.10, m: 0 },
    { k: "ball", c: "orange", s: 130, x:  33, z: -470, zt: 280, st:  0.17, m: 0 },
    { k: "ball", c: "amber",  s: 112, x: -43, z: -360, zt: 250, st:  0.22, m: 1 },
    { k: "ball", c: "teal",   s:  58, x: -20, z: -200, zt: 190, st:  0.28, m: 1, g: 1 },
    { k: "ball", c: "cyan",   s:  38, x:  46, z:  150, zt: 170, st:  0.34, m: 1, g: 1 },
    { k: "ball", c: "lime",   s: 200, x:   8, z: -580, zt: 300, st:  0.40, m: 1 },
    { k: "ball", c: "orange", s: 164, x: -33, z: -500, zt: 290, st:  0.46, m: 1 },
    { k: "ball", c: "blue",   s:  96, x:  24, z: -330, zt: 230, st:  0.52, m: 0 },
    { k: "ball", c: "green",  s: 128, x: -14, z: -560, zt: 300, st:  0.58, m: 1 },
    { k: "ball", c: "cyan",   s:  66, x:  38, z: -230, zt: 200, st:  0.63, m: 0 },
    { k: "ball", c: "teal",   s:  46, x: -46, z:  110, zt: 170, st:  0.68, m: 1, g: 1 },

    /* --- anteprime dei contenuti e parole chiave, a corsie alterne --- */
    { k: "card", i: 0, x:  42, z: -300, zt: 240, st: -0.30, m: 1 },
    { k: "word", w: 0, x: -25, z: -170, zt: 190, st: -0.24, m: 1 },
    { k: "card", i: 1, x:  27, z: -380, zt: 250, st: -0.18, m: 0 },
    { k: "word", w: 1, x: -41, z: -230, zt: 210, st: -0.12, m: 0 },
    { k: "card", i: 2, x:  42, z: -220, zt: 220, st: -0.06, m: 1 },
    { k: "card", i: 3, x: -25, z: -430, zt: 260, st:  0.00, m: 1 },
    { k: "word", w: 2, x:  27, z: -150, zt: 170, st:  0.06, m: 0 },
    { k: "card", i: 4, x: -41, z: -340, zt: 240, st:  0.12, m: 0 },
    { k: "card", i: 5, x:  42, z: -260, zt: 230, st:  0.18, m: 1 },
    { k: "word", w: 3, x: -25, z: -400, zt: 250, st:  0.24, m: 1 },
    { k: "card", i: 6, x:  27, z: -350, zt: 240, st:  0.30, m: 0 },
    { k: "card", i: 7, x: -41, z: -240, zt: 220, st:  0.36, m: 1 },
    { k: "word", w: 4, x:  42, z: -180, zt: 190, st:  0.42, m: 1 },
    { k: "card", i: 8, x: -25, z: -320, zt: 240, st:  0.54, m: 1 },
    { k: "card", i: 9, x:  27, z: -430, zt: 260, st:  0.54, m: 0 },
    { k: "word", w: 5, x: -41, z: -140, zt: 170, st:  0.60, m: 0 }
  ];

  /* Le preview arrivano dai contenuti veri: appena metti un'immagine in
     data.js compare qui dentro, altrimenti resta un segnaposto sfumato. */
  function heroCards() {
    const out = [];
    if (typeof CONTENUTI !== "undefined") {
      /* prima i contenuti che hanno davvero una copertina */
      const conImg = CONTENUTI.filter(c => c.img);
      /* L'ordine e' quello di data.js, cioe' la tua priorita': i primi della
         lista sono i primi che entrano in scena. Prima qui c'era un giro fra
         i clienti per non mostrarne uno solo, ma scavalcava la priorita':
         adesso il mescolamento lo fai tu scegliendo l'ordine della lista. */
      const reel = conImg.filter(c => (c.formato || c.categoria) !== "post");
      const post = conImg.filter(c => (c.formato || c.categoria) === "post");
      /* alterna reel e post cosi' la hero mostra un po' di tutto */
      [reel[0], post[0], reel[1], reel[2], post[1], reel[3],
       post[2], reel[4], reel[5], post[3], reel[6], post[4]].forEach(c => {
        if (c) out.push({
          type: (c.formato || c.categoria) === "post" ? "post" : "reel",
          img: c.img, label: c.titolo
        });
      });
    }
    if (typeof SITI !== "undefined") {
      SITI.filter(s2 => s2.img).slice(0, 2).forEach(s2 => out.push({
        type: "web", img: s2.img, label: s2.titolo
      }));
    }
    return out;
  }

  function buildField(field, small) {
    const cards = heroCards();
    const scale = small ? 0.95 : 1;
    /* La profondita' rimpicciolisce gli elementi lontani, cioe' quelli che
       passano verso la fine della hero. Su uno schermo piccolo diventano
       troppo piccoli, quindi schiaccio i piani: la scena resta
       tridimensionale ma nessuna anteprima finisce lontanissima.

       Non basta guardare la larghezza: un telefono girato in orizzontale e
       un tablet sono larghi piu' di 680px e si prendevano la scena pensata
       per il computer, con i piani profondi e le anteprime minuscole. Qui
       conta anche l'altezza e il fatto che si tocchi con il dito.

       Con 0.30 nessun elemento supera i 150 di profondita', quindi non
       scatta nemmeno la sfocatura qui sotto: ed e' proprio la sfocatura,
       dentro una scena in prospettiva, che Safari disegna a modo suo. */
    const piatto = small
      || window.matchMedia("(max-height:620px)").matches
      || window.matchMedia("(pointer:coarse) and (max-width:1100px)").matches;
    const zK = piatto ? 0.30 : 1;
    const items = [];

    HERO_LAYOUT.forEach((d, n) => {
      if (small && !d.m) return;

      const item = document.createElement("div");
      item.className = "hero-item";
      const inner = document.createElement("div");
      inner.className = "hero-item__in";
      inner.style.setProperty("--rz", ((n % 5) - 2) * 1.8 + "deg");
      inner.style.setProperty("--ry", ((n % 3) - 1) * 7 + "deg");
      inner.style.setProperty("--wob", (13 + (n % 6) * 1.7).toFixed(1) + "s");
      inner.style.setProperty("--wd", (-(n % 8) * 1.4).toFixed(1) + "s");

      if (d.k === "ball") {
        const ball = document.createElement("div");
        ball.className = "fx-ball blob--" + d.c + (d.g ? " is-glow" : "");
        ball.style.setProperty("--s", Math.round(d.s * scale) + "px");
        if (d.g) ball.style.color = "var(--" + d.c + ")";
        inner.appendChild(ball);

      } else if (d.k === "word") {
        const word = document.createElement("div");
        word.className = "fx-word fx-word--" + WORD_STYLE[d.w];
        word.style.setProperty("--fs",
          (small ? WORD_SIZE_SM[d.w] : Math.round(WORD_SIZE[d.w] * scale)) + "px");
        word.textContent = HERO_WORDS[d.w];
        inner.appendChild(word);

      } else {
        const c = cards[d.i % (cards.length || 1)];
        if (!c) return;
        const card = document.createElement("div");
        card.className = "fx-card fx-card--" + c.type;
        const base = c.type === "web" ? 288 : (c.type === "post" ? 198 : 168);
        card.style.setProperty("--w", Math.round(base * scale) + "px");
        const tint = ["--grad-cyan", "--grad-green", "--grad-blue", "--grad-teal"][d.i % 4];
        card.innerHTML =
          '<div class="fx-card__ph"><i style="background:var(' + tint + ')"></i></div>';
        if (c.img) {
          const img = new Image();
          img.src = c.img;
          img.alt = "";
          img.addEventListener("load", () => {
            const ph = card.querySelector(".fx-card__ph");
            if (ph) ph.replaceWith(img);
          }, { once: true });
        }
        inner.appendChild(card);
      }

      /* Profondita': i piani lontani sono piu' spenti.
         Qui NON si usa nessuna sfocatura, e non e' una dimenticanza: in
         WebKit (Safari) un elemento con un filtro dentro una scena in
         prospettiva finisce su un livello di disegno suo, e la misura con
         cui viene composto non e' quella che gli dava la prospettiva. Il
         risultato era che su Safari gli elementi lontani — cioe' quasi
         tutti — uscivano piu' piccoli che su Chrome. La distanza si legge
         lo stesso dalla misura, dal movimento e da quanto sono spenti. */
      const far = Math.min(1, Math.max(0, (-d.z * zK - 150) / 500));

      item.style.opacity = "0";
      item.appendChild(inner);
      field.appendChild(item);

      items.push({
        el: item,
        /* su schermo stretto le corsie esterne uscirebbero dal bordo */
        xp: small ? Math.max(-28, Math.min(28, d.x * 0.72)) : d.x,
        z0: d.z * zK, zt: d.zt * zK,
        start: d.st, dur: 0.42,
        y0: 88, travel: 176,
        d0: 380 + items.length * 80,
        maxOp: 1 - far * 0.26,
        on: true
      });
    });

    return items;
  }

  function initHeroScroll() {
    const scroller = $("#heroScroll");
    const field = $("#heroField");
    const name = $("#heroName");
    const c3d = $("#hero3d");
    const cue = $("#scrollCue");
    if (!scroller || !field) return;

    if (REDUCED) { field.remove(); return; }

    const small = window.matchMedia("(max-width:680px)").matches;
    const items = buildField(field, small);
    if (!items.length) return;

    const stage = $("#heroStage");
    let vh = window.innerHeight, vw = window.innerWidth;
    let target = 0, cur = 0, raf = null, last = 0, rotta = false;

    /* entrata al caricamento: ogni elemento si avvicina e si accende */
    let t0 = performance.now();
    const introEnd = 380 + items.length * 80 + 900;
    let intro = 0;

    const read = () => {
      const total = scroller.offsetHeight - vh;
      const passed = -scroller.getBoundingClientRect().top;
      target = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
    };

    const draw = () => {
      const now = performance.now();
      intro = Math.min(1, (now - t0) / introEnd);

      cur += (target - cur) * 0.085;
      if (Math.abs(target - cur) < 0.0002) cur = target;
      const p = cur;

      /* FINALE, in due tempi.
         Primo: la scena si spegne tutta insieme — aloni, anteprime, velo —
         e resta il nome da solo sul nero. */
      const fine = Math.min(1, Math.max(0, (p - 0.76) / 0.12));

      for (let n = 0; n < items.length; n++) {
        const it = items[n];
        const t = (p - it.start) / it.dur;

        if (t < 0 || t > 1) {
          if (it.on) { it.el.style.opacity = "0"; it.on = false; }
          continue;
        }
        it.on = true;

        /* 0 → 1 mentre l'elemento entra in scena al caricamento */
        const raw = (now - t0 - it.d0) / 900;
        const e = Math.min(1, Math.max(0, raw));
        const ii = 1 - Math.pow(1 - e, 3);

        const y = (it.y0 - t * it.travel) * vh / 100 + (1 - ii) * 70;
        const z = it.z0 + t * it.zt - (1 - ii) * 240;
        const op = Math.min(1, t / 0.14) * Math.min(1, (1 - t) / 0.14) * it.maxOp * ii * (1 - fine);

        it.el.style.transform =
          "translate3d(" + (it.xp * vw / 100).toFixed(1) + "px," +
          y.toFixed(1) + "px," + z.toFixed(1) + "px)";
        it.el.style.opacity = op.toFixed(3);
      }

      /* IL NOME SI SBRICIOLA: alla fine della sua sezione le lettere si
         spaccano e i cocci se ne vanno uno dopo l'altro. E' legato allo
         scorrimento: se torni su, la scritta si ricompone. */
      if (name) {
        /* Secondo tempo: a sfondo gia' nero da un pezzo e ormai a ridosso
           del "Chi sono", il nome si sbriciola. L'ultimo coccio sparisce a
           0.995, cioe' un attimo prima che la hero si stacchi: nessun pezzo
           se ne va via scivolando con il palco. */
        const rot = Math.min(1, Math.max(0, (p - 0.91) / 0.085));
        /* parte di slancio e poi rallenta, come pezzi lanciati */
        name.style.setProperty("--q", (1 - Math.pow(1 - rot, 2)).toFixed(4));
        if ((rot > 0.0005) !== rotta) {
          rotta = rot > 0.0005;
          name.classList.toggle("si-rompe", rotta);
        }
      }

      /* il velo dietro al nome e tutta la hero sfumano insieme */
      const host = c3d || name;
      host.style.setProperty("--nop", (1 - Math.pow(fine, 1.7)).toFixed(3));
      if (stage) stage.style.setProperty("--fine", fine.toFixed(3));
      if (cue) cue.style.setProperty("--cue", Math.max(0, 1 - p * 8).toFixed(3));

      last = now;
      raf = (cur !== target || intro < 1) ? requestAnimationFrame(draw) : null;
    };

    /* Se i frame non arrivano (scheda in secondo piano, finestra coperta)
       la scena si riallinea di colpo invece di restare indietro. */
    const kick = () => {
      read();
      if (intro >= 1 && performance.now() - last > 220) { cur = target; raf = null; draw(); return; }
      if (!raf) raf = requestAnimationFrame(draw);
    };

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", () => {
      vh = window.innerHeight; vw = window.innerWidth;
      cur = target; raf = null; read(); draw();
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;
      /* se la pagina si apre in secondo piano l'entrata parte quando la si guarda;
         se invece era gia' iniziata non si riavvia */
      if (intro < 0.02) t0 = performance.now();
      read(); cur = target; raf = null;
      raf = requestAnimationFrame(draw);
    });

    read(); cur = target;
    raf = requestAnimationFrame(draw);

    /* Rete di sicurezza: se i frame non arrivano (finestra coperta, scheda
       rallentata) l'entrata avanza comunque a passo ridotto invece di
       lasciare la hero vuota. In condizioni normali non scatta mai. */
    const watchdog = setInterval(() => {
      if (intro >= 1) { clearInterval(watchdog); return; }
      if (performance.now() - last > 260) { raf = null; draw(); }
    }, 260);

    /* prospettiva: il piano 3D si inclina appena seguendo il mouse */
    if (CAN_HOVER && c3d) {
      window.addEventListener("pointermove", e => {
        const rx = (0.5 - e.clientY / vh) * 2.2;
        const ry = (e.clientX / vw - 0.5) * 2.6;
        c3d.style.setProperty("--tx", rx.toFixed(2) + "deg");
        c3d.style.setProperty("--ty", ry.toFixed(2) + "deg");
      }, { passive: true });
    }
  }

  /* ---------- 2f. IL PASSAGGIO DALL'HERO AL "CHI SONO" ---------- */
  /* Scrive tre avanzamenti da 0 a 1, che il foglio di stile usa per far
     emergere il "Chi sono" dal buio della fine dell'hero (sezione 9b):
     --ct la luce, --pt il ritratto, --bt la colonna del testo.
     Le posizioni le misuro con la catena degli offsetTop, che le
     trasformazioni non le vede: il ritratto si muove proprio per via di
     questi numeri, e misurarlo col suo riquadro a schermo vorrebbe dire
     inseguire la propria coda. */
  function initPassaggio() {
    const hero = $("#heroScroll");
    const palco = $("#heroStage");
    const scritta = $("#heroName");
    const sec = $("#chi-sono");
    const ritratto = sec && $(".portrait", sec);
    if (!hero || !scritta || !sec || !ritratto || REDUCED) return;
    document.documentElement.classList.add("fusione-ok");

    /* Il punto dell'hero (da 0 a 1) in cui sparisce l'ultimo coccio: li'
       la bolla deve stare esattamente dove c'era il nome. Viene dalla
       rottura di initHeroScroll (da 0.91 a 0.995): se cambia la', va
       cambiato anche qui. */
    const ARRIVO = .995;

    const cima = el => {
      let y = 0;
      for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
      return y;
    };
    /* 0 finche' il bordo di sopra sta sotto "da", 1 quando arriva ad "a" */
    const tratto = (y, da, a) => Math.min(1, Math.max(0, (da - y) / (da - a)));
    const liscio = t => t * t * (3 - 2 * t);
    /* riscrivo solo cio' che cambia: lontano dalla sezione i valori
       restano fermi a 0 o a 1 e lo stile non va ricalcolato */
    const prima = {};
    const scrivi = (el, nome, v, unita) => {
      const t = unita ? v.toFixed(1) + unita : v.toFixed(4);
      if (prima[nome] === t) return;
      prima[nome] = t;
      el.style.setProperty(nome, t);
    };

    /* LE MISURE DELLA PAGINA. Cambiano solo con lo schermo, o quando
       l'impaginazione si assesta (i font che arrivano allungano il
       testo): le rifaccio solo allora, non a ogni passo di scorrimento. */
    let m = null;
    const misura = () => {
      const vh = window.innerHeight;
      /* Per la sovrapposizione uso l'altezza del palco (100svh), che
         resta ferma, e non quella della finestra: sul telefono la barra
         del browser va e viene mentre scorri, e la sezione salterebbe
         su e giu' sotto il dito. */
      const fermo = palco ? palco.offsetHeight : vh;
      const altaHero = hero.offsetHeight;
      /* il centro della bolla dentro la sezione, e quello del nome sullo schermo */
      const centro = cima(ritratto) - cima(sec) + ritratto.offsetHeight / 2;
      const centroNome = scritta.offsetTop + scritta.offsetHeight / 2;
      /* Quanto la sezione entra nell'hero: abbastanza perche', quando
         sparisce l'ultimo coccio, la bolla stia proprio sul nome. Telefono
         e PC hanno sezioni diverse (una colonna o due, testo piu' o meno
         alto), per questo la misuro invece di fissarla. */
      const fusione = altaHero - ARRIVO * (altaHero - fermo) + centro - centroNome;
      scrivi(sec, "--fusione", fusione, "px");
      scrivi(sec, "--centro", centro, "px");
      const fineHero = cima(hero) + altaHero - vh;
      const cimaSez = cima(sec);
      /* Il link "Chi sono" del menu arriva alla fine dell'hero, a nome
         gia' sbriciolato. Il margine del menu (scroll-padding) lo tolgo,
         perche' il browser lo aggiunge da se'. */
      const menu = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      scrivi(sec, "--approdo", cimaSez - menu - fineHero, "px");
      m = {
        vh, fineHero, cimaSez,
        alta: sec.offsetHeight,
        vuoto: parseFloat(getComputedStyle(sec).paddingBottom) || 0,
      };
    };

    let raf = 0;
    const draw = () => {
      raf = 0;
      if (!m) misura();
      const { vh, fineHero, cimaSez, alta, vuoto } = m;
      const sy = window.scrollY;
      const ys = cimaSez - sy;

      /* Finche' il nome e' intero la sezione aspetta appena sotto lo
         schermo; man mano che si sbriciola la lascio salire. Il ritmo lo
         da' il nome stesso (--q, scritto dall'hero), non lo scorrimento:
         cosi' la sezione passa sopra i cocci mentre volano, anche quando
         l'hero ammorbidisce e resta un attimo indietro. */
      const q = parseFloat(scritta.style.getPropertyValue("--q")) || 0;
      /* Un colpo deciso di pollice o di rotella, o un salto dal menu,
         possono portare la pagina oltre l'hero prima che il nome abbia
         finito: la sezione non lo aspetta. Un terzo di schermo dopo la
         fine dell'hero e' comunque al suo posto. */
      const oltre = Math.min(1, Math.max(0, (sy - fineHero) / (vh * .3)));
      const k = Math.max(liscio(Math.min(1, q / .8)), oltre);
      let sotto = (1 - k) * Math.max(0, vh - ys);
      /* E non finisce mai sopra la sezione dopo: se il contenuto di
         quella e' gia' in vista, questa resta giu' al massimo quanto lo
         spazio vuoto che le separa (i loro margini interni). */
      const dopo = ys + alta + vuoto - vh;
      sotto = Math.min(sotto, 2 * vuoto + 20 * Math.max(0, dopo));

      scrivi(sec, "--sotto", sotto, "px");
      scrivi(sec, "--ct", tratto(ys + sotto, vh, vh * .2));
      scrivi(sec, "--pt", k);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const rimisura = () => { m = null; kick(); };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", rimisura, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(rimisura).observe(sec);
    /* La sezione deve andare insieme ai cocci, e i cocci non seguono lo
       scorrimento di netto: l'hero ammorbidisce il suo avanzamento e il
       nome continua a sbriciolarsi per un attimo anche a pagina ferma.
       Allora ascolto il nome stesso: ogni volta che l'hero ne riscrive
       lo stato, ricalcolo la sezione. */
    if ("MutationObserver" in window) {
      new MutationObserver(kick).observe(scritta, { attributes: true, attributeFilter: ["style"] });
    }
    draw();
  }

  /* ---------- 2e. BOTTONI MAGNETICI ---------- */
  function initMagnet() {
    if (REDUCED || !CAN_HOVER) return;
    $$("[data-magnet]").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.28;
        const y = (e.clientY - r.top - r.height / 2) * 0.38 - 3;
        el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- 3. NAVBAR + MENU ---------- */
  function initNav() {
    const nav = $("#nav");
    const burger = $("#burger");
    const body = document.body;

    const onScroll = () => nav && nav.classList.toggle("is-stuck", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const close = () => { body.classList.remove("menu-open"); burger && burger.setAttribute("aria-expanded", "false"); };
    if (burger) {
      burger.addEventListener("click", () => {
        const open = body.classList.toggle("menu-open");
        burger.setAttribute("aria-expanded", String(open));
      });
    }
    $$("#menu a").forEach(a => a.addEventListener("click", close));
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 900) close(); });

    // link attivo in base alla sezione visibile
    const links = $$(".nav__link");
    const map = new Map(links.map(l => [l.getAttribute("href"), l]));
    const sections = [...map.keys()].map(h => $(h)).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          links.forEach(l => l.classList.remove("is-active"));
          const l = map.get("#" + en.target.id);
          if (l) l.classList.add("is-active");
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(s => io.observe(s));
    }
  }

  /* ---------- 4. REVEAL AL SCROLL ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(el => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(el => io.observe(el));
  }

  /* ---------- 4b. TESTO ANIMATO: divisione in parole ---------- */
  /* Divide il testo in parole conservando <strong>, <span> e <br>. */
  function splitWords(el) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const outer = document.createElement("span");
            outer.className = "word";
            const inner = document.createElement("span");
            inner.className = "word__in";
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    $$(".word", el).forEach((w, i) => w.style.setProperty("--w", i));
  }

  function initTextAnim() {
    const blocks = $$("[data-anim]");
    if (!blocks.length) return;

    if (REDUCED) { blocks.forEach(b => b.classList.add("is-in")); return; }

    blocks.forEach(b => {
      b.setAttribute("aria-label", (b.innerText || b.textContent).replace(/\s+/g, " ").trim());
      splitWords(b);
    });

    if (!("IntersectionObserver" in window)) {
      blocks.forEach(b => b.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        obs.unobserve(en.target);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -10% 0px" });
    blocks.forEach(b => io.observe(b));
  }

  /* ---------- 5. CONTATORI ---------- */
  function initCounters() {
    const nums = $$("[data-count]");
    if (!nums.length || !("IntersectionObserver" in window)) {
      nums.forEach(n => n.textContent = n.dataset.count + (n.dataset.suffix || ""));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const end = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const dur = 1300;
        const t0 = performance.now();
        const step = t => {
          const p = Math.min((t - t0) / dur, 1);
          const e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * e) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(n => io.observe(n));
  }

  /* ---------- 6. TILT SULLA CARD CONTATTI ---------- */
  function initTilt() {
    const card = $("#bizCard");
    if (!card || !window.matchMedia("(hover:hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reset = () => card.style.transform = "";
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", reset);
  }

  /* ---------- 7. FOTO RITRATTO ---------- */
  function initPortrait() {
    const frame = $("#portrait");
    if (!frame || typeof FOTO === "undefined" || !FOTO) return;
    const probe = new Image();
    probe.src = FOTO;
    probe.decoding = "async";
    probe.addEventListener("load", () => {
      const fb = $(".portrait__fallback", frame);
      if (fb) fb.remove();

      /* copia ritagliata dal cerchio: il corpo dentro la bolla */
      const clip = document.createElement("div");
      clip.className = "portrait__clip";
      const body = new Image();
      body.src = FOTO;
      body.alt = "Ritratto di Andrea Mariotti";
      body.className = "portrait__body";
      clip.appendChild(body);

      /* copia mascherata: solo cio' che sta sopra il bordo della bolla */
      const head = new Image();
      head.src = FOTO;
      head.alt = "";
      head.setAttribute("aria-hidden", "true");
      head.className = "portrait__head";

      frame.appendChild(clip);
      frame.appendChild(head);
    }, { once: true });
  }

  /* ---------- AVVIO ---------- */
  function boot() {
    renderContenuti();
    renderSiti();
    initNav();
    initHeroName();
    initHeroScroll();
    initPortrait();
    initPassaggio();
    initMagnet();
    initReveal();
    initTextAnim();
    initCounters();
    initTilt();
    const y = $("#year");
    if (y) y.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
