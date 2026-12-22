# Add-on: Drucken vom Handy

Das PrintHub-Add-on druckt MakerWorld-Modelle vom Handy auf einem Bambu-Lab-Drucker. Es lädt das Modell herunter, slict es in Home Assistant, zeigt Druckzeit, Filamentverbrauch und die Zuordnung zu den AMS-Slots und startet den Druck über ha-bambulab erst, nachdem du bestätigt hast. Es läuft nur über Ingress (ein Panel „PrintHub“ in der Seitenleiste) und öffnet keinen Port. Das Panel folgt der Sprache deines Home-Assistant-Benutzers (Englisch, Tschechisch, Deutsch; andere Sprachen fallen auf Englisch zurück).

Es benötigt Home Assistant OS oder Supervised. Das Add-on ist optional: Die [Integration](installation.md) funktioniert auch ohne.

## Installation

1. **Einstellungen, Add-ons, Add-on-Store, Menü mit den drei Punkten, Repositories**, füge `https://github.com/matata86/printhub` hinzu.
2. Installiere **PrintHub**, starte es und öffne das Panel in der Seitenleiste.
3. Installiere den Slicer (siehe Voraussetzungen) und prüfe `slicer_url`.

## So funktioniert es

1. Melde dich mit einem E-Mail-Code bei deinem Bambu- / MakerWorld-Konto an (das Token wird nur in `/data/auth.json` gespeichert, das Passwort wird nie gespeichert).
2. Wähle ein Modell (Suche, Beliebt, Likes, Sammlungen) oder füge einen Link ein. Du kannst ein Modell auch aus der MakerWorld-App an Home Assistant teilen oder eine eigene 3MF- oder STL-Datei hochladen.
3. Das Add-on lädt das Modell herunter, slict es und zeigt Druckzeit, Filament und die Zuordnung zu den AMS-Slots.
4. Der Druck startet erst, nachdem du im Panel oder mit der Schaltfläche in der Benachrichtigung bestätigt hast.

Der Reiter Aufträge zeigt auch die Druckdateien, die schon im Drucker liegen (Abschnitt „Im Drucker“). Tippe auf eine Datei, um sie ohne erneutes Slicen druckbereit zu machen.

Während eines Drucks sendet das Add-on eine Live-Benachrichtigung (Fortschritt, Restzeit, Modellcover), wenn `notify_service` gesetzt ist, und zeichnet eine Statuskarte unter `/media/p2s/karta.png` neu (in Home Assistant mit einer `local_file`-Kamera anzeigen, zum Beispiel in einem Bild-Widget).

## Gridfinity-Boxen

Der Reiter **Boxen** entwirft Gridfinity-Boxen (Raster 42 mm, Höhe in Schritten von 7 mm, höchstens 6 × 6 Felder und 33 Einheiten Höhe, 235 mm mit Stapellippe; der Editor bietet Höhen in Dreierschritten) ohne Modellieren:

1. Stelle Breite, Tiefe und Höhe ein. Mit einem Klick auf die Rasterlinien im Grundriss fügst du Trennwände hinzu oder entfernst sie, oder du gibst ihre Zahl unter **Reihen und Fächer** an. Seltener genutzte Einstellungen sind eingeklappt, die Kopfzeile zeigt, was darin eingestellt ist. Ein Klick auf eine Trennwand zwischen den Reihen entfernt nur den angeklickten Teil, ein Klick in die Lücke setzt ihn zurück. Änderungen machst du mit der Schaltfläche Rückgängig oder Strg+Z rückgängig und mit Wiederholen oder Strg+Y erneut.
2. Für Batterien wähle **Batterien** und den Typ und klicke in ein Fach. AA, AAA, 18650, 21700 und 9V stehen aufrecht in gleichmäßig verteilten Löchern in einem geschlossenen Block mit geringer Füllung, so fällt kein Schmutz dazwischen, Knopfzellen (CR2032, auch CR1632, und LR44) stehen hochkant in Schlitzen in einer durchgehenden Reihe. Ist die Box dafür zu niedrig oder das Fach zu flach, vertieft der Editor die Reihe auf Kosten der benachbarten. Die Seite zeigt die Gesamthöhe mit Batterien: Vergleiche sie mit deiner Schublade. Auf eine solche Box lässt sich nichts stapeln.
3. Für Werkzeug und Kleinteile wähle **Vollblock mit Aussparungen**, klicke in ein Fach und füge Kreise, Ellipsen, Rechtecke, Langlöcher oder Sechskante hinzu. Ziehe sie im Grundriss, stelle Maße, Tiefe und Winkel ein oder verteile Kopien gleichmäßig. Die Maße gelten für die Aussparung, rechne also etwas Spiel dazu. Nur ein rechteckiges Fach kann gefüllt werden.
4. Wähle das Filament der Box und des Randes: einen AMS-Slot oder **Anderes** für eine Spule, die nicht im AMS ist (aus dem Lager der PrintHub-Integration oder eigenes Material und Farbe). Lege sie vor dem Druckstart ins AMS ein. Beide Filamente müssen aus demselben Material sein.
5. **Diese Box slicen**, oder sammle mit **Zum Druck hinzufügen** mehrere Boxen und slice sie als einen Auftrag. Reicht eine Platte nicht, entstehen mehrere.
6. Am Computer kannst du statt des Slicens in Home Assistant **In Bambu Studio öffnen** wählen. Der Browser fragt, ob Studio gestartet werden soll, und Studio warnt vor einer Datei aus unbekannter Quelle; bestätige beides. Studio braucht das installierte Netzwerk-Plugin und muss die Adresse erreichen, unter der du Home Assistant geöffnet hast. Der Link zur Datei gilt 15 Minuten.

