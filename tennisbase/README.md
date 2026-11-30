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
- [ ] Sportision-Link eintragen
- [ ] Telefonnummer prüfen (alte Seite: 0170 5559207 / 09427 9588891 / 09421 186130)
- [ ] Trainerfotos: in `public/img/` legen und im `.avatar` ein `<img>` statt der Initialen einsetzen
- [ ] Platzanzahl prüfen (12 Sand / 4 Halle)
- [ ] USt-IdNr. im Impressum ergänzen, Datenschutzerklärung prüfen lassen
