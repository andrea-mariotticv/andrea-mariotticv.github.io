/* =========================================================
   DATI DEL SITO: questo è l'unico file da modificare
   per aggiungere o togliere lavori. Il resto si aggiorna da solo.
   ========================================================= */


/* ---------------------------------------------------------
   0) APERTURA: cosa scorre nella prima schermata
   ---------------------------------------------------------
   reel : copertine verticali, dalla più importante. La prima è già nella cornice bianca
          all'apertura, le altre la seguono verso destra, in ordine. Mettine almeno 7.
          img = copertina, video = il reel intero, senza audio ("" per lasciare la copertina)
   sito : la schermata che compare quando il riquadro diventa orizzontale
   video: lo scroll del sito, parte quando chi guarda sceglie "Siti"
--------------------------------------------------------- */
const APERTURA = {
  reel: [
    { img: "assets/img/reel/fina-trailer.webp", video: "assets/video/reel/fina-trailer.mp4" },
    { img: "assets/img/reel/scrittura.webp", video: "assets/video/reel/scrittura.mp4" },
    { img: "assets/img/reel/trailer-evento.webp", video: "assets/video/reel/trailer-evento.mp4" },
    { img: "assets/img/reel/fina-pedersoli.webp", video: "assets/video/reel/fina-pedersoli.mp4" },
    { img: "assets/img/reel/recitazione.webp", video: "assets/video/reel/recitazione.mp4" },
    { img: "assets/img/reel/ftc-cosa-pensi.webp", video: "assets/video/reel/ftc-cosa-pensi.mp4" },
    { img: "assets/img/reel/fina-sparring.webp", video: "assets/video/reel/fina-sparring.mp4" },
    { img: "assets/img/reel/cortometraggio.webp", video: "assets/video/reel/cortometraggio.mp4" },
    { img: "assets/img/reel/robot.webp", video: "assets/video/reel/robot.mp4" },
    { img: "assets/img/reel/fina-tecnica.webp", video: "assets/video/reel/fina-tecnica.mp4" },
    { img: "assets/img/reel/ftc-voci-squadre.webp", video: "assets/video/reel/ftc-voci-squadre.mp4" },
    { img: "assets/img/reel/fina-specchio.webp", video: "assets/video/reel/fina-specchio.mp4" }
  ],
  sito: "assets/img/web/12100-sito-desktop.webp",
  video: "assets/video/12100-desktop.mp4"
};


/* ---------------------------------------------------------
   1) CLIENTI: una sezione a tutta pagina per ciascuno
   ---------------------------------------------------------
   nome    : deve essere identico al campo "cliente" dei contenuti qui sotto
   titolo  : il nome scritto in grande ("\n" manda a capo su tablet e telefono)
   sfondo  : colore della sezione
   testo   : colore dei testi sopra lo sfondo
   layout  : da PC l'ordine è sempre lo stesso: nome e testo in alto, contenuti sotto a tutta larghezza.
             "mosaico" → una riga; su tablet il primo è grande e gli altri accanto (ideale con 5)
             "fila"    → una riga anche su tablet (ideale con 3 o 4)
             "parete"  → due righe: reel sopra e post sotto (da 6 in su)
--------------------------------------------------------- */
const CLIENTI = [
  {
    nome: "Francesco Fina",
    titolo: "Francesco\nFina",
    descrizione: "Per diversi mesi ho ideato, scritto e montato reel dedicati alla vita di un fighter: dai trailer cinematografici allo sparring, fino alla spiegazione della tecnica passo per passo.",
    sfondo: "#FFD91A",
    testo: "#0C0D12",
    layout: "mosaico"
  },
  {
    nome: "Ass. CineLAB",
    titolo: "CineLAB",
    descrizione: "Stage universitario presso l’associazione CineLAB di Torino. Ho contribuito all’ideazione e alla pianificazione del calendario editoriale per la strategia di comunicazione dell’associazione. Ho inoltre collaborato alla scrittura, alle riprese e al montaggio di quattro reel dedicati alla scrittura, alla recitazione, al cortometraggio e al laboratorio «Scrivere con il corpo».",
    sfondo: "#D92B16",
    testo: "#FFFFFF",
    layout: "fila"
  },
  {
    nome: "FTC Italy",
    titolo: "FTC Italy",
    descrizione: "Per 7 mesi ho ricoperto il ruolo di Social Media Manager per FIRST Tech Challenge Italia, occupandomi della strategia di comunicazione e della gestione dei contenuti social. Ho ideato, scritto, girato e montato diversi video, oltre a progettare grafiche e caroselli per i social.",
    sfondo: "#06414C",
    testo: "#FFFFFF",
    layout: "parete"
  }
];