**Wabenmuster** setzt sechseckige Löcher in Wände und Trennwände: Werkzeug wählen und auf eine Wand oder Trennwand klicken, oder **Waben überall** einschalten. Wände gefüllter Fächer bleiben massiv, eine verbundene Seite hat keine Wand.

**Grundplatten für ein Regal**: Oben auf der Seite umschalten, Breite und Tiefe des Regals eingeben, die Seite für den Rest wählen (oder halb auf jede Seite, dann sitzt das Raster mittig) und ob daraus ein fester Rand oder schmale Felder (ab 15 mm) werden, dazu die Befestigung: nur gelegt oder geklebt, Senkkopfschrauben Ø3 (Kopf bis 6 mm) oder Magnete 6 × 2 für ein Metallregal. Das Add-on teilt das Regal in Platten, die auf die Druckplatte passen, und legt 30 mm lange Verbinder bei, die sie an jeder Feldgrenze von unten halten. Platten und Verbinder aus derselben Version drucken. Schrauben und Magnete sitzen nahe den vier Ecken jeder Platte; eine ein Feld breite Platte hat keine. Boxen für schmale Felder entstehen mit **Schmale rechte Spalte** und **Schmale hintere Reihe**; die Regalkarte bietet dafür eine Taste mit dem genauen Maß. Für einen Rest links oder vorn werden die Boxen nicht gespiegelt (die schmale Spalte ist immer rechts, die Reihe hinten).

Mit der Schaltfläche in der Ecke der Vorschau vergrößerst du sie; in der großen Vorschau drehst du die Box durch Ziehen und zoomst mit dem Mausrad oder zwei Fingern.

| Batterie | Gesamthöhe mit Batterien | Niedrigste Box |
|---|---|---|
| AA | 56,3 mm | 3 Einheiten |
| AAA | 49,7 mm | 3 Einheiten |
| 9V | 49,5 mm | 3 Einheiten |
| 18650 | 76,8 mm | 3 Einheiten |
| 21700 | 80,8 mm | 3 Einheiten |
| CR2032, CR1632 | 25,8 mm | 3 Einheiten |
| LR44 | 17,4 mm | 3 Einheiten |

Eine Box mit mehr als 6 Feldern besteht aus zwei oder mehr Teilen: Öffne unter **Weitere Box verbinden** die Seiten, die zusammengehören. Klammern für den Boden und zwei Keile (einer in jeder Ecke, so lang wie die Box hoch ist) kommen automatisch zum Druck dazu. **Schmale rechte Spalte** und **Schmale hintere Reihe** machen die letzte Spalte oder die hintere Reihe 15 bis 41,9 mm breit (Standard 39,5 mm), für Schubladen oder Regale, deren Maß kein Vielfaches von 42 mm ist.

