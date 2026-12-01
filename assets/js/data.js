/* =========================================================
   DATI DEL SITO — questo è l'unico file che devi modificare
   per aggiungere/togliere contenuti. Nessun altro file va toccato.
   ========================================================= */

/* ---------------------------------------------------------
   0) LA TUA FOTO (sezione "Chi sono")
   ---------------------------------------------------------
   Salva il ritratto in assets/img/ e scrivi qui il percorso.
   Se resta vuoto compare il monogramma "AM" sul cerchio neon.
--------------------------------------------------------- */
const FOTO = "assets/img/andrea.webp";


/* ---------------------------------------------------------
   1) CONTENUTI SOCIAL — reel e post
   ---------------------------------------------------------
   categoria  : "reel" | "post"   (usata dai filtri)
   formato    : "reel" (verticale 9:16) | "post" (quadrato/4:5)
   piattaforma: "instagram" | "tiktok" | "youtube" | "linkedin"
   img        : copertina, es. "assets/img/reel/nome.webp"
   link       : URL del contenuto online
   views/likes: metriche mostrate sulla card (lascia "" per nasconderle)
   L'ORDINE DI QUESTA LISTA E' L'ORDINE DI PRIORITA': il primo contenuto
   e' il primo che si vede nella griglia (e nel carosello su telefono).
   Le card hanno tutte la stessa dimensione: per dare rilievo a un
   contenuto basta spostarlo piu' in alto nella lista.

   Sulla card il tag mostra il tipo di contenuto ("Reel" o "Post"),
   non la piattaforma. Ogni contenuto punta al suo post su Instagram.
--------------------------------------------------------- */
const CONTENUTI = [
  {
    titolo: "Trailer di un film? No, la mia vita da fighter",
    cliente: "Francesco Fina",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-trailer.webp",
    link: "https://www.instagram.com/reel/DM5F9ELNgcI/",
    views: "",
    likes: "169"
  },
  {
    titolo: "Trailer dell'evento",
    cliente: "FTC Italy",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/trailer-evento.webp",
    link: "https://www.instagram.com/reel/DXW_H2GghFy/",
    views: "",
    likes: "244"
  },
  {
    titolo: "Recitazione — «Quanto ci credevamo?»",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/recitazione.webp",
    link: "https://www.instagram.com/reel/DUV669hiAGA/",
    views: "",
    likes: "251"
  },
  {
    titolo: "Come ho vinto contro Carlo Pedersoli Jr",
    cliente: "Francesco Fina",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-pedersoli.webp",
    link: "https://www.instagram.com/reel/DLw_sr8NCYL/",
    views: "",
    likes: ""
  },
  {
    titolo: "Iscrizioni aperte alla stagione 2026/2027",
    cliente: "FTC Italy",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/ftc-iscrizioni.webp",
    link: "https://www.instagram.com/reel/DZumIwhiVgH/",
    views: "",
    likes: ""
  },
  {
    titolo: "Scrittura — «Quante volte hai provato a scrivere»",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/scrittura.webp",
    link: "https://www.instagram.com/reel/DWJ4kZgiFif/",
    views: "",
    likes: "210"
  },
  {
    titolo: "Le voci delle squadre al reveal",
    cliente: "FTC Italy",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/ftc-voci-squadre.webp",
    link: "https://www.instagram.com/reel/DdoHel6iSPL/",
    views: "",
    likes: ""
  },
  {
    titolo: "«Il vero nemico è quello allo specchio»",
    cliente: "Francesco Fina",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-specchio.webp",
    link: "https://www.instagram.com/reel/DKo5dveN9R8/",
    views: "",
    likes: "167"
  },
  {
    titolo: "Imagine if FTC Euros were real",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-ftc-euros.webp",
    link: "https://www.instagram.com/p/DbauLwiglLl/",
    views: "",
    likes: ""
  },
  {
    titolo: "Cortometraggio — cosa significa oggi",
    cliente: "Ass. CineLAB",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/cortometraggio.webp",
    link: "https://www.instagram.com/reel/DVWZu6TCM4R/",
    views: "",
    likes: "169"
  },
  {
    titolo: "«Cosa ti viene in mente pensando a FTC?»",
    cliente: "FTC Italy",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/ftc-cosa-pensi.webp",
    link: "https://www.instagram.com/reel/DdZBsq5BeFI/",
    views: "",
    likes: ""
  },
  {
    titolo: "Come battere il tuo sparring partner",
    cliente: "Francesco Fina",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-tecnica.webp",
    link: "https://www.instagram.com/reel/DMnEYA4NfHk/",
    views: "",
    likes: "132"
  },
  {
    titolo: "Nemmeno Spider-Man resiste a FTC 2027",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-ftc-spiderman.webp",
    link: "https://www.instagram.com/p/DbsftPlAjjx/",
    views: "",
    likes: ""
  },
  {
    titolo: "I robot in gara",
    cliente: "FTC Italy",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/robot.webp",
    link: "https://www.instagram.com/reel/DXt2tIOh5rN/",
    views: "",
    likes: "102"
  },
  {
    titolo: "Sparring highlights",
    cliente: "Francesco Fina",
    categoria: "reel",
    formato: "reel",
    piattaforma: "instagram",
    img: "assets/img/reel/fina-sparring.webp",
    link: "https://www.instagram.com/reel/DMVRK5bN7nL/",
    views: "",
    likes: ""
  },
  {
    titolo: "Passione, innovazione, amicizia",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-ftc-valori.webp",
    link: "https://www.instagram.com/p/DaA3d6Lgr-y/",
    views: "",
    likes: ""
  },
  {
    titolo: "Winner of the FTC Judge's Choice Award",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-winner.webp",
    link: "https://www.instagram.com/p/DZ0LVRFiq1I/",
    views: "",
    likes: ""
  },
  {
    titolo: "Il villaggio della competizione",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-collage.webp",
    link: "https://www.instagram.com/p/Daxzopagp8V/",
    views: "",
    likes: ""
  },
  {
    titolo: "Join the FTC Group",
    cliente: "FTC Italy",
    categoria: "post",
    formato: "post",
    piattaforma: "instagram",
    img: "assets/img/reel/post-join-ftc.webp",
    link: "https://www.instagram.com/p/DaVd3-DC0eQ/",
    views: "",
    likes: ""
  }
];

