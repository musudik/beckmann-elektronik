# Beckmann Elektronik – neue Website (statisch, JSON-gesteuert)

Die Website besteht aus festen Dateien. Es gibt keinen Server, keine Datenbank und kein WordPress.
**Alle Texte, Bilder, Ansprechpartner, Jobs und Blogbeiträge stehen in JSON-Dateien im Ordner `content/`.**
Wer Inhalte ändern will, ändert nur diese Dateien. Am Programmcode (`assets/`) muss nichts angepasst werden.

## Ordnerübersicht

| Datei | Was steht drin |
|---|---|
| `content/site.json` | Firmendaten (Adresse, Telefon, E-Mail), Menü, Fußzeile, Newsletter, Formular-Einstellungen, Liste aller Seiten |
| `content/seiten/*.json` | Je eine Datei pro Seite (Startseite, Hersteller, Produkte, Kontakt, Impressum …) |
| `content/bausteine.json` | Blöcke, die auf mehreren Seiten vorkommen (z. B. die Meilenstein-Zahlen) |
| `content/produktwissen.json` | Beschreibungen der 25 Produktgruppen (Produkte-Seite und FAQ) |
| `content/jobs.json` | Stellenanzeigen |
| `content/blog.json` | Blogbeiträge |
| `content/katalog.json` | Artikelkatalog für die Suche (wird per Skript erzeugt, siehe unten) |
| `content/en/` | Englische Texte: `site.json` (Menü, Fußzeile) und `seiten/start.json` (Startseite) |
| `assets/` | Design, Programm, Animationen (`motion.js`, `story.js`), Illustrationen (`illus.js`) und die Schrift Source Sans 3 (lokal, ohne Google-Server). Normalerweise nicht anfassen. |
| `assets/bilder/`, `assets/hersteller/`, `assets/dokumente/` | Fotos, Hersteller-Logos und PDFs (Line Card, ISO-Zertifikat), aus dem OneDrive-Ordner übernommen und verkleinert |
| `tools/katalog_export.py` | Holt den kompletten Katalog aus dem alten Shop |
| `Vorschau starten.bat`, `tools/vorschau.ps1` | Lokale Vorschau unter Windows per Doppelklick |

## So ist eine Seite aufgebaut

Jede Seite ist eine Liste von Abschnitten (`abschnitte`). Jeder Abschnitt hat einen `typ`, der bestimmt, wie er aussieht:

```json
{
  "titel": "Über uns",
  "abschnitte": [
    { "typ": "seitenkopf", "titel": "Über uns", "text": "Seit 1991 …" },
    { "typ": "text", "titel": "Unsere Geschichte", "text": "Erster Absatz\n\nZweiter Absatz" }
  ]
}
```

Abschnitte kann man **verschieben** (Reihenfolge in der Liste ändern), **löschen** (Block entfernen) oder **kopieren** (Block duplizieren und Text anpassen).

Verfügbare Typen: `hero`, `logoband`, `mehrwert`, `kompetenzen`, `arbeitsweise`, `ansprechpartner`, `seitenkopf`, `teaser`, `kategorien`, `schritte`, `zahlen`, `baustein`, `hersteller`, `produktwissen`, `katalog`, `bild-text`, `karten`, `text`, `fakten`, `zeitleiste`, `personen`, `kontakt-formular`, `jobs`, `blog-liste`, `blog-vorschau`, `rechtstext`.
Am einfachsten schaut man sich einen vorhandenen Abschnitt desselben Typs an und kopiert ihn.

## Textformat in Absätzen

In allen längeren Texten gilt:

- Leerzeile (`\n\n`) = neuer Absatz, einfacher Umbruch (`\n`) = neue Zeile
- `## Überschrift` = Zwischenüberschrift, `### Überschrift` = kleinere Überschrift
- `- Punkt` = Aufzählungspunkt
- Web-Adressen und E-Mail-Adressen werden automatisch zu Links

## Startseite: Animation „Der Weg des Stroms“

Die Animation im Kopfbereich (unverändert, eigene Schrift Chakra Petch) zoomt in fünf Schritten immer tiefer hinein: Kraftwerk → Netz mit drei Transformatoren → Haus (Zähler, Sicherungen, Lichtschalter) → Fernseher und Radio → Platine im Netzteil. (Zwei weitere Zeichnungen, `bauteile` und `bilanz`, sind in `assets/story.js` vorhanden, aber nicht eingebunden.) Die Leiste „Leistung unterwegs“ zeigt, wie viel von den 100 W aus dem Kraftwerk noch übrig ist.
Alle Texte stehen in `content/seiten/start.json` beim Abschnitt `hero` unter `szenen`:

