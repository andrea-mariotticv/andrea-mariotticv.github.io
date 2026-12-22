# Portfolio di Andrea Mariotti

Sito statico: niente da installare, niente da compilare.

- **Aggiungere o togliere lavori**: `assets/js/data.js` (clienti, contenuti, siti). È l'unico file da toccare. In cima, `APERTURA` decide quali copertine scorrono nella prima schermata.
- **Testi di apertura, "Chi sono", contatti**: `index.html`
- **Colori, spazi, caratteri**: `assets/css/style.css`, le prime righe
- **Pubblicarlo**: ogni modifica caricata sul ramo `main` va online da sola in circa un minuto
- **Curriculum**: `cv.html` è una pagina a parte, con i suoi caratteri e `assets/css/font.css`

Per vederlo in locale, da questa cartella: `python3 -m http.server 4173`, poi apri http://localhost:4173

Carattere: Archivo, licenza SIL Open Font (`assets/fonts/OFL.txt`).