/* ---------------------------------------------------------
   2) SITI WEB
   ---------------------------------------------------------
   stato  : "online" | "in corso" | "archiviato"
   wide   : true  → la card occupa tutta la larghezza (in evidenza)
   img    : screenshot del sito, es. "assets/img/web/nome.jpg"
   link   : URL del sito ("#" se non ancora pubblico)
--------------------------------------------------------- */
const SITI = [
  {
    titolo: "Stadio del Nuoto",
    anno: "2022",
    descrizione: "Il mio primo sito professionale: presentazione dell'impianto, orari dei corsi e contatti. Struttura chiara e navigazione pensata per chi cerca un'informazione in pochi secondi.",
    tags: ["Webflow", "UI Design", "Responsive", "SEO base"],
    url: "stadiodelnuoto.it",
    link: "#",
    img: "",   // <- percorso immagine, es. "assets/img/web/stadio-del-nuoto.jpg"
    stato: "online",
    wide: true
  },
  {
    titolo: "Alla scoperta del Giappone",
    anno: "2023",
    descrizione: "Sito editoriale realizzato per Roll Cloud durante il PCTO 2022/2023. Racconto visivo con sezioni tematiche, gallery e identità grafica dedicata.",
    tags: ["Webflow", "Art Direction", "Storytelling"],
    url: "rollcloud.it/giappone",
    link: "#",
    img: "",   // <- percorso immagine, es. "assets/img/web/giappone.jpg"
    stato: "archiviato",
    wide: false
  },
  {
    titolo: "12100 Cycling Studio",
    anno: "2026",
    descrizione: "Sito per il bike shop e officina di Cuneo. Online la pagina di attesa con contatti e identita' visiva; catalogo, officina e prenotazione dei tagliandi sono in costruzione.",
    tags: ["HTML/CSS", "JavaScript", "Design System", "Responsive"],
    url: "12100cyclingstudio.it",
    link: "https://12100cyclingstudio.it/",
    img: "assets/img/web/12100-cycling-studio.jpg",
    stato: "in corso",
    wide: false
  }
];