- `titel` (Reiter), `ueberschrift`, `text`, `bauteile` (Links zum Produktbereich)
- `werte`: je Anzeige `label`, `von`, `bis`, `einheit`, optional `nachkomma`. Die Zahl läuft während des Schritts von `von` nach `bis`. `stufen` lässt sie stattdessen in Sprüngen laufen (z. B. 380.000 → 110.000 → 20.000 → 230 V). `"leistung": true` steuert die Leiste „Leistung unterwegs“.
- Szene `bilanz`: unter `bilanz` stehen Startwert, die einzelnen Verluste und die Beschriftung. Die Grafik und der Endwert werden daraus berechnet.
- `typ` legt die Zeichnung fest (`kraftwerk`, `umspannung`, `haus`, `geraet`, `platine`, `bauteile`, `bilanz`) und sollte nicht geändert werden. Szenen lassen sich weglassen oder umsortieren. `zoom` ist der Punkt, in den beim Weiterschalten hineingezoomt wird.
- Die kleinen Beschriftungen in den Zeichnungen (z. B. „Zähler“) stehen in `assets/story.js`.

## Startseite: Aufbau

Reihenfolge in `content/seiten/start.json`: Kopfbereich mit Animation und Artikelnummer-Suche (`hero`, Feld `suche`), Hersteller-Logos (`logoband`), Ihr Mehrwert (`mehrwert`, 4 Karten), Produktportfolio (`kategorien`, aufklappbar), Was wir erreicht haben (`kompetenzen`), So arbeiten wir (`arbeitsweise`, 6 Schritte), Publikationen (`blog-vorschau`) und Ansprechpartner (`ansprechpartner`).

- **Hersteller-Logos:** kommen automatisch aus `content/seiten/hersteller.json` (Feld `logo`). Neuer Hersteller = dort eintragen, Logo als PNG in `assets/hersteller/` legen.
- **Mehrwert-Karten und Publikationen:** Das Feld `illustration` wählt die Zeichnung (`markt`, `engineering`, `logistik`, `hersteller`, `nachwuchs`, `hybrid`, `lieferkette`). Blogbeiträge ohne `illustration` zeigen ihr Foto (`bild`).
- **Produktportfolio:** Die erste Gruppe ist aufgeklappt. `bild` zeigt ein Foto neben den Kategorien.
- **Ansprechpartner:** Name, Funktion, Foto, Telefon und E-Mail direkt im Abschnitt `ansprechpartner`.
- **Karriere-Button:** In `content/site.json` hat der Menüpunkt `"hervorgehoben": true` und erscheint deshalb orange.

## Logo und Browser-Symbol (Favicon)

- `assets/favicon.svg` ist das Browser-Symbol (Logo-Zeichen auf Dunkelblau), `assets/icon-32.png` die Ersatzgröße für ältere Browser, `assets/icon-180.png` das Symbol für iPhone/iPad.
- Beim Laden und beim Zurückkehren in den Tab läuft ein kurzer Lichtimpuls über das Symbol (Chrome, Edge, Firefox; Safari zeigt es ohne Bewegung). Das Logo oben links bekommt alle paar Sekunden einen Lichtreflex. Beides ist aus, wenn „Bewegung reduzieren“ eingestellt ist.

## Deutsch und Englisch

Der Schalter DE | EN oben rechts wechselt zwischen `#/…` und `#/en/…`. Englische Texte stehen in `content/en/site.json` (Menü, Fußzeile, Newsletter) und `content/en/seiten/start.json` (Startseite). Seiten ohne englische Datei werden auf Deutsch angezeigt. Für eine weitere englische Seite: deutsche Datei nach `content/en/seiten/` kopieren, übersetzen und in `content/en/site.json` unter `seiten` den Pfad bei `datei` anpassen.

## Startseite: Kennzahlen und Produktkacheln

