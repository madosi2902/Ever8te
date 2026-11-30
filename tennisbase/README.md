# Tennisbase Straubing – neue Website

Statische Website (HTML/CSS/JS, kein Build nötig) für Netlify.

## Auf Netlify veröffentlichen
1. Netlify → *Add new site* → *Import an existing project* → dieses Repo wählen.
2. **Base directory:** `tennisbase` · **Publish directory:** `tennisbase/public` · Build command leer lassen.
3. Unter *Domain management* die Domain `tennisbase-straubing.de` verbinden (erst wenn alles fertig ist).
4. *Forms* → Formular-Benachrichtigungen an tennisbase@schiessl-sieber.de einrichten.

## Sportision verknüpfen
In `public/main.js` ganz oben `SPORTISION_URL` eintragen, z. B.
`const SPORTISION_URL = "https://sportision.de/club/<euer-club>";`
Danach führen alle „Jetzt anmelden“-/„Kurs buchen“-Buttons direkt zu Sportision.

## Noch offen
- [x] Sportision-Link eingetragen
- [ ] Telefonnummer prüfen (alte Seite: 0170 5559207 / 09427 9588891 / 09421 186130)
- [x] Fotos von der alten Seite übernommen (in `public/img/`, als WebP)
- [ ] Platzanzahl prüfen (12 Sand / 4 Halle)
- [ ] USt-IdNr. im Impressum ergänzen, Datenschutzerklärung prüfen lassen

## Links pflegen
Ganz oben in `public/main.js`:
- `SPORTISION_URL` – Buchungsportal (eingetragen)
- `PADEL_URL` – Website von Gäuboden Padel (eingetragen)
Der Online-Shop (https://the-tennisbase.com) ist direkt im HTML verlinkt.

## Link-Hub (/links)
`public/links.html` – Linktree-artige Zentrale (auch erreichbar über /hub).
Affiliate-Empfehlungen ganz unten in `links.html` im Array `AFFILIATES` pflegen
(title, text, url, tag, optional code). Ohne url erscheint „Link folgt“.
