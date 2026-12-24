# Biblessia

Lettore di ebook con lettura ad alta voce, biblioteche condivise e traduzione dall'inglese sul dispositivo.

App: https://paleletribu.github.io/Biblessia/

- `index.html`: l'app (EPUB, PDF, MOBI, FB2, TXT, HTML)
- `script/Biblioteca.gs`: lo script Google Apps Script di chi gestisce una biblioteca. **Le chiavi non stanno qui**: ogni bibliotecario ha la sua, solo nel suo progetto. Lo stesso testo è dentro `index.html` (Crea una biblioteca › Copia lo script): se cambia uno, va cambiato anche l'altro
- `motore/`: motore di traduzione e modello inglese-italiano di Mozilla (vedi `motore/LICENZE.md`)
- `voci/`: voci italiane che parlano sul dispositivo, con il loro motore (vedi `voci/LICENZE.md`)
- `android/` e `Biblessia.apk`: la versione APK (apre il sito e aggiunge tasti del volume, voci del telefono e lettura a schermo spento)
- `prove/`: prove automatiche con un Google Drive finto

Footer: CxAdGeM_Fp · Mk N, dove N è il numero di versione.