/* ---------------------------------------------------------
   2) CONTENUTI SOCIAL: reel e post
   ---------------------------------------------------------
   cliente    : a quale cliente appartiene (vedi sopra)
   formato    : "reel" (verticale 9:16) | "post" (4:5)
   img        : copertina, es. "assets/img/reel/nome.webp"
                misura consigliata: 1080x1920 i reel, 1080x1350 i post
   video      : il reel intero, senza audio, es. "assets/video/reel/nome.mp4"
                (togli la riga se non c'è: resta la copertina). Se accanto metti
                nome.av1.mp4, i browser che lo leggono usano quello, più leggero
   slide      : solo per i post con più immagini: quelle dopo la copertina, in ordine, larghe 656.
                Nella scheda compaiono le freccette per passare da una all'altra
   link       : indirizzo su Instagram. Si apre solo dai reel: i post si guardano qui
   priorita   : 1 = il più importante. Decide solo l'ordine nella sezione, da PC e negli
                slider da telefono; a parità di numero vale l'ordine di questa lista
--------------------------------------------------------- */
const CONTENUTI = [
  {
    titolo: "Trailer di un film? No, la mia vita da fighter",
    cliente: "Francesco Fina",
    categoria: "reel",
    priorita: 1,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-trailer.webp",
    video: "assets/video/reel/fina-trailer.mp4",
    link: "https://www.instagram.com/reel/DM5F9ELNgcI/"
  },
  {
    titolo: "Come ho vinto contro Carlo Pedersoli Jr",
    cliente: "Francesco Fina",
    categoria: "reel",
    priorita: 2,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-pedersoli.webp",
    video: "assets/video/reel/fina-pedersoli.mp4",
    link: "https://www.instagram.com/reel/DLw_sr8NCYL/"
  },
  {
    titolo: "Sparring highlights",
    cliente: "Francesco Fina",
    categoria: "reel",
    priorita: 3,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-sparring.webp",
    video: "assets/video/reel/fina-sparring.mp4",
    link: "https://www.instagram.com/reel/DMVRK5bN7nL/"
  },
  {
    titolo: "Come battere il tuo sparring partner",
    cliente: "Francesco Fina",
    categoria: "reel",
    priorita: 4,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-tecnica.webp",
    video: "assets/video/reel/fina-tecnica.mp4",
    link: "https://www.instagram.com/reel/DMnEYA4NfHk/"
  },
  {
    titolo: "«Il vero nemico è quello allo specchio»",
    cliente: "Francesco Fina",
    categoria: "reel",
    priorita: 4,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-specchio.webp",
    video: "assets/video/reel/fina-specchio.mp4",
    link: "https://www.instagram.com/reel/DKo5dveN9R8/"
  },
  {
    titolo: "Scrittura: «Quante volte hai provato a scrivere»",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    priorita: 1,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/scrittura.webp",
    video: "assets/video/reel/scrittura.mp4",
    link: "https://www.instagram.com/reel/DWJ4kZgiFif/"
  },
  {
    titolo: "Recitazione: «Quanto ci credevamo?»",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    priorita: 2,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/recitazione.webp",
    video: "assets/video/reel/recitazione.mp4",
    link: "https://www.instagram.com/reel/DUV669hiAGA/"
  },
  {
    titolo: "Cortometraggio: cosa significa oggi",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    priorita: 3,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/cortometraggio.webp",
    video: "assets/video/reel/cortometraggio.mp4",
    link: "https://www.instagram.com/reel/DVWZu6TCM4R/"
  },
  {
    titolo: "Laboratorio: «Scrivere con il corpo»",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    priorita: 4,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/scrivere-col-corpo.webp",
    video: "assets/video/reel/scrivere-col-corpo.mp4",
    link: "https://www.instagram.com/reel/DWjhkL_iGkC/"
  },
  {
    titolo: "Trailer dell'evento",
    cliente: "FTC Italy",
    categoria: "reel",
    priorita: 1,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/trailer-evento.webp",
    video: "assets/video/reel/trailer-evento.mp4",
    link: "https://www.instagram.com/reel/DXW_H2GghFy/"
  },
  {
    titolo: "«Cosa ti viene in mente pensando a FTC?»",
    cliente: "FTC Italy",
    categoria: "reel",
    priorita: 2,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/ftc-cosa-pensi.webp",
    video: "assets/video/reel/ftc-cosa-pensi.mp4",
    link: "https://www.instagram.com/reel/DdZBsq5BeFI/"
  },
  {
    titolo: "I robot in gara",
    cliente: "FTC Italy",
    categoria: "reel",
    priorita: 3,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/robot.webp",
    video: "assets/video/reel/robot.mp4",
    link: "https://www.instagram.com/reel/DXt2tIOh5rN/"
  },
  {
    titolo: "Le voci delle squadre al reveal",
    cliente: "FTC Italy",
    categoria: "reel",
    priorita: 4,
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/ftc-voci-squadre.webp",
    video: "assets/video/reel/ftc-voci-squadre.mp4",
    link: "https://www.instagram.com/reel/DdoHel6iSPL/"
  },
  {
    titolo: "Imagine if FTC Euros were real",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 1,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-ftc-euros.webp",
    slide: ["assets/img/post/euro-2.webp", "assets/img/post/euro-3.webp", "assets/img/post/euro-4.webp",
      "assets/img/post/euro-5.webp", "assets/img/post/euro-6.webp", "assets/img/post/euro-7.webp"],
    link: "https://www.instagram.com/p/DbauLwiglLl/"
  },
  {
    titolo: "Winner of the FTC Judge's Choice Award",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 2,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-winner.webp",
    link: "https://www.instagram.com/p/DZ0LVRFiq1I/"
  },
  {
    titolo: "Join the FTC Group",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 3,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-join-ftc.webp",
    link: "https://www.instagram.com/p/DaVd3-DC0eQ/"
  },
  {
    titolo: "Il villaggio della competizione",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 4,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-collage.webp",
    slide: ["assets/img/post/villaggio-2.webp", "assets/img/post/villaggio-3.webp"],
    link: "https://www.instagram.com/p/Daxzopagp8V/"
  },
  {
    titolo: "Nemmeno Spider-Man resiste a FTC 2027",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 4,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-ftc-spiderman.webp",
    slide: ["assets/img/post/spiderman-2.webp", "assets/img/post/spiderman-3.webp"],
    link: "https://www.instagram.com/p/DbsftPlAjjx/"
  },
  {
    titolo: "Passione, innovazione, amicizia",
    cliente: "FTC Italy",
    categoria: "post",
    priorita: 5,
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/post/valori-1.webp",
    slide: ["assets/img/post/valori-2.webp", "assets/img/post/valori-3.webp",
      "assets/img/post/valori-4.webp", "assets/img/post/valori-5.webp"],
    link: "https://www.instagram.com/p/DaA3d6Lgr-y/"
  }
];


