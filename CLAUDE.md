# Enzo Studios – Website (enzostudios.de)

Statische Website von Enzo Studios, Inhaber Jonah Krüger (Leverkusen), Kleinunternehmer nach § 19 UStG.
Gegründet im August 2024. Benannt nach Jonahs Hund Enzo (5 Jahre, aus dem Tierschutz in Rumänien).
Sprache der Website: Deutsch, Kunden werden gesiezt.

## Zweck

Firmenauftritt (digitale Dienstleistungen: Websites, App-Design, Workflow-Optimierung, Automatisierung & KI,
Marketing, Branding) plus Vorstellung der eigenen Spiele und ein Shop für Pokémon-Sammelkarten.
Der Shop wird aktuell B2B-Händlern gezeigt. Es gibt noch keine echten Bestellungen:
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

- `index.html` – Startseite (Hero, Leistungen, Spiele, Karten-Highlights `#featured[data-ids]`, Teaser „Wer wir sind“, Kontakt)
- `sammelkarten.html` – alle Produkte mit Filtern (`#productGrid`, `[data-filter]`)
- `produkt.html?p=<id>` – Produktdetailseite, wird aus `assets/produkte.js` befüllt
- `spiele.html` – unoVenti (01.01.2027) und Obsidian Line (Tower Defense, 01.03.2027), App-Symbole, Store-Buttons mit Coming-soon-Overlay
- `ueber-uns.html` – „Wer wir sind“: Leistungen, Arbeitsweise, Gründer, Laufbahn, Enzo
- `impressum.html`, `datenschutz.html`
- `assets/style.css` – gemeinsames Design, `assets/app.js` – Kopf/Fuß, Produktkarten, Warenkorb, Overlays
- `assets/produkte.js` – Produktdaten (`SETS`, `PRODUCTS`)
- `img/` – Logo `splash_screen.png` (per CSS-Crop in `.brand` zugeschnitten), unoVenti-Symbol `Design ohne Titel 17.png`,
  `obsidian-line-icon.svg`, `obsidian-line.svg` (altes Cover, derzeit ungenutzt), `jonah-krueger-raw.jpg`
- `robots.txt` und `<meta name="robots" content="noindex, nofollow">` – Seite soll bis zum echten Start nicht in Suchmaschinen

Jede Seite hat `<div id="site-header">` und `<div id="site-footer">`, die `app.js` ersetzt.
`<body data-page="home|karten|spiele|about">` markiert den aktiven Menüpunkt.

## Design

Schwarz-weiß, sehr modern, fast schwarzer Hintergrund. Farben als CSS-Variablen in `:root`
(`--bg #0c0c0d`, `--card #161618`, `--line #26262a`, `--text #f5f5f7`, `--muted #8e8e93`, `--dim #5c5c61`).
Systemschrift, große enge Überschriften, abgerundete Karten, dezente Raster im Hero.
App-Symbole wie im App Store: quadratisch, `border-radius: 22.37%` (`.app-icon`).

## Produkte pflegen (`assets/produkte.js`)

Felder: `id`, `set` ("30" = 30 Jahre, "dh" = Delta-Herrschaft), `name`, `price`, `status`, `release`, `short`, `contents[]`, `box`.
- `status`: `"ausverkauft"` | `"nicht-verfuegbar"` | `"verfuegbar"`. Bei den ersten beiden erscheint ein Stempel und der Kauf-Button ist gesperrt.
- `image`: optional, Pfad zu einem eigenen Foto (z. B. `img/produkte/ttb-30.jpg`). Ohne Foto wird eine graue Platzhalter-Box gezeichnet.
- Die Preise sind grob geschätzt und müssen noch geprüft werden.

## Regeln

- Keine offiziellen Pokémon-, Nintendo- oder Händler-Produktbilder einbauen. Nur eigene Fotos oder Bildmaterial mit Nutzungsrecht (z. B. vom Großhändler).
- Store-Buttons nur mit den offiziellen Badge-Dateien von Apple, Google und Steam (werden direkt von deren Servern geladen).
- Impressum ohne Telefonnummer.
- Die Demo-Kasse muss als Demo gekennzeichnet bleiben, solange keine echten Bestellungen möglich sind.
- Kein Arbeitgebername für die aktuelle Festanstellung auf der Seite, außer Jonah wünscht es ausdrücklich.
- Keine erfundenen Kundennamen, Bewertungen oder Zahlen.

## Offene Punkte

- Foto von Enzo in `ueber-uns.html` einsetzen (`#enzoPhoto`, Platzhalter „Enzo“), falls noch nicht geschehen.
- `img/jonah-krueger-raw.jpg` ist ein Bildschirmfoto (1054×621), das eigentliche Foto ist der linke Bereich 621×621.
  Sauber quadratisch zuschneiden, als `img/jonah-krueger.jpg` speichern und den CSS-Crop in `.founder-photo img` entfernen.
- Eigene Produktfotos einbauen, Preise prüfen.
- Vor einem echten Verkaufsstart: echte PayPal-Integration, AGB, Widerrufsbelehrung, Versandinfos, Datenschutz prüfen,
  `noindex` und `robots.txt` anpassen, alles rechtlich prüfen lassen.
