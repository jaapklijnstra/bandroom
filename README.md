# Bandroom

Gratis digitale leeromgeving voor harmonie, fanfare en brassband: klankvoorbeelden, play-alongs, theorie en een AI-assistent. Live op https://bandroom.eu

De site is één statische pagina (index.html), gehost via GitHub Pages.

## Eigen adres per pagina
Elke pagina heeft een eigen adres (bandroom.eu/student/, bandroom.eu/over/ ...). Oude links met # (bandroom.eu/#over) worden automatisch omgezet.
Na elke wijziging in index.html: `node tools/build-pages.js` (maakt de pagina-mappen, 404.html en sitemap.xml opnieuw).
