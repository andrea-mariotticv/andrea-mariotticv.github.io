/* =========================================================
   Comportamento del sito. I contenuti stanno in data.js.
   ========================================================= */
(() => {
  "use strict";

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const fermo = matchMedia("(prefers-reduced-motion: reduce)");
  /* sugli schermi da toccare niente insegue lo scorrimento: su Safari andrebbe a scatti.
     Titoli e ritratto si animano una volta sola, quando si vedono */
  const colDito = matchMedia("(hover:none) and (pointer:coarse)").matches;

  /* ---------- 0. video ----------
     Prima si apre la pagina, poi i video arrivano uno alla volta e solo dove si sta guardando.
     Con "riduci movimento" o con il risparmio dati restano le immagini. */
  const conVideo = !fermo.matches && !navigator.connection?.saveData;
  const telefono = matchMedia("(max-width:700px)").matches;
  const fonte = (src, tipo) => `<source src="${esc(src)}" type='${tipo}'>`;
  /* la copia .av1.mp4 pesa meno; la .mp4 è per i browser che non la leggono */
  const fonti = (src, livello) => fonte(src.replace(/\.mp4$/, ".av1.mp4"), `video/mp4; codecs="av01.0.${livello}M.08"`) + fonte(src, "video/mp4");
  const fontiReel = src => fonti(src, "05");
  const fontiSito = src => fonti(telefono ? src.replace(/\.mp4$/, "-piccolo.mp4") : src, "09");

  /* in Safari ogni video che parte può fermare la pagina per un attimo: partono solo a movimenti finiti */
  const calma = /^Apple/.test(navigator.vendor);
  /* e i movimenti passano da variabili registrate: il perché è nel capitolo "Safari" di style.css */
  const safari = calma && "registerProperty" in CSS;
  document.documentElement.classList.toggle("safari", safari);
  let avviati = false, inCarico = false, entrata = -1e4;   /* entrata = quando è comparso l'ultimo pezzo di pagina */
  const dopo = [];                                     /* chi vuole sapere quando si può caricare il prossimo */
  const avanti = () => { if (avviati) dopo.forEach(f => f()); };
  /* con "calma" i video non si toccano mentre sta entrando qualcosa: anche mettere in pausa quelli lasciati indietro
     può far saltare il testo che compare in quel momento. Quelli nuovi aspettano pure che lo scorrimento sia fermo.
     quiete() = quanti millisecondi mancano; chi scorre senza mai fermarsi aspetta al massimo tre secondi */
  let mosso = -1e4, partenza = -1e4, turno = 0;
  if (calma) addEventListener("scroll", () => {
    const ora = performance.now();
    if (ora - mosso > 350) partenza = ora;
    mosso = ora;
  }, { passive: true });
  let cambiando = () => false;                         /* vero mentre la hero passa da Reel a Siti */
  const quiete = nuovo => !calma ? 0 : cambiando() ? 100
    : Math.max(entrata + (nuovo ? 1500 : 1200), nuovo ? Math.min(mosso + 350, partenza + 3000) : 0) - performance.now();
  /* poi(chi, cosa): un lavoro alla volta, quando c'è quiete. Per ognuno vale l'ultima richiesta */
  const faccende = new Map();
  const sbriga = () => {
    turno = 0;
    const manca = quiete();
    if (manca <= 0) {
      const [chi, cosa] = faccende.entries().next().value;
      faccende.delete(chi);
      cosa();
    }
    if (faccende.size && !turno) turno = setTimeout(sbriga, Math.max(manca, 60));
  };
  const poi = (chi, cosa) => {
    if (!calma) return cosa();
    faccende.delete(chi);
    faccende.set(chi, cosa);
    turno ||= setTimeout(sbriga, 60);
  };
  /* el.reel = il file, el.vai = deve andare adesso, el.film = il video, se c'è */
  const carica = async el => {
    inCarico = el;
    const v = el.film = document.createElement("video");
    v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true;
    v.preload = "auto";
    v.tabIndex = -1;
    v.setAttribute("aria-hidden", "true");
    v.addEventListener("playing", () => el.classList.add("va"), { once: true });
    v.innerHTML = fontiReel(el.reel);
    el.append(v);
    if (el.vai) v.play().catch(() => {});
    await new Promise(ok => { el.basta = ok; ["canplay", "suspend"].forEach(e => v.addEventListener(e, ok, { once: true })); setTimeout(ok, 5000); });
    inCarico = false;
    avanti();
  };
  const togli = el => {
    el.classList.remove("va");
    el.film.replaceChildren();
    el.film.load();
    el.film.remove();
    el.film = null;
    if (inCarico === el) el.basta();
  };
  if (conVideo) {
    const via = () => setTimeout(() => { avviati = true; avanti(); }, 250);
    document.readyState === "complete" ? via() : addEventListener("load", via, { once: true });
  }

  const icona = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------- 1. sezioni dai dati ---------- */
  const copertina = c => {
    const foto = `<img src="${esc(c.img)}" alt="" loading="lazy" decoding="async">`;
    if (c.formato !== "post") return `
      <a class="cover cover--reel" href="${esc(c.link)}" target="_blank" rel="noopener">
        <span class="cover__img">
          <span class="cover__foto"${c.video ? ` data-reel="${esc(c.video)}"` : ""}>${foto}</span>
          <span class="sel"></span>
          <span class="cover__open">Apri ${icona("fuori")}</span>
        </span>
        <span class="cover__cap">${esc(c.titolo)}<small>Reel</small></span>
      </a>`;
    /* i post si guardano qui, senza uscire dal sito: con le freccette se hanno più immagini */
    const n = (c.slide?.length || 0) + 1;
    const freccia = (classe, nome) => `<button type="button"${classe} aria-label="${nome}: ${esc(c.titolo)}">${icona("lato")}</button>`;
    return `
      <div class="cover cover--post"${n > 1 ? ` data-post="${CONTENUTI.indexOf(c)}" role="group" aria-label="${esc(c.titolo)}, ${n} immagini"` : ""}>
        <span class="cover__img">
          <span class="cover__foto">${n > 1 ? `<span class="pista">${foto}</span>` : foto}</span>
          ${n > 1 ? `<span class="passi" aria-hidden="true">${'<i class="ora"></i>' + "<i></i>".repeat(n - 1)}</span>
          <span class="frecce">${freccia(' class="via"', "Immagine precedente")}${freccia("", "Immagine successiva")}</span>
          <span class="sr" aria-live="polite"></span>` : ""}
        </span>
        <span class="cover__cap">${esc(c.titolo)}<small>Post</small></span>
      </div>`;
  };

  const LAYOUT = ["mosaico", "fila", "parete"];
  $("#clienti").innerHTML = CLIENTI.map(k => {
    const lista = CONTENUTI.filter(c => c.cliente === k.nome).sort((a, b) => (a.priorita || 9) - (b.priorita || 9));
    if (!lista.length) return "";
    const layout = LAYOUT.includes(k.layout) ? k.layout : "parete";
    const riga = l => l.length ? `<div class="wall" style="--n:${Math.min(6, l.length)}">${l.map(copertina).join("")}</div>` : "";
    const media = layout === "parete"
      ? riga(lista.filter(c => c.formato !== "post")) + riga(lista.filter(c => c.formato === "post"))
      : lista.map(copertina).join("");
    return `
      <section class="client client--${layout} tone" data-tone style="--bg:${esc(k.sfondo)};--fg:${esc(k.testo)};--n:${Math.min(6, lista.length)};--meta:${Math.ceil(Math.min(6, lista.length) / 2)}">
        <div class="client__head">
          <h3 class="client__name" style="--righe:${k.titolo.split("\n").length}">${esc(k.titolo)}</h3>
          <p class="client__text lead">${esc(k.descrizione)}</p>
        </div>
        <div class="client__media">${media}</div>
      </section>`;
  }).join("");

  const STATO = { "online": "Online", "coming soon": "Coming Soon", "in corso": "In corso", "archiviato": "Archiviato" };
  const filmato = (video, poster) => `<video poster="${esc(poster)}" muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true">${fontiSito(video)}</video>`;
  /* il video sta sopra la schermata: se non parte, o con "riduci movimento", resta la schermata */
  const schermo = (img, video, alt) => `<img src="${esc(img)}" alt="${esc(alt)}" loading="lazy" decoding="async">${video && conVideo ? filmato(video, img) : ""}`;
  $("#listaSiti").innerHTML = SITI.map(s => `
    <article class="site tone" data-tone style="--bg:#0C0D12;--fg:#FFFFFF">
      <a class="site__view" href="${esc(s.link)}" target="_blank" rel="noopener" aria-label="Visita ${esc(s.titolo)}">
        <span class="site__desk">${schermo(s.img, s.video, "Schermata del sito " + s.titolo)}</span>
        ${s.mobile ? `<span class="site__phone">${schermo(s.mobile, s.videoMobile, "")}</span>` : ""}
      </a>
      <div class="site__info">
        <div>
          <h3 class="site__name">${esc(s.titolo)}</h3>
          <p class="site__meta">${esc(s.anno ? `${s.anno}, ${(STATO[s.stato] || s.stato).toLowerCase()}` : STATO[s.stato] || s.stato)}</p>
        </div>
        <div>
          <p class="lead">${esc(s.descrizione)}</p>
          <a class="btn" href="${esc(s.link)}" target="_blank" rel="noopener">Visita ${esc(s.url)}${icona("fuori")}</a>
        </div>
      </div>
    </article>`).join("");

  /* ---------- 2. misurare il carattere ----------
     larghezza(html, stile) dà una funzione: allargamento % → larghezza in em */
  const metro = document.createElement("span");
  metro.setAttribute("aria-hidden", "true");
  metro.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;font-size:200px;line-height:1;pointer-events:none";
  const larghezza = (html, stile) => {
    metro.innerHTML = html;
    metro.style.fontWeight = stile.fontWeight;
    metro.style.letterSpacing = parseFloat(stile.letterSpacing) / parseFloat(stile.fontSize) + "em";
    const punti = [];
    for (let i = 0; i <= 9; i++) {
      metro.style.fontStretch = 62 + 7 * i + "%";
      punti.push(metro.getBoundingClientRect().width / 200);
    }
    return s => {
      const x = clamp((s - 62) / 7, 0, 9), i = Math.min(8, Math.floor(x));
      return lerp(punti[i], punti[i + 1], x - i);
    };
  };

  /* ---------- 3. apertura: la striscia di lavori e il riquadro che cambia formato ----------
     t = formato (0 verticale, 1 orizzontale), p = quale copertina sta al centro */
  const palco = $("#palco"), riquadro = $("#riquadro"), misura = $("#misura"), nome = $("#nome"), sito = $("#sito");
  const parole = $$(".word", nome).map(el => ({ el })), tt = $(".word__t", nome);
  const bottoni = $$(".switch button"), vai = $("#vai");
  /* il selettore: una copia bianca sopra i due bottoni, ritagliata su quello attivo */
  const velo = document.createElement("span");
  velo.className = "switch__velo";
  velo.setAttribute("aria-hidden", "true");
  velo.innerHTML = bottoni.map(b => `<span>${b.innerHTML}</span>`).join("");
  bottoni[0].parentElement.append(velo);
  bottoni[0].parentElement.classList.add("switch--fluido");
  /* "Guarda i reel / siti": cambia solo l'ultima parola, scorrendo */
  vai.setAttribute("aria-label", "Guarda i reel");
  vai.firstElementChild.innerHTML = `Guarda i <span class="hero__parola"><b>reel</b><b>siti</b></span>`;
  const parola = $(".hero__parola", vai), [diReel, diSiti] = $$("b", parola);
  let larghi = { reel: 0, siti: 0, bReel: 0, bSiti: 0 };
  const ALTE = .735;                                   /* altezza delle lettere, in em */

  sito.innerHTML = `<img fetchpriority="low" src="${esc(APERTURA.sito)}" alt=""${calma ? ' decoding="async"' : ""} draggable="false">`;
  /* la prima sta nella cornice già all'apertura, le altre la seguono verso destra, in ordine;
     a sinistra si vedono le ultime dell'elenco */
  const giostra = APERTURA.reel;
  const copertine = [...giostra, ...giostra].map(({ img, video }, i) => {
    const el = document.createElement("div");
    el.className = "strip__item";
    /* prima le copertine che si vedono subito, poi le altre */
    const n = giostra.length, k = i % n, peso = k === 0 ? "high" : k > 3 && n - k > 2 ? "low" : "auto";
    el.innerHTML = `<img fetchpriority="${peso}" src="${esc(img)}" alt="" decoding="async" draggable="false">`;
    el.reel = video;
    el.fuori = true;
    el.addEventListener("click", () => { tocca(); metaP = Math.round(p + distanza(i) + scia()); verso(0); });
    $("#striscia").append(el);
    return el;
  });
  const N = copertine.length;
  /* scendendo, la striscia scorre di lato */
  const scia = () => (fermo.matches ? 0 : clamp(scrollY / innerHeight, 0, 1.2) * 1.1);
  const distanza = i => { const d = (((i - p - scia()) % N) + N) % N; return d > N / 2 ? d - N : d; };

  let t = 0, meta = 0, vel = 0, p = 0, metaP = 0, velP = 0;
  let giro = 0, prima = 0, box = null, presa = null, toccato = false, gesto = 0;
  const tocca = () => { toccato = true; gesto = performance.now(); };

  const prepara = () => {
    const lungo = el => el.getBoundingClientRect().width;
    /* il confine fra i due bottoni, portato sul pixel intero: da fermo il bordo è netto */
    const v = velo.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const confine = Math.round((v.left + lungo(bottoni[0])) * dpr) / dpr - v.left;
    larghi = { reel: lungo(diReel), siti: lungo(diSiti), bReel: confine, bSiti: v.width - confine };
    const L = palco.clientWidth, A = palco.clientHeight, V = document.documentElement.clientWidth;
    const riga = getComputedStyle(nome).flexDirection === "row";
    const spazio = .17, interlinea = riga ? 0 : 14, stacco = riga ? Math.max(18, A * .042) : 28;
    const corpi = s => riga
      ? parole.map(() => L / (parole[0].em(s) + parole[1].em(s) + spazio))
      : parole.map(w => L / w.em(s));
    const alto = s => (riga ? corpi(s)[0] * ALTE : corpi(s).reduce((n, c) => n + c * ALTE, interlinea));
    const resta = s => A - alto(s) - stacco;
    /* sugli schermi bassi il nome si stringe meno, così i lavori restano grandi */
    let stretto = 62;
    while (stretto < 125 && resta(stretto) < A * .5) stretto += 3;
    /* col nome stretto le barre delle due t di "Mariotti" si sfiorano e passerebbe un filo di sfondo:
       si chiude lo spazio che resta (cresce con la larghezza del carattere) e si sovrappongono appena */
    const unite = stretto < 90 ? -(.007 + (stretto - 62) * .00047) : 0;
    const h0 = resta(125), hs1 = resta(stretto), h1 = Math.min(hs1, L * 9 / 16);
    box = {
      V, corpi, stretto, hs0: h0, hs1, h0, h1, w0: h0 * 9 / 16, w1: h1 * 16 / 9,
      spinge: h1 > hs1 - 1,                            /* c'è posto: il riquadro spinge le altre ai lati */
      gap: clamp(L * .011, 8, 20), interlinea, unite, riga
    };
  };

  /* la freccia sulla maniglia: una forma sola che cambia senza stacchi.
     k segue il riquadro: 0 = punte in fuori (si allarga), 1 = punte in dentro (si torna ai reel).
     tira va da 0 a 1: col mouse sopra resta a 1, da sola fa due respiri e poi riposa. */
  const maniglia = $("#maniglia"), [sx, dx] = $$("path", maniglia);
  const RIPOSO = 1500, RESPIRO = 1700;
  let tira = 0, velT = 0, sopra = false, invita = false, giroF = 0, primaF = 0, daQuando = 0, sveglia = 0, palcoInVista = true;
  const freccia = () => {
    const k = clamp(t), f = n => +n.toFixed(2);
    const punta = lerp(3 - 4 * tira, 8.5 + 1.4 * tira, k), coda = lerp(17 - 4 * tira, 1.4 * tira, k);
    const ala = punta + lerp(5, -4.5, k), apre = lerp(5, 4.5, k);
    const lato = x => `M${f(x(coda))} 12H${f(x(punta))}M${f(x(ala))} ${f(12 - apre)}L${f(x(punta))} 12L${f(x(ala))} ${f(12 + apre)}`;
    sx.setAttribute("d", lato(x => x));
    dx.setAttribute("d", lato(x => 24 - x));
    maniglia.style.setProperty("--l", f(1 + tira * lerp(.3, -.16, k)));
    maniglia.style.setProperty("--k", f(k));
  };
  const respira = ora => {
    const dt = clamp((ora - primaF) / 1000, 0, .032);
    primaF = ora;
    const u = (ora - daQuando - RIPOSO) / RESPIRO, attiva = sopra || presa;
    const arrivo = attiva ? 1 : invita && u > 0 && u < 1 ? Math.sin(2 * Math.PI * u) ** 2 : 0;
    /* a passi piccoli: resta morbida anche se lo schermo va a pochi fotogrammi */
    for (let i = 0; i < 8; i++) {
      velT += ((arrivo - tira) * 190 - velT * 27) * dt / 8;
      tira += velT * dt / 8;
    }
    if (Math.abs(arrivo - tira) < .002 && Math.abs(velT) < .01 && (attiva || u <= 0 || u >= 1)) {
      tira = arrivo; velT = 0; giroF = 0;
      freccia();
      if (!attiva) { if (u >= 1) daQuando = ora; riposa(); }
      return;
    }
    freccia();
    giroF = requestAnimationFrame(respira);
  };
  const muoviFreccia = () => {
    if (fermo.matches || giroF) return;
    primaF = performance.now();
    giroF = requestAnimationFrame(respira);
  };
  /* fra un respiro e l'altro non lavora: si risveglia quando è ora */
  const riposa = () => {
    clearTimeout(sveglia);
    if (!invita || sopra || presa || !palcoInVista) return;
    sveglia = setTimeout(muoviFreccia, Math.max(0, daQuando + RIPOSO - performance.now()) + 20);
  };
  const passa = si => {
    if (sopra === si) return;
    sopra = si;
    if (!si) daQuando = performance.now();
    muoviFreccia();
  };
  riquadro.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") passa(true); });
  riquadro.addEventListener("pointerleave", () => passa(false));

  /* selettore e scritta seguono il riquadro, anche mentre lo si trascina */
  const comandi = () => {
    const k = clamp(t);
    velo.style.clipPath = `inset(-1px ${((1 - k) * (larghi.bSiti + 1) - 1).toFixed(2)}px -1px ${(k * (larghi.bReel + 1) - 1).toFixed(2)}px)`;
    parola.style.width = lerp(larghi.reel, larghi.siti, k) + "px";
    diReel.style.transform = `translateY(${(-100 * k).toFixed(2)}%)`;
    diSiti.style.transform = `translateY(${(100 - 100 * k).toFixed(2)}%)`;
    diReel.style.opacity = (1 - k).toFixed(3);
    diSiti.style.opacity = k.toFixed(3);
  };

  const disegna = () => {
    const s = clamp(lerp(125, box.stretto, t), 62, 125);
    const unite = box.unite * clamp(t);
    box.corpi(s).forEach((c, i) => {
      /* su due righe "Mariotti" recupera lo spazio tolto fra le t e arriva al margine come "Andrea" */
      if (i && !box.riga) c *= parole[i].em(s) / (parole[i].em(s) + unite);
      parole[i].el.style.fontStretch = s + "%";
      parole[i].el.style.fontSize = c + "px";
    });
    tt.style.letterSpacing = -.03 + unite + "em";

    const hs = lerp(box.hs0, box.hs1, t), ws = hs * 9 / 16;
    const h = lerp(box.h0, box.h1, t), w = lerp(box.w0, box.w1, t);
    const extra = box.spinge ? w - ws : 0;
    let cambiate = false;
    copertine.forEach((el, i) => {
      const d = distanza(i), larga = ws + Math.max(0, 1 - Math.abs(d)) * extra;
      const x = d * (ws + box.gap) + clamp(d, -1, 1) * extra / 2;
      const fuori = Math.abs(x) - larga / 2 > box.V / 2 + 4;
      el.style.visibility = fuori ? "hidden" : "";
      if (fuori !== el.fuori) { el.fuori = fuori; cambiate = true; }
      if (fuori) return;
      el.style.width = larga + "px";
      el.style.height = hs + "px";
      el.style.transform = `translate3d(${x - larga / 2}px,0,0)`;
      el.style.opacity = box.spinge ? "" : lerp(1, .5, clamp(t));
    });

    if (cambiate) rivedi();

    riquadro.style.width = w + "px";
    riquadro.style.height = h + "px";
    riquadro.style.transform = `translate3d(${-w / 2}px,${(hs - h) / 2}px,0)`;
    sito.style.opacity = clamp((t - .15) / .45);
    freccia();
    comandi();
    misura.textContent = t < .02 ? "9:16" : t > .98 ? "16:9" : `${Math.round(w)} × ${Math.round(h)}`;
  };

  /* i reel: la pagina si apre con le copertine, poi i video arrivano uno alla volta dal centro in fuori.
     Vanno solo quelli che si vedono; quelli lontani si tolgono di mezzo, così il sito resta leggero */
  const inCambio = () => calma && (presa || Math.abs(meta - t) > .002);   /* il riquadro sta passando da Reel a Siti o viceversa */
  /* un reel che finisce di prepararsi durante il cambio lo fa scattare: se è ancora a metà si toglie,
     e riparte a movimento finito. Si vedeva ancora la copertina, quindi a schermo non cambia niente */
  cambiando = inCambio;
  const rimanda = () => {
    const el = inCarico;
    if (!inCambio() || !el || !copertine.includes(el) || !el.film || el.film.readyState > 1) return;
    togli(el);
  };
  let riprova = 0;
  const rivedi = () => {
    if (!avviati || !box) return;
    const coperto = meta > .5, passo = lerp(box.hs0, box.hs1, clamp(t)) * 9 / 16 + box.gap, raggio = box.V / 2 / passo;
    const lista = copertine.map((el, i) => ({ el, d: distanza(i) }));
    let fermati = 0;
    for (const { el, d } of lista) {
      /* con "Siti" la copertina al centro sta sotto il sito: non serve che vada */
      el.vai = palcoInVista && !el.fuori && !(coperto && (!box.spinge || Math.abs(d) < .6));
      if (!el.film) continue;
      if (Math.abs(d) > raggio + 2.5) togli(el);
      else if (el.vai) el.film.play().catch(() => {});
      else if (palcoInVista || !calma) el.film.pause();
      else setTimeout(() => { if (el.film && !el.vai) el.film.pause(); }, 40 * fermati++);    /* uno alla volta */
    }
    if (inCarico || !palcoInVista || inCambio() || primaIlSito) return;
    const manca = quiete(true);
    if (manca > 0) { clearTimeout(riprova); riprova = setTimeout(rivedi, manca); return; }
    /* prima chi si vede, poi chi sta per entrare da destra */
    const via = lista.filter(({ el, d }) => el.reel && !el.film && (el.vai || (d > 0 && d < raggio + 1.5)))
      .sort((a, b) => b.el.vai - a.el.vai || Math.abs(a.d) - Math.abs(b.d))[0];
    if (via) carica(via.el);
  };
  dopo.push(rivedi);

  /* il video del sito si carica solo se chi guarda sceglie "Siti" */
  let scorre = null, primaIlSito = false;              /* con "calma" i reel ai lati aspettano che il sito sia partito */
  const proietta = () => {
    const si = meta > .5 && toccato && palcoInVista;
    if (si && !scorre && APERTURA.video && conVideo && !inCambio()) {
      sito.insertAdjacentHTML("beforeend", filmato(APERTURA.video, APERTURA.sito));
      scorre = sito.lastElementChild;
      scorre.muted = true;
      if (calma) {
        primaIlSito = true;
        const via = () => { if (primaIlSito) { primaIlSito = false; rivedi(); } };
        scorre.addEventListener("playing", via, { once: true });
        setTimeout(via, 5000);
      }
    }
    if (!si) primaIlSito = false;
    if (!scorre) return;
    if (si) scorre.play().catch(() => {});
    else scorre.pause();
  };
  /* con "calma" i reel della hero si fermano già quando ne resta in vista un quarto: subito dopo entra la prima sezione */
  new IntersectionObserver(voci => { const v = voci[voci.length - 1]; palcoInVista = calma ? v.intersectionRatio > .25 : v.isIntersecting; $("#home").classList.toggle("hero--lontana", !palcoInVista); proietta(); rivedi(); riposa(); }, { threshold: [0, .25] }).observe(palco);

  const stato = () => {
    const siti = meta > .5;
    riquadro.classList.toggle("frame--sito", siti);
    proietta();
    rivedi();
    bottoni.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.t === "1") === siti)));
    vai.href = siti ? "#siti" : "#reel";
    vai.setAttribute("aria-label", siti ? "Guarda i siti" : "Guarda i reel");
  };

  const molla = ora => {
    const dt = Math.min(.032, (ora - prima) / 1000 || .016);
    prima = ora;
    if (!presa) { vel += ((meta - t) * 130 - vel * 19) * dt; t += vel * dt; }
    velP += ((metaP - p) * 70 - velP * 15) * dt; p += velP * dt;
    const arrivati = Math.abs(meta - t) < .0008 && Math.abs(vel) < .004 && Math.abs(metaP - p) < .0008 && Math.abs(velP) < .004;
    if (arrivati) {
      t = meta; p = metaP; vel = velP = 0; giro = 0;
      disegna();
      if (calma) { proietta(); rivedi(); }              /* quello che aspettava la fine del movimento */
      return;
    }
    disegna();
    giro = requestAnimationFrame(molla);
  };
  const parti = () => {
    if (fermo.matches) { t = meta; p = metaP; vel = velP = 0; disegna(); return; }
    if (!giro) { prima = performance.now(); giro = requestAnimationFrame(molla); }
  };
  const verso = n => { meta = n; rimanda(); stato(); parti(); };

  bottoni.forEach(b => b.addEventListener("click", () => { tocca(); verso(+b.dataset.t); }));
  /* la schermata del sito, già scaricata, si prepara quando il mouse si avvicina: così non rallenta il cambio */
  if (calma) [riquadro, bottoni[0].parentElement].forEach(el => el.addEventListener("pointerenter", () => { sito.firstElementChild.decode().catch(() => {}); }));

  riquadro.addEventListener("pointerdown", e => {
    /* sui reel risponde solo la freccia; col sito aperto tutto il riquadro, per tornare indietro */
    if (e.button || (meta < .5 && !maniglia.contains(e.target))) return;
    tocca();
    cancelAnimationFrame(giro); giro = 0; vel = velP = 0; p = metaP;
    const r = riquadro.getBoundingClientRect();
    presa = { x: e.clientX, t, lato: e.clientX < r.left + r.width / 2 ? -1 : 1, mosso: false };
    riquadro.setPointerCapture(e.pointerId);
    rimanda();
    muoviFreccia();
  });
  riquadro.addEventListener("pointermove", e => {
    if (!presa) return;
    const dx = e.clientX - presa.x;
    if (Math.abs(dx) > 4) presa.mosso = true;
    t = clamp(presa.t + dx * presa.lato * 2 / (box.w1 - box.w0), -.04, 1.04);
    disegna();
  });
  const lascia = () => {
    if (!presa) return;
    const { mosso, t: da } = presa;
    presa = null;
    daQuando = performance.now();
    muoviFreccia();
    tocca();
    /* un tocco secco cambia formato, un trascinamento va al più vicino nella direzione del gesto */
    verso(mosso ? (t > da ? (t > .3 ? 1 : 0) : (t < .7 ? 0 : 1)) : (meta > .5 ? 0 : 1));
  };
  riquadro.addEventListener("pointerup", lascia);
  riquadro.addEventListener("pointercancel", lascia);

  /* ---------- 4. parole larghe quanto la pagina ---------- */
  const adatti = $$("[data-fit]").map(el => {
    const html = el.innerHTML.trim();
    el.innerHTML = `<span>${html}</span>`;
    return { el, span: el.firstChild, html, da: +el.dataset.from, a: +el.dataset.to, piccolo: +el.dataset.small || 0, bordi: (el.dataset.bordi || "0 0").split(" ").map(Number) };
  });
  /* i nomi dei clienti riempiono la loro colonna, anche se domani ne aggiungi uno più lungo */
  const tablet = matchMedia("(max-width:1000px)");
  const nomi = $$(".client__name").map(el => ({ el, righe: el.textContent.split("\n") }));
  /* ogni lettera ha un po' di vuoto ai lati, e nei titoli grandi si vede: qui quanto, in em.
     Così i nomi partono a filo con i testi e, sul telefono, finiscono a filo col margine destro */
  const vuotoSx = r => /^[CGOQ]/.test(r) ? .031 : /^[AJTVWXY]/.test(r) ? 0 : .046;
  const vuotoDx = r => /[vwyTVWY]$/.test(r) ? .025 : /B$/.test(r) ? .011 : 0;
  const adatta = () => {
    for (const n of nomi) {
      const L = n.el.parentElement.clientWidth, stretto = innerWidth <= 700;
      const inRiga = !n.el.closest(".client--parete") && !tablet.matches;       /* da PC il nome sta su una riga, accanto al testo */
      const colonna = inRiga ? n.el.clientWidth * .94 : stretto ? L : L * .46;
      n.el.style.fontSize = Math.min(colonna / (inRiga ? n.emRiga : n.em), innerWidth * (stretto ? .34 : .16)) + "px";
    }
    for (const f of adatti) {
      const L = f.el.clientWidth;
      f.L = L;
      f.fine = f.piccolo && L < 720 ? f.piccolo : f.a;
      f.inizio = f.da === f.a ? f.fine : f.da;
      f.el.style.height = L / f.em(f.fine) * .7 + "px";
      if (colDito) f.el.style.setProperty("--da", (f.em(f.fine) / f.em(f.inizio)).toFixed(4));
    }
  };
  const scorri = () => {
    for (const f of adatti) {
      if (f.fatto && colDito) continue;
      const y = f.el.getBoundingClientRect().bottom;
      if (f.fatto && (y < -200 || y > innerHeight + 400)) continue;
      const p = fermo.matches || colDito ? 1 : clamp((innerHeight * 1.02 - y) / (innerHeight * .5));
      const s = lerp(f.inizio, f.fine, 1 - (1 - p) ** 2);
      f.span.style.fontStretch = s + "%";
      f.span.style.fontSize = f.L / f.em(s) + "px";
      f.fatto = true;
    }
  };

  if (colDito && !fermo.matches) {
    const occhio = new IntersectionObserver(voci => voci.forEach(v => {
      if (!v.isIntersecting) return;
      occhio.unobserve(v.target);
      v.target.classList.add("visto");
    }), { rootMargin: "0px 0px -14% 0px", threshold: .9 });
    adatti.forEach(f => { f.el.classList.add("fit--dito"); occhio.observe(f.el); });
  }

  /* ---------- 5. la barra prende il colore della sezione ---------- */
  const barra = $("#nav"), toni = $$("[data-tone]"), tema = $('meta[name="theme-color"]');
  let ultimaY = scrollY, tono = null;
  const colora = () => {
    let ora = toni[0];
    for (const s of toni) if (s.getBoundingClientRect().top <= barra.offsetHeight / 2) ora = s;
    if (ora !== tono) {
      tono = ora;
      let bg = ora.style.getPropertyValue("--bg");
      let fg = ora.style.getPropertyValue("--fg");
      barra.style.setProperty("--bg", bg);
      barra.style.setProperty("--fg", fg);
      tema.content = bg;
    }
    const y = scrollY;
    if (Math.abs(y - ultimaY) > 6) {
      barra.classList.toggle("is-away", y > ultimaY && y > innerHeight * .5);
      ultimaY = y;
    }
  };

  let inCoda = false;
  addEventListener("scroll", () => {
    if (inCoda) return;
    inCoda = true;
    requestAnimationFrame(() => { inCoda = false; scorri(); colora(); muovi(); });
  }, { passive: true });

  /* ---------- 6. menu, mail, copia ---------- */
  const menu = $("#menu");
  $("#apriMenu").addEventListener("click", () => menu.showModal());
  $("#chiudiMenu").addEventListener("click", () => menu.close());
  $$("a", menu).forEach(a => a.addEventListener("click", () => menu.close()));

  const POSTA = "andrea.mariotticn@icloud.com";
  const copia = $("#copia"), testoCopia = copia.textContent;
  copia.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(POSTA); copia.textContent = "Indirizzo copiato"; }
    catch { copia.textContent = POSTA; }
    setTimeout(() => { copia.textContent = testoCopia; }, 2200);
  });

  $$("[data-anno]").forEach(n => { n.textContent = new Date().getFullYear(); });

  /* ---------- 7. animazioni allo scorrimento ----------
     Chi ha chiesto meno movimento sul dispositivo vede tutto fermo e già al suo posto. */
  if (!fermo.matches) document.documentElement.classList.add("anima");
  $$(".chapter__text > *, .client__text, .site__info > *, .contact__links, .about__title").forEach(el => el.classList.add("entra"));
  $$(".client__media, .offer ul").forEach(g => $$(".cover, li", g).forEach((el, i) => el.style.setProperty("--i", i % 6)));
  $$(".wall").forEach(r => $$(".cover", r).forEach((el, i) => el.style.setProperty("--i", i)));

  const conta = el => {
    const [, n, dopo] = el.textContent.match(/^(\d+)(.*)$/) || [];
    if (!n || fermo.matches) return;
    const via = performance.now(), durata = 500 + Math.min(900, n * 60);
    (function passo(ora) {
      const q = clamp((ora - via) / durata);
      el.textContent = Math.round(n * (1 - (1 - q) ** 3)) + dopo;
      if (q < 1) requestAnimationFrame(passo);
    })(via);
  };
  let attesa = $$(".entra, .client__name, .client__media, .wall, .offer__v, .offer__h, .stats, .tools");

  /* la presentazione si accende parola per parola */
  const presentazione = $("#presentazione");
  presentazione.innerHTML = presentazione.textContent.trim().split(/\s+/).map(w => `<span>${esc(w)}</span>`).join(" ");
  const accese = $$("span", presentazione);

  /* "IA generativa" passa dal carattere stretto a quello largo, lettera per lettera */
  const misto = $("#misto"), lettere = [...misto.textContent];
  misto.innerHTML = `<span class="sr">${esc(misto.textContent)}</span><span aria-hidden="true">${lettere.map((l, i) => {
    const k = i / (lettere.length - 1);
    return `<i style="--largo:${Math.round(lerp(62, 125, k))}%;--k:${k.toFixed(2)}">${l === " " ? "&nbsp;" : esc(l)}</i>`;
  }).join("")}</span>`;

  /* il ritratto: col mouse segue lo scorrimento, col dito sale una volta sola quando si vede */
  const ritratto = $("#ritratto");
  if (colDito && !fermo.matches) {
    ritratto.classList.add("portrait--dito");
    new IntersectionObserver((voci, occhio) => {
      if (!voci.some(v => v.isIntersecting)) return;
      occhio.disconnect();
      const sali = () => ritratto.classList.add("visto");
      $("img", ritratto).decode().then(sali, sali);    /* prima la foto è pronta, poi si muove */
    }, { threshold: .3 }).observe(ritratto);
  }

  /* il riquadro verde gira in continuazione: quadrato grande, orizzontale, quadrato piccolo e di nuovo grande.
     Le tappe si calcolano una volta, poi il movimento lo porta avanti il browser: niente lavoro a ogni fotogramma.
     Devono essere poche, ed esistere solo mentre la foto si vede: Safari le ripassa tutte a ogni fotogramma
     della pagina, anche da ferme, e con centinaia di tappe andavano a scatti pure i titoli */
  if (!fermo.matches && ritratto.animate) {
    const PAUSA = .8, CAMBIO = 1.7, TRATTI = 8;
    const cornice = $(".portrait__box", ritratto);
    cornice.innerHTML = `<div class="gioco" aria-hidden="true"><i class="gioco__bordo"></i><i class="gioco__verde"></i></div>`;
    ritratto.insertAdjacentHTML("beforeend", `<div class="portrait__taglio" aria-hidden="true"><i></i><i></i></div>
      <div class="portrait__sopra" aria-hidden="true"><div class="gioco"><u></u><u></u><b></b><b></b><b></b><b></b></div></div>`);
    ritratto.classList.add("portrait--gioco");
    const [bordo, verde] = $$("i", cornice), angoli = $$(".gioco b", ritratto), lati = $$(".gioco u", ritratto);
    const taglio = $(".portrait__taglio", ritratto), fasce = $$("i", taglio), foto = $("img", ritratto);
    /* da 0 a 1 con partenza morbida e un piccolo rimbalzo all'arrivo: otto tratti, con la velocità in ogni punto */
    const molleggio = ritardo => {
      const punti = [], fini = 100, dt = CAMBIO / TRATTI / fini;
      let x = 0, v = 0;
      for (let n = 0; n <= TRATTI * fini; n++) {
        if (n % fini === 0) punti.push({ t: n * dt, x, v });
        const a = clamp((n * dt - ritardo) / .35), arrivo = a * a * (3 - 2 * a);
        v += ((arrivo - x) * 58 - v * 9.9) * dt;
        x += v * dt;
      }
      Object.assign(punti[TRATTI], { x: 1, v: 0 });
      return punti;
    };
    /* la curva fra due punti: li attraversa con la velocità giusta, quindi non si vedono spigoli */
    const curva = (p, q) => {
      const dx = q.x - p.x, h = (q.t - p.t) / 3;
      return Math.abs(dx) < .002 ? "linear" : `cubic-bezier(.3333,${(p.v * h / dx).toFixed(4)},.6667,${(1 - q.v * h / dx).toFixed(4)})`;
    };
    /* larghezza e altezza partono con un filo di ritardo l'una dall'altra: sono due movimenti separati */
    const perLargo = molleggio(0), perAlto = molleggio(.07);
    let corse = [], attivo = false, crea = () => [];
    const monta = () => {
      const { width: L, height: A, right } = ritratto.getBoundingClientRect();
      if (!L) return;
      const largo = Math.min(L * 1.08, L + 2 * Math.max(0, innerWidth - right - 12)), lato = Math.min(largo, A);
      /* d = quanto rientra ogni lato, su = quanto scende il bordo alto; numeri interi, così da fermo i bordi sono netti */
      const formato = (w, h, c = 0) => ({ d: Math.round((L - w) / 2), su: Math.round(A - h), c });   /* c = foto ritagliata ai lati */
      const grande = formato(lato, lato), orizzontale = formato(largo, largo * 9 / 16), piccolo = formato(lato * .76, lato * .76, 1);
      /* le fasce partono fuori dalla foto e dal riquadro, e arrivano sotto i lati neri */
      const fuori = Math.ceil(Math.max(foto.offsetWidth, largo + 6) / 2) + 2, fascia = piccolo.d - 2 - L / 2 + fuori;
      taglio.style.left = taglio.style.right = L / 2 - fuori + "px";
      fasce.forEach(f => { f.style.width = fascia + "px"; });

      const giro = [grande, orizzontale, piccolo, grande], passo = PAUSA + CAMBIO, durata = (giro.length - 1) * passo;
      const tappe = (molla, proprieta, valore) => {
        const punti = [], metti = q => Object.fromEntries([veste(proprieta, valore(q))]);
        giro.slice(1).forEach((a, i) => {
          const da = giro[i], inizio = i * passo;
          punti.push({ offset: inizio / durata, ...metti(da) });
          if (valore(da) === valore(a)) return;
          for (let n = 0; n < TRATTI; n++) {
            const k = molla[n].x, ora = { d: lerp(da.d, a.d, k), su: lerp(da.su, a.su, k), c: lerp(da.c, a.c, k) };
            punti.push({ offset: (inizio + PAUSA + molla[n].t) / durata, ...metti(ora), easing: curva(molla[n], molla[n + 1]) });
          }
        });
        return [...punti, { offset: 1, ...metti(giro[giro.length - 1]) }];
      };
      const px = n => n.toFixed(2) + "px";
      /* in Safari la stessa tappa si scrive su una variabile: --moto-x per "scale" e "translate", --moto-y per "transform" */
      const veste = (p, v) => !safari ? [p, v] : p === "transform" ? ["--moto-y", v] : ["--moto-x", `${p}X(${v.split(" ")[0]})`];
      const largoX = m => q => `${((L - 2 * q.d + m) / (L + m)).toFixed(5)} 1`;
      const altoY = m => q => `scaleY(${((A - q.su + m) / (A + m)).toFixed(5)})`;
      const lungoX = x => q => `${px(x * q.d)} 0px`;
      const lungoY = q => `translateY(${px(q.su)})`;
      const chiudi = x => q => `translateX(${px(x * (1 - q.c) * fascia)})`;
      const pezzi = [
        [bordo, perLargo, "scale", largoX(6)], [bordo, perAlto, "transform", altoY(6)],
        [verde, perLargo, "scale", largoX(-2)], [verde, perAlto, "transform", altoY(-2)],
        ...angoli.map((el, i) => [el, perLargo, "translate", lungoX(i % 2 ? -1 : 1)]),
        ...angoli.slice(0, 2).map(el => [el, perAlto, "transform", lungoY]),
        ...fasce.map((el, i) => [el, perLargo, "transform", chiudi(i ? 1 : -1)]),
        ...lati.map((el, i) => [el, perLargo, "translate", lungoX(i ? -1 : 1)]),
        ...lati.map(el => [el, perAlto, "transform", altoY(6)])
      ];
      /* i lati neri compaiono mentre le fasce si chiudono, e spariscono mentre si riaprono */
      const quando = (i, k) => {
        const n = perLargo.findIndex(q => q.x >= k), p = perLargo[n - 1], q = perLargo[n];
        return (i * passo + PAUSA + lerp(p.t, q.t, (k - p.x) / (q.x - p.x))) / durata;
      };
      const davanti = [[0, 0], [quando(1, .35), 0], [quando(1, .85), 1], [quando(2, .15), 1], [quando(2, .65), 0], [1, 0]]
        .map(([offset, luce]) => ({ offset, [safari ? "--luce" : "opacity"]: luce }));

      /* da fermo sta sul quadrato grande, senza nessuna animazione in piedi */
      pezzi.forEach(([el, , proprieta, valore]) => { el.style.setProperty(...veste(proprieta, valore(grande))); });
      const tempi = { duration: durata * 1000, iterations: Infinity };
      crea = () => [
        ...pezzi.map(([el, molla, proprieta, valore]) => el.animate(tappe(molla, proprieta, valore), tempi)),
        ...lati.map(el => el.animate(davanti, tempi))
      ];
      if (!attivo) return;
      const ora = corse[0] ? corse[0].currentTime : 0;
      corse.forEach(c => c.cancel());
      corse = crea();
      corse.forEach(c => { c.currentTime = ora; });
    };
    new ResizeObserver(monta).observe(ritratto);
    /* parte quando il ritratto si vede quasi tutto; quando esce, le animazioni si tolgono */
    new IntersectionObserver(voci => {
      const v = voci[voci.length - 1], si = v.isIntersecting && (attivo || v.intersectionRatio >= .6);
      if (si === attivo) return;
      attivo = si;
      corse.forEach(c => c.cancel());
      corse = si ? crea() : [];
    }, { threshold: [0, .6] }).observe(ritratto);
  }

  /* le copertine arrivano con anticipo, una alla volta e mai mentre entra qualcosa:
     caricate all'ultimo, si aprirebbero proprio insieme al testo */
  if (calma && conVideo) {
    const presto = async () => {
      for (const img of $$(".cover__foto img")) {
        while (entrata + 1200 > performance.now()) await new Promise(ok => setTimeout(ok, 120));
        img.loading = "eager";
        await img.decode().catch(() => {});
      }
    };
    document.readyState === "complete" ? presto() : addEventListener("load", presto, { once: true });
  }

  /* nelle sezioni vanno i reel che si vedono; quelli rimasti lontani si tolgono */
  if (conVideo) {
    const reel = $$(".cover__foto[data-reel]");
    /* con "calma" aspettano che testi e copertine siano entrati, e fra uno e l'altro si lascia respirare
       la pagina. Intanto si vede la copertina */
    let finito = -1e4, attende = 0;
    const prossimo = () => {
      clearTimeout(attende);
      const el = !inCarico && reel.find(x => x.vai && !x.film);
      if (!el) return;
      const manca = calma ? Math.max(quiete(true), finito + 120 - performance.now()) : 0;
      if (manca > 0) attende = setTimeout(prossimo, manca);
      else carica(el);
    };
    dopo.push(() => { finito = performance.now(); prossimo(); });
    const guarda = (margine, fai) => {
      const occhio = new IntersectionObserver(voci => { voci.forEach(v => fai(v.target.firstElementChild, v.isIntersecting)); if (avviati) prossimo(); }, { rootMargin: margine });
      reel.forEach(el => occhio.observe(el.parentElement));
    };
    reel.forEach(el => { el.reel = el.dataset.reel; });
    guarda("8% 0px", (el, si) => {
      el.vai = si;
      if (!el.film) return;
      if (si) el.film.play().catch(() => {});
      else poi(el, () => { if (el.film && !el.vai) el.film.pause(); });
    });
    guarda("150% 0px", (el, si) => {
      el.lontano = !si;
      if (!si && el.film) poi(el, () => { if (el.film && el.lontano) togli(el); });
    });
  }

  /* i post a più immagini: scorrono da soli, uno alla volta, finché non si usano le freccette */
  const post = $$("[data-post]").map(el => ({
    el, c: CONTENUTI[el.dataset.post], pista: $(".pista", el), passi: $$(".passi i", el), frecce: $$(".frecce button", el),
    ora: 0, ultima: 0, vista: false, pronta: false, aMano: false
  }));
  if (post.length) {
    /* le altre immagini arrivano quando la sezione si avvicina. In fondo c'è di nuovo la prima: il giro prosegue senza tornare indietro */
    const procura = s => (s.chieste ??= (async () => {
      const altre = [...s.c.slide, s.c.img].map(src => Object.assign(new Image(), { alt: "", decoding: "async", src }));
      try { await Promise.all(altre.map(i => i.decode())); } catch { return; }      /* se ne manca una resta la copertina */
      await new Promise(ok => poi(s, ok));
      s.pista.append(...altre);
      s.pronta = true;
    })());
    /* a = dove arrivare; la posizione dopo l'ultima è la copia della prima */
    const vai = (s, a, tempi) => {
      const da = new DOMMatrix(getComputedStyle(s.pista).transform).m41 / s.pista.offsetWidth;   /* anche a metà di un passo */
      s.ora = a % s.passi.length;
      s.pista.getAnimations().forEach(x => x.cancel());
      const sposta = x => safari ? { "--sx": x + "%" } : { transform: `translateX(${x}%)` };
      Object.entries(sposta(-100 * s.ora)).forEach(([p, v]) => s.pista.style.setProperty(p, v));
      if (!fermo.matches) s.pista.animate([sposta(100 * da), sposta(-100 * a)], tempi);
      s.passi.forEach((p, i) => p.classList.toggle("ora", i === s.ora));
      const via = [s.ora === 0, s.ora === s.passi.length - 1];
      s.frecce.forEach((f, i) => {
        if (via[i] && document.activeElement === f) s.frecce[1 - i].focus({ preventScroll: true });
        f.classList.toggle("via", via[i]);
      });
    };
    post.forEach(s => s.frecce.forEach((f, i) => f.addEventListener("click", async () => {
      s.aMano = true;
      await procura(s);
      const a = s.ora + (i ? 1 : -1);
      if (!s.pronta || a < 0 || a >= s.passi.length) return;
      vai(s, a, { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
      $(".sr", s.el).textContent = `Immagine ${a + 1} di ${s.passi.length}`;
    })));
    const guarda = (opzioni, fai) => {
      const occhio = new IntersectionObserver(voci => voci.forEach(v => fai(post.find(s => s.el === v.target), v.isIntersecting)), opzioni);
      post.forEach(s => occhio.observe(s.el));
    };
    if (!navigator.connection?.saveData) guarda({ rootMargin: "100% 0px" }, (s, si) => { if (si) procura(s); });
    if (conVideo) {
      guarda({ threshold: .6 }, (s, si) => { s.vista = si; s.ultima = Math.max(s.ultima, performance.now() - 1500); });
      setInterval(() => {
        const ora = performance.now();
        const s = !document.hidden && post.filter(x => x.vista && x.pronta && !x.aMano && ora - x.ultima > 2900).sort((x, y) => x.ultima - y.ultima)[0];
        if (!s) return;
        s.ultima = ora;
        vai(s, s.ora + 1, { duration: 950, easing: "cubic-bezier(.65,0,.15,1)" });
      }, 1000);
    }
  }

  /* lo scroll dei siti è un video che gira da solo, in continuo: si riposa solo quando non si vede */
  $$(".site__view").forEach(vista => {
    const video = $$("video", vista);
    if (!video.length) return;
    let inVista = false, pari = false;
    video.forEach(v => {
      v.muted = true;
      v.addEventListener("playing", () => {
        if (!inVista) return v.pause();
        if (pari || video.some(x => x.paused || x.readyState < 3)) return;
        pari = true;                                   /* computer e telefono partono insieme */
        const via = Math.min(...video.map(x => x.currentTime));
        video.forEach(x => { if (x.currentTime - via > .1) x.currentTime = via; });
      });
    });
    new IntersectionObserver(voci => {
      inVista = voci[voci.length - 1].isIntersecting;
      poi(vista, () => video.forEach(v => (inVista ? v.play().catch(() => {}) : v.pause())));
    }, { rootMargin: "200px 0px" }).observe(vista);
  });

  const muovi = () => {
    const H = innerHeight;
    if (box && !giro && scrollY < H * 1.3) disegna();

    attesa = attesa.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top > H * .86) return true;
      el.classList.add("visto");
      entrata = performance.now();
      if (calma && inCarico?.film?.readyState <= 1) togli(inCarico);     /* finirebbe di prepararsi proprio adesso: riparte dopo */
      if (el.classList.contains("stats")) $$("dd", el).forEach(conta);
      return false;
    });
    if (fermo.matches) return;

    let r = presentazione.getBoundingClientRect();
    if (r.top < H && r.bottom > -H) {
      const q = clamp((H * .88 - r.top) / (r.height + H * .22)) * (accese.length + 5);
      accese.forEach((s, i) => { s.style.opacity = lerp(.16, 1, clamp((q - i) / 5)); });
    }
    if (colDito) return;
    r = ritratto.getBoundingClientRect();
    if (r.top < H * 1.2 && r.bottom > -H) ritratto.style.setProperty("--q", 1 - (1 - clamp((H * .98 - r.top) / (H * .62))) ** 2);
  };

  /* ---------- 8. avvio, quando il carattere è pronto ---------- */
  const tutto = () => { prepara(); disegna(); adatta(); adatti.forEach(f => { f.fatto = false; }); scorri(); colora(); muovi(); };
  const rimisura = () => {
    document.body.append(metro);
    parole.forEach(p => { p.em = larghezza(esc(p.el.textContent), getComputedStyle(p.el)); });
    adatti.forEach(f => {
      const em = larghezza(f.html, getComputedStyle(f.span));
      /* data-bordi: il vuoto ai lati della prima e dell'ultima lettera, in em. Tolto quello, il titolo tocca i due margini */
      f.em = s => em(s) - f.bordi[0] - f.bordi[1];
      f.span.style.left = -f.bordi[0] + "em";
    });
    nomi.forEach(n => {
      const { letterSpacing, fontSize } = getComputedStyle(n.el);
      const em = r => larghezza(esc(r), { fontWeight: 800, letterSpacing, fontSize })(62);
      n.em = Math.max(...n.righe.map(r => em(r) - vuotoSx(r) + vuotoDx(r)));
      n.emRiga = em(n.righe.join(" "));
      n.el.style.cssText += `position:relative;left:${-Math.min(...n.righe.map(vuotoSx))}em`;
    });
    metro.remove();
    tutto();
  };
  const avvia = () => {
    rimisura();
    /* se il carattere arriva dopo la prima misura, si rifanno i conti */
    document.fonts.addEventListener("loadingdone", rimisura);
    document.fonts.ready.then(rimisura);
    addEventListener("load", rimisura);
    let w = 0;
    new ResizeObserver(([e]) => { if (e.contentRect.width !== w || !presa) { w = e.contentRect.width; tutto(); } }).observe(palco);
    /* il sito si apre solo da "Siti" o dalla freccia: all'arrivo scorrono i reel e la freccia invita */
    setTimeout(() => { invita = true; riposa(); }, 2400);
    /* le copertine avanzano da sole, anche col mouse sopra e anche ai lati del sito.
       Dopo un clic o un trascinamento aspettano qualche secondo e ripartono */
    setInterval(() => {
      const ora = performance.now();
      if (ora < 2200 || (toccato && ora - gesto < 3500)) return;
      if (presa || fermo.matches || document.hidden || scrollY > innerHeight * .3) return;
      if (Math.abs(meta - t) > .01 || (meta && !box?.spinge)) return;
      metaP = Math.round(metaP) + 1;
      parti();
    }, 2200);
  };
  rimisura();                                         /* subito, col carattere di riserva se serve */
  document.fonts.load('800 40px "Archivo"').then(avvia, avvia);
})();
