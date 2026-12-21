# Enzo Studios – Website (enzostudios.de)

Statische Website von Enzo Studios, Inhaber Jonah Krüger (Leverkusen), Kleinunternehmer nach § 19 UStG.
Gegründet im August 2024. Benannt nach Jonahs Hund Enzo (5 Jahre, aus dem Tierschutz in Rumänien).
Sprache der Website: Deutsch, Kunden werden gesiezt.

## Zweck

**Stand 21.12.2026: Der Shop ist vorerst komplett von der Seite genommen (Jonahs Wunsch).** Kein Menü- oder Fußzeilenlink „Shop“,
kein Warenkorb-Button im Kopf, kein Shop-Bereich auf der Startseite. `shop.html`, `produkt.html` und `sammelkarten.html` leiten
nur noch auf die Startseite um. Die Fußzeile verlinkt nur noch Impressum und Datenschutz; AGB, Widerrufsbelehrung, Versand und
„Vertrag widerrufen“ sind nicht mehr verlinkt (Seiten liegen noch im Repo, für den Shop-Start Links in `renderLayout()` wieder einsetzen).
Für den Shop-Start: Commit „Shop vorerst von der Seite genommen“ zurücknehmen (bringt Menülink, Warenkorb, Startseitenbereich und die alte `shop.html` zurück).

Davor (Dezember 2026) ist Pokémon komplett von der Seite verschwunden: `produkt.html` leitet um, `assets/produkte.js` wird nur noch von `admin.html` geladen,
der Pokémon-Markenhinweis ist aus Fußzeile und Impressum entfernt. Für den Shop-Start: `produkt.html` aus dem Git-Verlauf
(vor Commit „Pokémon vorerst entfernt“) zurückholen, `produkte.js` wieder einbinden und den Markenhinweis wieder einsetzen.

Firmenauftritt (digitale Dienstleistungen: Websites, App-Design, Workflow-Optimierung, Automatisierung & KI,
Marketing, Branding) plus Vorstellung der eigenen Spiele und ein Shop für Pokémon-Sammelkarten.
Keine Händleranfragen mehr auf der Seite (Jonahs Wunsch). Es gibt noch keine echten Bestellungen:
alle Produkte stehen auf „ausverkauft“ oder „nicht-verfuegbar“, die PayPal-Kasse ist nur eine Demo.

## Hosting und Deployment

- GitHub-Repo `jonahkru/enzostudios` (öffentlich), GitHub Pages aus Branch `main`, Ordner `/` (Root).
- Custom Domain über die Datei `CNAME` (enzostudios.de), HTTPS ist aktiv.
- Alles, was auf `main` landet, ist nach ca. 1 Minute live. Arbeit auf einem anderen Branch wird erst nach dem Merge in `main` sichtbar.
- `_config.yml` schließt diese Datei von der Website aus. Neue interne Dateien dort ebenfalls unter `exclude` eintragen.
- Kein Build-Schritt, kein Framework: reines HTML, CSS und JavaScript. Lokal testen mit `python3 -m http.server 8000`.

Nicht anfassen ohne ausdrückliche Anweisung:
- DNS bei INWX: 4 A-Records auf GitHub Pages (185.199.108–111.153), CNAME `www` → `jonahkru.github.io`.
- E-Mail info@enzostudios.de über Zoho Mail (EU): MX mx/mx2/mx3.zoho.eu, SPF, DKIM (`zmail._domainkey`), Zoho-Verifizierungs-TXT.

## Struktur

- `index.html`: Startseite (Hero mit Slogan „Digitale Lösungen. Gebaut, um zu wirken.“, Digitallösungen, Development, derzeit ohne Shop-Bereich (für den Start wieder einbauen, inkl. `#featured`), Kontakt; kein Teaser „Wer wir sind“)
- `digitalloesungen.html`: Leistungen im Detail und Arbeitsweise
- `development.html`: unoVenti (Roguelike-Blackjack, 01.01.2027) und Obsidian Line (Tower Defense mit TCG-Charakter, 01.03.2027), Store-Buttons mit Coming-soon-Overlay
- `shop.html`: derzeit nur Weiterleitung auf die Startseite (Shop vorerst offline). Vorher: großer Titel „Shop“ und „Coming soon.“. Für den Start Suche, Sortierung und `#productGrid` wieder einbauen (`initShopPage()` in `app.js` ist noch da, siehe Git-Verlauf).
- `produkt.html?p=<id>`: Produktdetailseite mit Merkliste und „Vormerken“
- `ueber-uns.html`: „Wer wir sind“: Gründer mit drei Stationen (ohne Firmen und Jobtitel), Enzo (`img/enzo.png`, freigestellt)
- `kontakt.html`: ein Satz, große E-Mail-Adresse und Button „Jetzt kontaktieren“ (mailto). Kein Kontaktformular (Jonahs ausdrücklicher Wunsch, auch nachdem auf das Risiko hingewiesen wurde: ohne zweiten schnellen Kontaktweg neben E-Mail ist das Impressum angreifbar, EuGH C-298/07).
- `agb.html`, `widerruf.html` (Belehrung + Muster-Formular), `versand.html`, `vertrag-widerrufen.html` (Widerrufsfunktion nach § 356a BGB, Pflicht seit 19.06.2026)
- `api/senden.php`: verschickt Widerrufe (Kontakt-Zweig ungenutzt) (inkl. Eingangsbestätigung an den Kunden). Läuft erst nach dem Umzug auf
  PHP-Webspace; auf GitHub Pages fallen beide Formulare automatisch auf das E-Mail-Programm zurück (`initForms()` in `app.js`).