- Die vier Kennzahlen unten im großen Kopfbereich stehen in `content/seiten/start.json` beim Abschnitt `hero` unter `kennzahlen` (`wert` und `label`). Zahlen zählen beim Laden automatisch hoch; Zusätze wie `+` oder ` h` bleiben stehen.
- Die Produktkacheln kommen aus dem Abschnitt `kategorien` (Gruppen und ihre Einträge, aufklappbar). Das Schaltzeichen jeder Kachel wird automatisch aus dem Namen gewählt (z. B. „Varistor", „Drossel", „Transformator"). Neue Einträge brauchen also nur den Namen.
- Animationen schalten sich ab, wenn im Betriebssystem „Bewegung reduzieren" eingestellt ist.

## Häufige Aufgaben

**Telefonnummer oder Adresse ändern:** `content/site.json` → Block `firma`. Wirkt überall (Kopf, Fußzeile, Kontakt).

**Neue Stellenanzeige:** In `content/jobs.json` unter `eintraege` einen vorhandenen Job kopieren, `slug` (Teil der Adresse, nur Kleinbuchstaben und Bindestriche), Titel und Listen anpassen. Löschen = Block entfernen.

**Neuer Blogbeitrag:** In `content/blog.json` unter `eintraege` einen Beitrag oben einfügen (`slug`, `titel`, `datum` im Format JJJJ-MM-TT, `kategorie`, `bild`, `inhalt`). Er erscheint automatisch in der Blogliste und auf der Startseite.

**Neuer Hersteller:** `content/seiten/hersteller.json` → Liste `hersteller`, Eintrag kopieren und anpassen.

**Ansprechpartner ändern:** `content/seiten/kontakt.json` → Abschnitt `personen`.

**Menüpunkt ändern:** `content/site.json` → `navigation`. Eine neue Seite braucht zusätzlich eine Datei in `content/seiten/` und einen Eintrag unter `seiten`.

## Kontaktformular einschalten

Das Formular braucht keinen eigenen Server, sondern einen Formular-Dienst, der die Eingaben per E-Mail weiterleitet.
Geeignet sind z. B. Formspree, Web3Forms, Netlify Forms oder eine kleine Mail-Funktion beim Hoster. Wichtig: einen Anbieter mit Auftragsverarbeitungsvertrag (AVV) und Servern in der EU wählen.

1. Beim Dienst ein Formular anlegen, Empfänger z. B. info@beckmann-elektronik.de.
2. Die Adresse, die der Dienst anzeigt, in `content/site.json` bei `formulare.endpoint` eintragen.
3. Solange das Feld leer ist, läuft das Formular im Vorschau-Modus und sendet nichts.

Die Felder des Formulars stehen in `formulare.anfrage`. `"pflicht": true` macht ein Feld zum Pflichtfeld. Ein unsichtbares Spam-Feld und die Datenschutz-Zustimmung sind schon eingebaut.
Über den Katalog kommt man per Klick auf „Anfragen" direkt ins Formular, mit vorausgefüllter Artikelnummer.

## Artikelkatalog aktualisieren

`content/katalog.json` enthält zurzeit nur 40 Beispielartikel. Den vollständigen Katalog (ca. 49.800 Artikel) erzeugt:

```
python3 tools/katalog_export.py
```

Das funktioniert, solange der alte Shop noch erreichbar ist. Danach pflegt man den Katalog am besten als Export aus der Warenwirtschaft (gleiche Felder: `nr`, `hersteller`, `gruppe`, `beschreibung`).

## Fehler finden

Wenn eine Seite nach einer Änderung nicht mehr lädt, zeigt die Website einen Hinweis mit dem Dateinamen.
Fast immer fehlt ein Komma zwischen zwei Einträgen, ein Anführungszeichen ist nicht geschlossen, oder nach dem letzten Eintrag steht ein überzähliges Komma.
Prüfen kann man eine Datei z. B. auf jsonlint.com. Ein Editor wie VS Code markiert solche Fehler sofort.

## Veröffentlichen

Den ganzen Ordner auf einen beliebigen Webspace hochladen (z. B. den vorhandenen Hoster, Netlify, Cloudflare Pages oder GitHub Pages). Mehr braucht es nicht.
**Lokal ansehen (Windows):** im Ordner `Vorschau starten.bat` doppelklicken. Der Browser öffnet die Website unter http://localhost:8080; nach jeder Änderung an einer JSON-Datei reicht F5. Ein Doppelklick auf `index.html` funktioniert nicht, weil der Browser Dateien vom Datenträger nicht nachladen darf. (Mac/Linux: im Ordner `python3 -m http.server` starten und http://localhost:8000 öffnen.)

Mit GitHub und Netlify geht es noch bequemer: JSON-Datei direkt auf github.com bearbeiten, speichern, und die Website ist eine Minute später aktualisiert.

## Vor dem Start erledigen

- [ ] **Datenschutzerklärung** aktualisieren: Sie nennt noch Borlabs, Matomo, Google Maps und Sendinblue. Die neue Seite nutzt YouTube-Videos (Schriften liegen lokal, kein Google Fonts mehr), den Formular-Dienst und den Newsletter-Dienst (rapidmail/emailsys).
- [ ] **Bilder** der Blogbeiträge und übrigen Seiten von der alten Domain in `assets/bilder/` kopieren und die Adressen in den JSON-Dateien anpassen (Startseite, Hersteller-Logos und Kontakt-Fotos sind schon lokal).
- [ ] **Zeitleiste** auf „Über uns" füllen: Auf der alten Seite stand dort Platzhaltertext (Lorem ipsum).
- [ ] **Erklärung zur Barrierefreiheit** prüfen.
- [ ] **Formular-Endpoint** eintragen und Testanfrage schicken.
- [ ] **Vollständigen Katalog** exportieren.
- [ ] Alte Adressen (z. B. `/kontakt/`) per Weiterleitung beim Hoster auf die neuen (`/#/kontakt`) umleiten.