**Schilder**: Unter **Schilder** einen Text (höchstens 24 Zeichen) für ein leeres Fach eintragen, das mindestens 39 mm breit ist, in einer Box ab Höhe 3. Die 36 × 12 mm große Karte sitzt hinten im Fach, so bleiben auch die hinteren Reihen lesbar. **Liegend** wird sie von vorn auf eine Leiste geschoben und von oben gelesen (Schublade), **stehend** von oben in eine Tasche gesteckt und von vorn gelesen (Regal). Hinter dem Fach muss eine Wand sein; hat sie einen Ausschnitt, sitzt die Karte darunter. Die Karten werden auf einer eigenen Platte in zwei Farben gedruckt (Text in der Randfarbe).

**Griffausschnitt**: Das Werkzeug **Ausschnitt** wählen, Tiefe (¼ bis zum Boden) und Breite einstellen und auf die Vorderkante oder eine Trennwand zwischen den Reihen klicken. Ein zweiter Klick mit denselben Einstellungen stellt die Wand wieder her. Die Wand muss mindestens 28 mm breit sein.

## Voraussetzungen

- Die Integration ha-bambulab (3.0.0-beta2 oder neuer) mit dem Drucker im Modus LAN Only + Developer Mode.
- Das Add-on Bambu Studio API als Slicer, aus dem Drittanbieter-Repository [giorgioparri/homeassistant-addons](https://github.com/giorgioparri/homeassistant-addons), erreichbar unter `slicer_url`. Es gehört nicht zu PrintHub.
- Ein im Drucker eingelegter Speicher (sonst schlägt der Upload mit Fehler 553 fehl).
- Optional: die PrintHub-Integration; ihre Slot-Sensoren ergänzen die AMS-Slots um die verbleibenden Gramm.

## Optionen

| Option | Bedeutung |
|---|---|
| `printer_serial` | Seriennummer des Druckers, wie ha-bambulab sie kennt. Leer = der erste gefundene ha-bambulab-Drucker. Die Entitäten des Druckers werden über die Entitätsregistrierung gefunden, ihre Entity-IDs und Sprache spielen also keine Rolle. |
| `printer_host`, `printer_access_code` | IP-Adresse des Druckers und sein LAN-Zugangscode (am Drucker-Display zu sehen). Sind beide gesetzt, zeigt die Liste „Im Drucker“ den tatsächlichen Inhalt des Druckerspeichers (Stammverzeichnis und `/cache`, per FTPS im lokalen Netz gelesen), und eine Datei, die schon auf der Karte liegt, wird ohne Hochladen gedruckt. Leer = die Liste fällt auf den Druckverlauf von ha-bambulab zurück. |
| `notify_service` | Notify-Dienst deines Handys (ohne `notify.`). Leer = keine Benachrichtigungen. |
| `allowed_user_id` | ID des Home-Assistant-Benutzers, dessen Aktionen aus Benachrichtigungen (Drucken, Abbrechen) und MakerWorld-Freigaben akzeptiert werden. Leer = das Ereignis muss von einem Home-Assistant-Administrator kommen (jedes `mobile_app`-Gerät kann ein Ereignis auslösen, deshalb wird der Absender geprüft). |
| `slicer_url` | Adresse der Slicer-API. |
| `default_timelapse`, `default_bed_leveling` | Standardoptionen für den Druck. |

## MakerWorld

!!! warning "Inoffizieller Client"
    MakerWorld hat keine offizielle API. Das Add-on ist ein unabhängiger, inoffizieller Client, der **dein eigenes** Konto verwendet und jederzeit aufhören kann zu funktionieren, wenn MakerWorld seine Website ändert. Es respektiert die Limits der Website und umgeht sie nicht: Bei einem Captcha (HTTP 418) kommuniziert es 6 Stunden lang nicht mehr mit MakerWorld, und beim Erreichen des täglichen Download-Limits zeigt es eine Meldung. Prüfe vor dem Drucken oder Teilen die Lizenz jedes Modells. Das Projekt steht in keiner Verbindung zu MakerWorld oder Bambu Lab.

## Hinweise

- Das Slicing verwendet die Profile für Bambu Lab P2S mit 0,4-mm-Düse. Andere Druckermodelle lassen sich überwachen, das Slicing dafür wird aber noch nicht unterstützt.
- Geänderte 3MF-Dateien bleiben auf deinem Server (`/data/jobs`, `/media/ha-bambulab`) und werden nirgendwohin hochgeladen.
- Den Statussensor für die Uhr liefert die Integration, nicht das Add-on, siehe [Uhr-App](watch.md).