- `konto.html`: nur Weiterleitung zur Startseite. Profilbereich, Merkliste und Vormerken wurden auf Jonahs Wunsch entfernt.
- `admin.html` + `assets/admin.js`: Produkte und Sets verwalten. Anmeldung mit GitHub Fine-grained Token (Contents read/write auf dieses Repo),
  nur GitHub-Nutzer `jonahkru`. Schreibt `assets/produkte.js` und hochgeladene Bilder (`img/produkte/`) per GitHub-API direkt auf `main`.
- `spiele.html`, `sammelkarten.html`: nur Weiterleitungen auf die neuen Seiten
- `wernersshop/index.html`: passwortgeschützte Kundenvorschau für Werners Shop (StatiCrypt, AES im Browser). Die unverschlüsselte
  Fassung liegt nicht im Repo; zum Ändern mit dem Passwort entschlüsseln, bearbeiten und wieder verschlüsseln. Passwort nie ins Repo schreiben.
  `wernershop/` (ein s) leitet nur auf `wernersshop/` weiter.
- `spielwarenseidel/index.html` und `spielendentdecken/index.html`: weitere passwortgeschützte Kundenvorschauen (StatiCrypt, gleiches Vorgehen).
  Jede Vorschau hat ein eigenes, zum Laden passendes Design (nicht nur andere Farben). Bei Spielend entdecken gibt es 3 Produkte
  mit Detailansicht, aber keinen Kauf. Produktbilder werden auf Jonahs Wunsch direkt vom Server des Kunden (spielend-entdecken.de) geladen.
- `impressum.html`, `datenschutz.html`: im gemeinsamen Layout (`.legal-text`). Fußzeile verlinkt derzeit nur Impressum und Datenschutz (Shop-Rechtstexte vorerst ausgeblendet).
- `assets/style.css`: gemeinsames Design, `assets/app.js`: Kopf/Fuß, Produktkarten, Shop, Warenkorb, Formulare, Bewegungseffekte
- `assets/produkte.js`: Produktdaten (`SETS`, `PRODUCTS`) als JSON-Konstanten; Format muss bleiben, weil der Admin es liest und schreibt
- `img/`: Logo `splash_screen.png` (per CSS-Crop in `.brand`), unoVenti-Symbol `Design ohne Titel 17.png`, `obsidian-line-icon.svg`,
  `enzo.png`, `jonah-krueger-raw.jpg`, `obsidian-line.svg` (ungenutzt)
- `robots.txt` und `<meta name="robots" content="noindex, nofollow">`: Seite soll bis zum echten Start nicht in Suchmaschinen

CSS und JS werden mit `?v=…` eingebunden (z. B. `assets/style.css?v=20261221b`). Nach jeder Änderung an CSS/JS die Nummer in allen HTML-Dateien erhöhen, sonst sehen Besucher bis zu 10 Minuten die alte Fassung (GitHub Pages cacht 600 s).
Weiches Scrollen per Mausrad/Trackpad: `initSmoothScroll()` in `app.js` (nicht auf Touch-Geräten).

Jede Seite hat `<div id="site-header">` und `<div id="site-footer">`, die `app.js` ersetzt.
`<body data-page="home|digital|dev|shop|about|kontakt|konto|admin">` markiert den aktiven Menüpunkt.
Menü links neben dem Logo, kein Punkt „Start“ (Klick aufs Logo führt zur Startseite).

## Design

Schwarz-weiß, sehr modern, fast schwarzer Hintergrund. Farben als CSS-Variablen in `:root`
(`--bg #0c0c0d`, `--card #161618`, `--line #26262a`, `--text #f5f5f7`, `--muted #8e8e93`, `--dim #5c5c61`).
Systemschrift, große enge Überschriften, abgerundete Karten, dezente Raster im Hero.
Dynamisch: Einblenden beim Scrollen (`.rv`), Glow beim Hovern über Buttons und Karten, Lichtkegel auf Karten (`.spot`),
Fortschrittsbalken oben und im Hintergrund einfarbige helle Linien (`.snakes`, SVG, ein Pfad pro Linie, keine Abstufung), die nur waagerecht und senkrecht mit runden Ecken
verlaufen und beim Scrollen wandern. Sie laufen auf einem 24-px-Raster nur durch freie Flächen (nie über Text, Bilder, Karten),
ihre Strecke ist unsichtbar, pro Bild wird nur das kurze sichtbare Stück neu gezeichnet. Auf sehr schmalen Bildschirmen gibt es
kaum freie Fläche, dort erscheinen meist keine Linien. Kein Laufband, kein Scroll-Hinweis. `prefers-reduced-motion` schaltet die Bewegung ab.
Leistungen (`.services`/`.service`) als Liste mit Trennlinien statt Kacheln.
App-Symbole wie im App Store: quadratisch, `border-radius: 22.37%` (`.app-icon`). Obsidian Line: Chrom-„O“ auf Violett mit leuchtender Linie, im Stil des unoVenti-„V“.
Store-Buttons: Google Play steckt in einem Rahmen wie Steam (`.store.gp`), damit alle Ränder gleich dick sind.