/* ---------------------------------------------------------
   3) SITI WEB
   ---------------------------------------------------------
   stato   : "online" | "coming soon" | "in corso" | "archiviato"
   img     : prima schermata da computer (16:10), si vede finché il video non parte
   video   : registrazione dello scroll del sito da computer ("" se non c'è)
   mobile, videoMobile : gli stessi due file, in versione telefono ("" se non ci sono)
             accanto a ogni video servono anche le copie ".av1.mp4" (più leggera),
             "-piccolo.mp4" e "-piccolo.av1.mp4" (per chi guarda dal telefono)
   link    : indirizzo del sito
--------------------------------------------------------- */
const SITI = [
  {
    titolo: "12100 Cycling Studio",
    anno: "",
    descrizione: "Sito web completo per un bike shop e officina di Cuneo: presentazione delle biciclette, dei marchi trattati, del metodo di lavoro e sistema di prenotazione in officina tramite WhatsApp. Un progetto su misura, curato nella struttura, nella grafica e nell’esperienza utente.",
    url: "12100cyclingstudio.it",
    link: "https://12100cyclingstudio.it/",
    img: "assets/img/web/12100-sito-desktop.webp",
    video: "assets/video/12100-desktop.mp4",
    mobile: "assets/img/web/12100-sito-mobile.webp",
    videoMobile: "assets/video/12100-mobile.mp4",
    stato: "coming soon"
  }
];