## Produkte pflegen (`assets/produkte.js`)

Am besten über `admin.html`. Felder: `id`, `set` ("30" = 30 Jahre, "dh" = Delta-Herrschaft), `name`, `price`, `status`, `featured` (Startseite), `release`, `image`, `short`, `contents[]`, `box`.
- Derzeit stehen alle Produkte auf `"nicht-verfuegbar"`. Preise werden nur bei `"verfuegbar"` angezeigt, die Sortierung nach Preis nutzt sie trotzdem.
- `status`: `"ausverkauft"` | `"nicht-verfuegbar"` | `"verfuegbar"`. Bei den ersten beiden erscheint ein Stempel und der Kauf-Button ist gesperrt.
- `image`: optional, Pfad zu einem eigenen Foto (z. B. `img/produkte/ttb-30.jpg`). Ohne Foto wird eine graue Platzhalter-Box gezeichnet.
- Die Preise sind grob geschätzt und müssen noch geprüft werden.

## Regeln

- Keine offiziellen Pokémon-, Nintendo- oder Händler-Produktbilder einbauen. Nur eigene Fotos oder Bildmaterial mit Nutzungsrecht (z. B. vom Großhändler).
- Store-Buttons nur mit den offiziellen Badge-Dateien von Apple, Google und Steam. Sie liegen lokal in `img/stores/` (kein Laden von fremden Servern, Datenschutz).
- Impressum ohne Telefonnummer.
- Die Demo-Kasse muss als Demo gekennzeichnet bleiben, solange keine echten Bestellungen möglich sind.
- Kasse: Button heißt „Zahlungspflichtig bestellen“, darüber Produkte, Versand, Gesamtpreis, Lieferzeit, Zahlart und Links zu AGB, Widerruf, Datenschutz.
  Versandkosten (`SHIPPING`) und Lieferzeit (`DELIVERY`) in `app.js` müssen zu `versand.html` und den AGB passen.
- Keine Produktbilder von Amazon, Kaufland, Cardmarket oder anderen Händlern, auch nicht als Screenshot.
- Kein Arbeitgebername für die aktuelle Festanstellung auf der Seite, außer Jonah wünscht es ausdrücklich.
- Keine erfundenen Kundennamen, Bewertungen oder Zahlen.
- Keine Gedankenstriche (– oder —) in Texten der Website. Bindestriche in Wörtern (E-Mail, Top-Trainer-Box) sind in Ordnung.
- Keine Laufbahn, keine Firmennamen, keine Studiengänge/Abschlüsse und keine Jobbezeichnungen von Jonah bei anderen Firmen auf der Seite. Bei Enzo Studios ist er „CEO, Gründer und Inhaber“. Kein LinkedIn-Button.
- „Eigene Produkte“ nicht im Slogan oder im Text darunter.

## Offene Punkte

Vor dem ersten echten Verkauf:
- `MANUFACTURER` in `app.js` mit den Herstellerangaben und Warnhinweisen von der Verpackung füllen (GPSR, Pflicht).
- Registrierung im Verpackungsregister LUCID (Verpackungsgesetz) und Gewerbeanmeldung prüfen.
- Nach dem Umzug: Abschnitt „Hosting“ in `datenschutz.html` auf den neuen Hoster ändern, AV-Vertrag mit ihm schließen,
  `api/senden.php` testen, Mailserver des Hosters in den SPF-Eintrag aufnehmen.
- Echten Shop/PayPal anbinden: Bestellbestätigung per E-Mail mit Vertragstext, AGB und Widerrufsbelehrung, Bestellnummer, Link „Vertrag widerrufen“.
- Versanddienstleister festlegen; Lieferzeit 1 bis 3 Werktage und Versand 4,95 € bestätigen.
- Alle Rechtstexte einmal von einem Anwalt oder Händlerbund/IT-Recht Kanzlei prüfen lassen (Texte wurden von Claude erstellt).

- Produktbilder: nur eigene Fotos oder Bilder mit Nutzungsrecht (z. B. vom Großhändler), im Admin hochladen.
- `img/jonah-krueger-raw.jpg` ist ein Bildschirmfoto (1054×621), das eigentliche Foto ist der linke Bereich 621×621.
  Sauber quadratisch zuschneiden, als `img/jonah-krueger.jpg` speichern und den CSS-Crop in `.founder-photo img` entfernen.
- Eigene Produktfotos einbauen, Preise prüfen.
- Vor einem echten Verkaufsstart: echte PayPal-Integration, AGB, Widerrufsbelehrung, Versandinfos, Datenschutz prüfen,
  `noindex` und `robots.txt` anpassen, alles rechtlich prüfen lassen.
