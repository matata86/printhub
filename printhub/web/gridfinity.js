/* Gridfinity box editor (#/gridfinity). Uses the helpers of app.js; the server draws the box (POST api/gridfinity/preview). */
'use strict';

const GRID_I18N = {
  cs: {
    'Box for the narrow row ({mm} mm)': 'Krabička do úzké řady ({mm} mm)',
    'Box for the narrow column ({mm} mm)': 'Krabička do úzkého sloupce ({mm} mm)',
    'Lip and label text': 'Lem a text cedulek',
    'A label needs an empty compartment at least 39 mm wide, a wall behind it and height 3 or more.': 'Cedulka potřebuje prázdnou přihrádku širokou aspoň 39 mm, za ní stěnu a výšku 3 a víc.',
    'Row {r}, compartment {c}': 'Řada {r}, přihrádka {c}',
    'The card sits at the back of the compartment, so the back rows stay readable too. It is printed separately with the text in the second color.': 'Kartička sedí vzadu v přihrádce, takže je vidět i ve druhé řadě. Tiskne se zvlášť, text druhou barvou.',
    'Labels': 'Cedulky',
    'Cut-out': 'Výřez',
    'Depth of the cut-out': 'Hloubka výřezu',
    'Width of the cut-out': 'Šířka výřezu',
    'to the floor': 'ke dnu',
    'full width': 'celá šířka',
    'Click the front edge or a divider between rows to cut it out for your hand. Click again with the same depth and width to put the wall back.': 'Klikni na přední okraj nebo na přepážku mezi řadami a vyřízne se otvor pro ruku. Druhý klik se stejnou hloubkou a šířkou stěnu vrátí.',
    'There is no wall to cut out.': 'Tady není žádná stěna na výřez.',
    'This wall is too narrow for a cut-out.': 'Tahle stěna je na výřez moc úzká.',
    'Lying, for a drawer': 'Naležato, do šuplíku',
    'Upright, for a shelf': 'Nastojato, do police',
    'How the card sits': 'Jak kartička sedí',
    'Row depth in mm': 'Hloubka řady v mm',
    'Column width in mm': 'Šířka sloupce v mm',
    'For what is left at the back of the drawer': 'Na to, co zbude vzadu v šuplíku',
    'For what is left at the drawer wall': 'Na to, co zbude u stěny šuplíku',
    'Narrow back row': 'Úzká zadní řada',
    'Boxes': 'Krabičky',
    'Gridfinity boxes': 'Krabičky Gridfinity',
    'Width': 'Šířka', 'Depth': 'Hloubka', 'Height': 'Výška', 'Rows': 'Řady',
    'Less: {name}': 'Méně: {name}', 'More: {name}': 'Více: {name}',
    'Row {n}': 'Řada {n}', 'Row {n} (front)': 'Řada {n} (vpředu)', 'Row {n} (back)': 'Řada {n} (vzadu)',
    'Compartments in each row': 'Přihrádky v řadách',
    '{w} × {d} × {h} mm.': '{w} × {d} × {h} mm.',
    '{h} mm with the batteries in, no other box fits on top.': 'S bateriemi celkem {h} mm, další krabička se na ni nepostaví.',
    'Undo': 'Zpět', 'Redo': 'Vpřed',
    'A joined side has no wall.': 'Napojovaná strana nemá stěnu.',
    'Honeycomb': 'Voština',
    'Honeycomb everywhere': 'Voština všude',
    'Holes in every wall and divider, saves material': 'Díry ve všech stěnách a přepážkách, šetří materiál',
    'Click a wall or a divider to give it honeycomb holes, click again to make it solid. Walls of filled compartments stay solid.': 'Klikněte na stěnu nebo přepážku a dostane voštinové díry, dalším klikem bude zase plná. Stěny vyplněných přihrádek zůstávají plné.',
    'Plan of the shelf': 'Plán police',
    'Print the baseplates': 'Vytisknout desky',
    '{x} × {y} cells, {n} pieces and {c} connectors + 2 spare. Left over: {rx} × {ry} mm.': '{x} × {y} polí, {n} desek a {c} spojek + 2 náhradní. Zbytek: {rx} × {ry} mm.',
    'Baseplates for a shelf': 'Desky do police',
    'Cut into pieces for the plate, joined from below by connectors.': 'Rozdělené na kusy podle podložky tiskárny, zespodu je drží spojky.',
    'solid edge': 'pevný okraj',
    'narrow cells (from 15 mm)': 'úzká řada (od 15 mm)',
    'Shelf width in mm': 'Šířka police v mm',
    'Shelf depth in mm': 'Hloubka police v mm',
    'Left over in width': 'Zbytek na šířku',
    'Left over in depth': 'Zbytek do hloubky',
    'on the side': 'na straně',
    'Fixing': 'Uchycení',
    'just laid or tape': 'jen položené nebo páska',
    'countersunk screws Ø3 (head up to 6 mm)': 'zápustné vruty Ø3 (hlava do 6 mm)',
    '6 × 2 magnets, metal shelf': 'magnety 6 × 2, kovová police',
    'Dividers': 'Přepážky',
    'What a click on the plan does': 'Co dělá kliknutí do půdorysu',
    'Click a grid line to add a divider. Click a divider to remove only that part of it, click the gap to put it back. Click an edge to open that side for joining.': 'Klikněte na čáru mřížky: přidá se přepážka. Klik na přepážku odebere jen její část mezi kříženími, klik do mezery ji vrátí. Klik na okraj otevře stranu pro napojení.',
    'Solid with holes': 'Plná výplň s otvory',
    'Click a compartment to fill it with a solid block, then add holes to it below.': 'Klikněte do přihrádky: vyplní se plným blokem. Otvory do ní přidáte níže pod půdorysem.',
    'solid': 'plná',
    'Holes in the block': 'Otvory ve výplni',
    'Add a hole': 'Přidat otvor',
    'Circle': 'Kruh', 'Ellipse': 'Elipsa', 'Rectangle': 'Obdélník', 'Oval slot': 'Ovál', 'Hexagon': 'Šestihran',
    'Drag a hole on the plan to move it, or use the arrow keys. Holes may overlap. The sizes are those of the hole, add some clearance to the size of the tool.': 'Otvor přesunete tažením v půdorysu nebo šipkami. Otvory se mohou překrývat. Rozměry jsou rozměry otvoru, k velikosti nářadí přidejte vůli.',
    'Diameter': 'Průměr', 'Across flats': 'Přes plošky', 'Hole width': 'Šířka otvoru', 'Hole length': 'Délka otvoru', 'Hole depth': 'Hloubka otvoru', 'Angle': 'Natočení',
    'Center from the left': 'Střed zleva', 'Center from the front': 'Střed zepředu',
    'How many': 'Počet', 'Arrange evenly': 'Rozmístit rovnoměrně',
    'Arranges copies of the selected hole, other holes stay where they are.': 'Rozmístí kopie vybraného otvoru, ostatní otvory zůstanou na místě.',
    'Only {n} fit.': 'Vejde se jich jen {n}.',
    'Copy': 'Kopírovat', 'Delete the hole': 'Smazat otvor', 'Remove the filling': 'Odebrat výplň',
    'Remove the filling with all its holes?': 'Odebrat výplň i se všemi otvory?',
    'Remove the solid filling first.': 'Nejdřív odeberte plnou výplň.',
    'This hole reaches out of the free area and will be cut off.': 'Otvor přesahuje volnou plochu a ořízne se.',
    'Hole {n}: {what}': 'Otvor {n}: {what}',
    'Only a rectangular compartment can be filled.': 'Vyplnit jde jen obdélníková přihrádka.',
    'Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.': 'Klikněte do přihrádky: vytvoří se v ní místa na {type} nastojato. Dalším kliknutím se zruší.',
    'Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.': 'Klikněte do přihrádky: vytvoří se v ní štěrbiny na {type} na hraně. Dalším kliknutím se zruší.',
    'CR2032 and 1632': 'CR2032 a 1632',
    'Plan of the box': 'Půdorys krabičky',
    'front of the shelf': 'přední strana police',
    'front of the drawer': 'přední strana šuplíku',
    'Row {r}, compartment {c}: {what}': 'Řada {r}, přihrádka {c}: {what}',
    'Preview': 'Náhled',
    'Box preview, rotate with the arrow keys or by dragging': 'Náhled krabičky, otáčí se šipkami nebo tažením',
    'Enlarge the preview': 'Zvětšit náhled', 'Close': 'Zavřít',
    'Drag to rotate, scroll or pinch to zoom.': 'Tažením otočíte, kolečkem nebo dvěma prsty přiblížíte.',
    'Open in Bambu Studio': 'Otevřít v Bambu Studiu', 'Nothing opened? Click here.': 'Nic se neotevřelo? Klikněte sem.',
    'Bambu Studio is opening. Confirm that you trust the file.': 'Otevírá se Bambu Studio. Potvrďte v něm, že souboru věříte.',
    'This browser cannot show the 3D preview.': 'Tento prohlížeč neumí zobrazit 3D náhled.',
    'Shape': 'Tvar',
    'Narrow right column': 'Úzký pravý sloupec',
    'Scoop': 'Náběh na vybírání',
    'Rounded front of each compartment': 'Zaoblená přední strana přihrádek',
    'Lip in another color': 'Lem jinou barvou',
    'One filament change near the end of the print': 'Jedna výměna filamentu ke konci tisku',
    'Join another box': 'Napojit další krabičku',
    'Left': 'Vlevo', 'Right': 'Vpravo', 'Front': 'Vpředu', 'Back side': 'Vzadu', 'Half on each side': 'Napůl na obě strany',
    'The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.': 'Na otevřené straně nebude stěna. Druhá krabička potřebuje stejnou výšku, stejně dlouhou stranu a otevřenou protější stranu. Sponky a klínky se k tisku přidají samy.',
    'Make the counterpart': 'Přejít na protikus',
    'The opposite sides are open now, change the dividers as you like.': 'Otevřené strany jsou prohozené, přepážky si můžete upravit.',
    'Box filament': 'Filament krabičky',
    'Other': 'Jiný', 'Filament that is not in the AMS': 'Filament, který není v AMS', 'From the stock': 'Ze skladu', 'Own material and color': 'Vlastní materiál a barva', 'Material': 'Materiál', 'Color': 'Barva',
    'Load this filament into the AMS before you start the print.': 'Před spuštěním tisku vložte tento filament do AMS.',
    'The box and the lip must be printed from the same material.': 'Krabička a lem musí být ze stejného materiálu.',
    'This box': 'Tato krabička',
    'Box': 'Krabička', 'What to make': 'Co vyrobit', 'Batteries': 'Baterie', 'Battery type': 'Typ baterie', 'Rows and compartments': 'Řady a přihrádky', 'Baseplate filament': 'Filament desek',
    'Name (optional)': 'Název (nepovinný)',
    'Pieces': 'Kusů',
    'Add to print': 'Přidat k tisku',
    'Saved as {name}.': 'Uloženo jako {name}.',
    'Added to the print list.': 'Přidáno k tisku.',
    'To print': 'K tisku',
    'Everything goes into one job, on several plates when needed.': 'Všechno půjde do jedné úlohy, podle potřeby na víc desek.',
    'Slice this box': 'Naslicovat tuto krabičku',
    'Slice the list ({n}×)': 'Naslicovat seznam ({n} ks)',
    'Clear the list': 'Vyprázdnit seznam',
    'Clear the print list?': 'Vyprázdnit seznam k tisku?',
    'Remove {name}': 'Odebrat {name}',
    'Open {name}': 'Otevřít {name}',
    'Saved boxes': 'Uložené krabičky',
    'Nothing saved yet.': 'Zatím nic uloženého.',
    'Delete the saved box?': 'Smazat uloženou krabičku?',
    '{n} compartment|{n} compartments': '{n} přihrádka|{n} přihrádky|{n} přihrádek',
    'joined: {sides}': 'napojení: {sides}',
  },
  de: {
    'Box for the narrow row ({mm} mm)': 'Box für die schmale Reihe ({mm} mm)',
    'Box for the narrow column ({mm} mm)': 'Box für die schmale Spalte ({mm} mm)',
    'Lip and label text': 'Rand und Schildertext',
    'A label needs an empty compartment at least 39 mm wide, a wall behind it and height 3 or more.': 'Ein Schild braucht ein leeres Fach von mindestens 39 mm Breite, eine Wand dahinter und Höhe 3 oder mehr.',
    'Row {r}, compartment {c}': 'Reihe {r}, Fach {c}',
    'The card sits at the back of the compartment, so the back rows stay readable too. It is printed separately with the text in the second color.': 'Die Karte sitzt hinten im Fach, so bleiben auch die hinteren Reihen lesbar. Sie wird separat gedruckt, der Text in der zweiten Farbe.',
    'Labels': 'Schilder',
    'Cut-out': 'Ausschnitt',
    'Depth of the cut-out': 'Tiefe des Ausschnitts',
    'Width of the cut-out': 'Breite des Ausschnitts',
    'to the floor': 'bis zum Boden',
    'full width': 'ganze Breite',
    'Click the front edge or a divider between rows to cut it out for your hand. Click again with the same depth and width to put the wall back.': 'Klicke auf die Vorderkante oder eine Trennwand zwischen den Reihen, um einen Griffausschnitt zu machen. Ein zweiter Klick mit derselben Tiefe und Breite stellt die Wand wieder her.',
    'There is no wall to cut out.': 'Hier gibt es keine Wand für einen Ausschnitt.',
    'This wall is too narrow for a cut-out.': 'Diese Wand ist zu schmal für einen Ausschnitt.',
    'Lying, for a drawer': 'Liegend, für die Schublade',
    'Upright, for a shelf': 'Stehend, für das Regal',
    'How the card sits': 'Lage der Karte',
    'Row depth in mm': 'Reihentiefe in mm',
    'Column width in mm': 'Spaltenbreite in mm',
    'For what is left at the back of the drawer': 'Für den Rest hinten in der Schublade',
    'For what is left at the drawer wall': 'Für den Rest an der Schubladenwand',
    'Narrow back row': 'Schmale hintere Reihe',
    'Boxes': 'Boxen',
    'Gridfinity boxes': 'Gridfinity-Boxen',
    'Width': 'Breite', 'Depth': 'Tiefe', 'Height': 'Höhe', 'Rows': 'Reihen',
    'Less: {name}': 'Weniger: {name}', 'More: {name}': 'Mehr: {name}',
    'Row {n}': 'Reihe {n}', 'Row {n} (front)': 'Reihe {n} (vorne)', 'Row {n} (back)': 'Reihe {n} (hinten)',
    'Compartments in each row': 'Fächer je Reihe',
    '{w} × {d} × {h} mm.': '{w} × {d} × {h} mm.',
    '{h} mm with the batteries in, no other box fits on top.': 'Mit Batterien {h} mm, darauf passt keine weitere Box.',
    'Undo': 'Rückgängig', 'Redo': 'Wiederholen',
    'A joined side has no wall.': 'Eine verbundene Seite hat keine Wand.',
    'Honeycomb': 'Wabenmuster',
    'Honeycomb everywhere': 'Waben überall',
    'Holes in every wall and divider, saves material': 'Löcher in allen Wänden und Trennwänden, spart Material',
    'Click a wall or a divider to give it honeycomb holes, click again to make it solid. Walls of filled compartments stay solid.': 'Klicken Sie auf eine Wand oder Trennwand, um sie mit Waben zu versehen, erneut klicken macht sie massiv. Wände gefüllter Fächer bleiben massiv.',
    'Plan of the shelf': 'Plan des Regals',
    'Print the baseplates': 'Grundplatten drucken',
    '{x} × {y} cells, {n} pieces and {c} connectors + 2 spare. Left over: {rx} × {ry} mm.': '{x} × {y} Felder, {n} Platten und {c} Verbinder + 2 Ersatz. Rest: {rx} × {ry} mm.',
    'Baseplates for a shelf': 'Grundplatten für ein Regal',
    'Cut into pieces for the plate, joined from below by connectors.': 'In Stücke für die Druckplatte geteilt, von unten mit Verbindern zusammengehalten.',
    'solid edge': 'fester Rand',
    'narrow cells (from 15 mm)': 'schmale Reihe (ab 15 mm)',
    'Shelf width in mm': 'Regalbreite in mm',
    'Shelf depth in mm': 'Regaltiefe in mm',
    'Left over in width': 'Rest in der Breite',
    'Left over in depth': 'Rest in der Tiefe',
    'on the side': 'auf der Seite',
    'Fixing': 'Befestigung',
    'just laid or tape': 'nur gelegt oder Klebeband',
    'countersunk screws Ø3 (head up to 6 mm)': 'Senkkopfschrauben Ø3 (Kopf bis 6 mm)',
    '6 × 2 magnets, metal shelf': 'Magnete 6 × 2, Metallregal',
    'Dividers': 'Trennwände',
    'What a click on the plan does': 'Was ein Klick in den Grundriss bewirkt',
    'Click a grid line to add a divider. Click a divider to remove only that part of it, click the gap to put it back. Click an edge to open that side for joining.': 'Klicke auf eine Rasterlinie, um eine Trennwand hinzuzufügen. Ein Klick auf eine Trennwand entfernt nur diesen Teil, ein Klick in die Lücke setzt ihn zurück. Ein Klick auf den Rand öffnet die Seite zum Verbinden.',
    'Solid with holes': 'Vollblock mit Aussparungen',
    'Click a compartment to fill it with a solid block, then add holes to it below.': 'Klicke in ein Fach, um es mit einem Vollblock zu füllen. Aussparungen fügst du unten hinzu.',
    'solid': 'voll',
    'Holes in the block': 'Aussparungen im Block',
    'Add a hole': 'Aussparung hinzufügen',
    'Circle': 'Kreis', 'Ellipse': 'Ellipse', 'Rectangle': 'Rechteck', 'Oval slot': 'Langloch', 'Hexagon': 'Sechskant',
    'Drag a hole on the plan to move it, or use the arrow keys. Holes may overlap. The sizes are those of the hole, add some clearance to the size of the tool.': 'Verschiebe eine Aussparung im Grundriss durch Ziehen oder mit den Pfeiltasten. Aussparungen dürfen sich überlappen. Die Maße gelten für die Aussparung, rechne etwas Spiel zum Werkzeug dazu.',
    'Diameter': 'Durchmesser', 'Across flats': 'Schlüsselweite', 'Hole width': 'Breite der Aussparung', 'Hole length': 'Länge der Aussparung', 'Hole depth': 'Tiefe der Aussparung', 'Angle': 'Winkel',
    'Center from the left': 'Mitte von links', 'Center from the front': 'Mitte von vorne',
    'How many': 'Anzahl', 'Arrange evenly': 'Gleichmäßig verteilen',
    'Arranges copies of the selected hole, other holes stay where they are.': 'Verteilt Kopien der ausgewählten Aussparung, andere bleiben an ihrem Platz.',
    'Only {n} fit.': 'Nur {n} passen hinein.',
    'Copy': 'Kopieren', 'Delete the hole': 'Aussparung löschen', 'Remove the filling': 'Füllung entfernen',
    'Remove the filling with all its holes?': 'Füllung mit allen Aussparungen entfernen?',
    'Remove the solid filling first.': 'Entferne zuerst den Vollblock.',
    'This hole reaches out of the free area and will be cut off.': 'Die Aussparung ragt über die freie Fläche hinaus und wird abgeschnitten.',
    'Hole {n}: {what}': 'Aussparung {n}: {what}',
    'Only a rectangular compartment can be filled.': 'Nur ein rechteckiges Fach kann gefüllt werden.',
    'Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.': 'Klicke in ein Fach, um es mit stehenden Plätzen für {type} zu füllen. Ein weiterer Klick entfernt sie.',
    'Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.': 'Klicke in ein Fach, um es mit Schlitzen für hochkant stehende {type} zu füllen. Ein weiterer Klick entfernt sie.',
    'CR2032 and 1632': 'CR2032 und 1632',
    'Plan of the box': 'Grundriss der Box',
    'front of the shelf': 'Vorderseite des Regals',
    'front of the drawer': 'Vorderseite der Schublade',
    'Row {r}, compartment {c}: {what}': 'Reihe {r}, Fach {c}: {what}',
    'Preview': 'Vorschau',
    'Box preview, rotate with the arrow keys or by dragging': 'Vorschau der Box, drehen mit den Pfeiltasten oder durch Ziehen',
    'Enlarge the preview': 'Vorschau vergrößern', 'Close': 'Schließen',
    'Drag to rotate, scroll or pinch to zoom.': 'Ziehen dreht, Mausrad oder zwei Finger zoomen.',
    'Open in Bambu Studio': 'In Bambu Studio öffnen', 'Nothing opened? Click here.': 'Nichts geöffnet? Hier klicken.',
    'Bambu Studio is opening. Confirm that you trust the file.': 'Bambu Studio wird geöffnet. Bestätige dort, dass du der Datei vertraust.',
    'This browser cannot show the 3D preview.': 'Dieser Browser kann die 3D-Vorschau nicht anzeigen.',
    'Shape': 'Form',
    'Narrow right column': 'Schmale rechte Spalte',
    'Scoop': 'Griffrundung',
    'Rounded front of each compartment': 'Abgerundete Vorderseite jedes Fachs',
    'Lip in another color': 'Rand in anderer Farbe',
    'One filament change near the end of the print': 'Ein Filamentwechsel gegen Ende des Drucks',
    'Join another box': 'Weitere Box verbinden',
    'Left': 'Links', 'Right': 'Rechts', 'Front': 'Vorne', 'Back side': 'Hinten', 'Half on each side': 'Halb auf jeder Seite',
    'The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.': 'Die offene Seite hat keine Wand. Die andere Box braucht dieselbe Höhe, eine gleich lange Seite und die gegenüberliegende Seite offen. Klammern und Keile kommen automatisch zum Druck dazu.',
    'Make the counterpart': 'Zum Gegenstück',
    'The opposite sides are open now, change the dividers as you like.': 'Die offenen Seiten sind vertauscht, die Trennwände kannst du anpassen.',
    'Box filament': 'Filament der Box',
    'Other': 'Anderes', 'Filament that is not in the AMS': 'Filament, das nicht im AMS ist', 'From the stock': 'Aus dem Lager', 'Own material and color': 'Eigenes Material und Farbe', 'Material': 'Material', 'Color': 'Farbe',
    'Load this filament into the AMS before you start the print.': 'Lege dieses Filament vor dem Druckstart ins AMS ein.',
    'The box and the lip must be printed from the same material.': 'Box und Rand müssen aus demselben Material gedruckt werden.',
    'This box': 'Diese Box',
    'Box': 'Box', 'What to make': 'Was erstellen', 'Batteries': 'Batterien', 'Battery type': 'Batterietyp', 'Rows and compartments': 'Reihen und Fächer', 'Baseplate filament': 'Filament der Grundplatten',
    'Name (optional)': 'Name (optional)',
    'Pieces': 'Stück',
    'Add to print': 'Zum Druck hinzufügen',
    'Saved as {name}.': 'Gespeichert als {name}.',
    'Added to the print list.': 'Zur Druckliste hinzugefügt.',
    'To print': 'Zu drucken',
    'Everything goes into one job, on several plates when needed.': 'Alles kommt in einen Auftrag, bei Bedarf auf mehrere Platten.',
    'Slice this box': 'Diese Box slicen',
    'Slice the list ({n}×)': 'Liste slicen ({n}×)',
    'Clear the list': 'Liste leeren',
    'Clear the print list?': 'Druckliste leeren?',
    'Remove {name}': '{name} entfernen',
    'Open {name}': '{name} öffnen',
    'Saved boxes': 'Gespeicherte Boxen',
    'Nothing saved yet.': 'Noch nichts gespeichert.',
    'Delete the saved box?': 'Gespeicherte Box löschen?',
    '{n} compartment|{n} compartments': '{n} Fach|{n} Fächer',
    'joined: {sides}': 'verbunden: {sides}',
  },
};

const viewGridfinity = (() => {
  const CELL = 42, EPS = 1e-3, LIP = 3.9, NARROW = 39.5;
  const BATTERIES = ['AA', 'AAA', 'CR2032', 'LR44', '9V', '18650', '21700'];
  const MATERIALS = ['PLA', 'PETG', 'ABS', 'ASA', 'TPU', 'PC', 'PA', 'PVA', 'HIPS']; // KNOWN_TYPES in slicer.py
  const COINS = ['CR2032', 'LR44'], SOLID = 'solid', HEX = 'hex', CUT = 'cut';
  const SHAPES = { circle: 'Circle', ellipse: 'Ellipse', rect: 'Rectangle', slot: 'Oval slot', hex: 'Hexagon' }; // = SHAPES in gridfinity.py
  const SIZES = { circle: [20, 20], ellipse: [30, 20], rect: [30, 15], slot: [30, 12], hex: [15, 15] };
  const FALLBACK = [{ type: 'PETG', color: '#000000' }, { type: 'PETG', color: '#FFFFFF' }];
  const stored = (k, d) => { try { return JSON.parse(localStorage.getItem('gridfinity.' + k)) || d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem('gridfinity.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const mm = (v) => v.toLocaleString(LANG, { maximumFractionDigits: 1 });
  const clamp = (v, lo, hi, step = 1) => Math.min(hi, Math.max(lo, Number.isFinite(+v) && v !== '' ? +(Math.round(v / step) * step).toFixed(3) : lo));

  // Rows front to back: d = depth in cells, x = divider positions in cells, b = filling of each compartment ('' = none, a battery,
  // or a list of holes in a solid block), o = [[from, to]] in cells where the divider behind the row is missing,
  // c = hand openings in that divider [[center in cells, depth %, width %]], S.fc = those in the front wall.
  let S = { nx: 3, ny: 2, height: 3, narrow: false, narrow_y: false, scoop: false, lip: true, join: [false, false, false, false],
    hw: [false, false, false, false], // honeycomb holes: hw = outer walls, hx = vertical dividers of a row, hy = the divider behind it
    fc: [], stand: false, // stand = label cards stand upright
    rows: [{ d: 1, x: [1, 2], b: ['', '', ''], o: [] }, { d: 1, x: [], b: [''], o: [] }] };
  let mode = stored('mode', 'box'), battery = 'AA', name = '', count = 1, tool = '', cut = [50, 75], sel = null, // cut = depth and width in % for the next click, sel = [row, compartment, hole or -1] of the edited block
    list = stored('list', []), slots = stored('slots', [null, null]);
  let past = [], future = [], now = ''; // undo and redo: JSON of [S, name] after every change
  const snap = () => JSON.stringify([S, name]);
  let info = { top: 0, counts: {} }, good = '', error = '', off = null, yaw = -0.45, pitch = 0.75, zoom = 1;
  if (!Array.isArray(list)) list = [];

  // narrow / narrow_y = false, true (39.5 mm) or the width in mm of the last column / back row
  const cellMM = (v) => (!v ? CELL : v === true ? NARROW : v);
  const width = () => S.nx - 1 + cellMM(S.narrow) / CELL; // in cells
  const deep = () => S.ny - 1 + cellMM(S.narrow_y) / CELL;
  const sizes = (x) => [...x, width()].map((v, i) => +(v - (i ? x[i - 1] : 0)).toFixed(6));
  // compartments of neighbouring rows that touch: [compartment of row i, of row i + 1, from, to, divider missing?]
  function touching(i) {
    const at = (r) => sizes(r.x).map((w, k) => [k ? r.x[k - 1] : 0, (k ? r.x[k - 1] : 0) + w]);
    const back = at(S.rows[i + 1]);
    return at(S.rows[i]).flatMap(([a, b], k) => back.map(([c, e], m) => [k, m, Math.max(a, c), Math.min(b, e)])).filter(([, , lo, hi]) => hi - lo > 0.1)
      .map((q) => [...q, covers(S.rows[i].o, q[2], q[3])]);
  }
  const opened = () => S.rows.slice(0, -1).flatMap((_, i) => touching(i).filter((q) => q[4]).map(([k, m]) => [i, k, m]));
  const covers = (list2, lo, hi) => (list2 || []).some(([a, b]) => a < lo + 0.01 && b > hi - 0.01);
  const has = (list2, v) => (list2 || []).some((a) => Math.abs(a - v) < 0.01);
  function setOpen(r, lo, hi, on, key = 'o') {
    if (!on) { r[key] = (r[key] || []).flatMap(([a, b]) => [[a, Math.min(b, lo)], [Math.max(a, hi), b]]).filter(([a, b]) => b - a > 0.1); return; }
    r[key] = [...(r[key] || []), [lo, hi]].sort((a, b) => a[0] - b[0]).reduce((out, [a, b]) => {
      const last = out.at(-1);
      if (last && a < last[1] + 0.01) last[1] = Math.max(last[1], b); else out.push([a, b]);
      return out;
    }, []);
  }
  // compartments merged with this one, front to back; box = it is a rectangle, so that it can be filled
  function merged(i, k, links = opened()) {
    const all = [[i, k]], same = (a, b) => a[0] === b[0] && a[1] === b[1];
    for (const c of all) {
      for (const [r, a, b] of links) {
        const n = same(c, [r, a]) ? [r + 1, b] : same(c, [r + 1, b]) ? [r, a] : null;
        if (n && !all.some((q) => same(q, n))) all.push(n);
      }
    }
    all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const span = ([r, c]) => [c ? S.rows[r].x[c - 1] : 0, c < S.rows[r].x.length ? S.rows[r].x[c] : width()];
    const [lo, hi] = span(all[0]);
    return { all, box: all.every((c, n) => (!n || c[0] !== all[n - 1][0]) && Math.abs(span(c)[0] - lo) < 0.02 && Math.abs(span(c)[1] - hi) < 0.02) };
  }
  function honeycomb() { // as sent to the add-on, or null
    const walls = S.hw.map((v, i) => v && !S.join[i]);
    const x = S.rows.flatMap((r, i) => r.x.flatMap((v, k) => (has(r.hx, v) ? [[i, k + 1]] : [])));
    const y = S.rows.slice(0, -1).flatMap((r, i) => touching(i).filter((q) => !q[4] && covers(r.hy, q[2], q[3])).map(([k, m]) => [i, k, m]));
    return walls.some((v) => v) || x.length || y.length ? { walls, x, y } : null;
  }
  const MIN_CUT = 28.05; // mm of free wall (= _cuts() in gridfinity.py)
  // walls that can be cut out: [row in front or -1, compartment in front of it, behind it, from, to in cells, free mm, list with its cuts, is there a wall?]
  function cuttable(j) {
    const span = (r, i) => { const x = S.rows[r].x, f = CELL - (2.9 + 1.2 * x.length) / width(); return [(i ? x[i - 1] : 0) * f + 1.2 * i, (i < x.length ? x[i] : width()) * f + 1.2 * i]; };
    if (j < 0) return sizes(S.rows[0].x).map((w, k) => { const [a, b] = span(0, k), x = k ? S.rows[0].x[k - 1] : 0; return [-1, 0, k, x, x + w, b - a, S.fc, !S.join[2]]; });
    return touching(j).map(([i, k, lo, hi, gone]) => { const [a, b] = span(j, i), [c, e] = span(j + 1, k); return [j, i, k, lo, hi, Math.min(b, e) - Math.max(a, c), S.rows[j].c ||= [], !gone]; });
  }
  const cutIn = (q) => q[6].findLast((v) => v[0] > q[3] && v[0] < q[4]);
  const cuts = () => S.rows.flatMap((_, n) => cuttable(n - 1).flatMap((q) => { const v = q[7] && q[5] >= MIN_CUT && cutIn(q); return v ? [[q[0], q[1], q[2], v[1], v[2]]] : []; }));
  const allHex = () => S.hw.every((v, i) => v || S.join[i]) && S.rows.every((r, i) => r.x.every((v) => has(r.hx, v)) && (i === S.rows.length - 1 || touching(i).every((q) => q[4] || covers(r.hy, q[2], q[3]))));
  function setAllHex(on) {
    S.hw = [on, on, on, on];
    S.rows.forEach((r) => { r.hx = on ? [...r.x] : []; r.hy = on ? [[0, width()]] : []; });
  }
  // inner size in mm of merged compartments that form a rectangle and the free area for holes inside it (= area() in gridfinity.scad), from the corner of the plan
  function area(all) {
    const [L, R, F, B] = S.join, at = (parts, total, full, i) => total * parts.slice(0, i).reduce((a, v) => a + v, 0) / full + i * 1.2;
    const across = (r) => width() * CELL - 2.9 + 1.4 * (L + R) - 1.2 * S.rows[r].x.length, along = deep() * CELL - 2.9 + 1.4 * (F + B) - 1.2 * (S.rows.length - 1);
    const depths = S.rows.map((r) => r.d), first = all[0][0], last = all.at(-1)[0], edge = (j) => (j ? 7.5 : 1.5);
    const X = (r, i) => at(sizes(S.rows[r].x), across(r), width(), i);
    const x0 = Math.max(...all.map(([r, i]) => X(r, i))), x1 = Math.min(...all.map(([r, i]) => X(r, i + 1) - 1.2));
    const y0 = at(depths, along, deep(), first), y1 = at(depths, along, deep(), last + 1) - 1.2;
    const [i] = [all[0][1]], end = i === S.rows[first].x.length;
    const a = x0 + (i ? 0 : edge(L)), b = x1 - (end ? edge(R) : 0), c = y0 + (first ? 0 : edge(F)), e = y1 - (last === S.rows.length - 1 ? edge(B) : 0);
    return { x: a + (L ? 0.05 : 1.45), y: c + (F ? 0.05 : 1.45), w: b - a, d: e - c, inner: [x1 - x0, y1 - y0] };
  }
  // a hole = [shape, x, y, width, length, depth, angle]; its outline around [0, 0]
  function outline([kind, , , w, d, , angle]) {
    const c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180), n = kind === 'hex' ? 6 : 48, out = [];
    if (kind === 'rect') out.push([-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]);
    else {
      for (let k = 0; k < n; k++) {
        const u = Math.cos(k * 2 * Math.PI / n), v = Math.sin(k * 2 * Math.PI / n), q = Math.min(w, d) / 2;
        if (kind === 'slot') out.push([q * u + Math.sign(+u.toFixed(6)) * (w / 2 - q), q * v + Math.sign(+v.toFixed(6)) * (d / 2 - q)]);
        else if (kind === 'ellipse') out.push([w / 2 * u, d / 2 * v]);
        else out.push([u, v].map((z) => z * w / 2 / (kind === 'hex' ? Math.cos(Math.PI / 6) : 1)));
      }
    }
    return out.map(([x, y]) => [x * c - y * s, x * s + y * c]);
  }
  const half = (a) => { const p = outline(a); return [0, 1].map((k) => Math.max(...p.map((q) => Math.abs(q[k])))); }; // all shapes are symmetrical
  const deepest = () => S.height * 7 - 6.75; // divider height minus the floor
  const tooBig = (a, o) => { const [w, d] = half(a); return 2 * w > o.w + 0.01 || 2 * d > o.d + 0.01; };
  function keepIn(a, o) {
    const [w, d] = half(a), put = (v, r, size) => (2 * r >= size ? size / 2 : Math.min(size - r, Math.max(r, v)));
    a[1] = +put(a[1], w, o.w).toFixed(2); a[2] = +put(a[2], d, o.d).toFixed(2);
    a[5] = Math.min(a[5], deepest());
  }
  // centers for n copies of a hole, evenly spaced over the area and clear of the other holes
  function arrange(a, o, others, n) {
    const [w, d] = half(a).map((v) => v * 2), most = (size, v) => Math.max(1, Math.floor((size + 1.2) / (v + 1.2) + EPS)), blocks = others.map((q) => [q[1], q[2], ...half(q)]);
    let best = [];
    let score = -1e9;
    for (let i = 1; i <= most(o.w, w); i++) {
      for (let j = 1; j <= most(o.d, d); j++) {
        if (i * j > 120) break;
        const gx = (o.w - i * w) / (i + 1), gy = (o.d - j * d) / (j + 1), free = [];
        for (let y = 0; y < j; y++) {
          for (let x = 0; x < i; x++) {
            const q = [gx + w / 2 + x * (w + gx), gy + d / 2 + y * (d + gy)];
            if (!blocks.some(([bx, by, bw, bd]) => Math.abs(bx - q[0]) < bw + w / 2 + 1.2 && Math.abs(by - q[1]) < bd + d / 2 + 1.2)) free.push(q);
          }
        }
        const s = Math.min(free.length, n) * 1e4 - Math.max(0, free.length - n) * 100 - Math.abs(gx - gy);
        if (s > score) { score = s; best = free.slice(0, n); }
      }
    }
    return best;
  }
  const pickFill = (v) => v.find(Array.isArray) || v.find((b) => b) || '';
  function settle() { // after every change: the filling belongs to the front compartment and the label to the back one, holes stay inside
    opened().forEach(([i, k, m]) => {
      const a = S.rows[i].l ||= [], b = S.rows[i + 1].l ||= [];
      if (a[k] && !b[m]) { b[m] = a[k]; a[k] = ''; }
    });
    for (let j = S.rows.length - 2; j >= 0; j--) {
      const r = S.rows[j], next = S.rows[j + 1];
      if (r.x.length !== next.x.length || !r.x.every((v, n) => Math.abs(v - next.x[n]) < EPS) || !touching(j).every((q) => q[4])) continue;
      r.d += next.d; r.o = next.o; r.hy = next.hy; r.c = next.c; r.l = next.l; r.b = r.b.map((v, n) => pickFill([v, next.b[n]])); // nothing is left of the divider
      S.rows.splice(j + 1, 1);
      if (sel && sel[0] > j) sel[0] -= 1;
    }
    const links = opened();
    S.rows.forEach((r, i) => r.b.forEach((b, k) => {
      const m = merged(i, k, links);
      if (!m.box || m.all[0][0] !== i) return;
      const fill = pickFill(m.all.map(([a, c]) => S.rows[a].b[c]));
      m.all.forEach(([a, c], n) => { S.rows[a].b[c] = n ? '' : fill; });
      if (Array.isArray(fill)) { const o = area(m.all); fill.forEach((a) => keepIn(a, o)); }
    }));
    const holes = sel && S.rows[sel[0]] && S.rows[sel[0]].b[sel[1]];
    if (!Array.isArray(holes)) sel = null; else if (sel[2] >= holes.length) sel[2] = -1;
  }
  const data = () => ({ nx: S.nx, ny: S.ny, height: S.height, narrow: S.narrow, ...(S.narrow_y ? { narrow_y: S.narrow_y } : {}), scoop: S.scoop, lip: S.lip, join: [...S.join],
    rows: S.rows.map((r) => [+r.d.toFixed(6), sizes(r.x), ...(r.b.some((v) => v) ? [structuredClone(r.b)] : [])]), ...(opened().length ? { open: opened() } : {}),
    ...(honeycomb() ? { hex: honeycomb() } : {}), ...(cuts().length ? { cuts: cuts() } : {}), ...(labels().length ? { labels: labels(), ...(S.stand ? { stand: true } : {}) } : {}) });
  const even = (n) => Array.from({ length: n - 1 }, (_, i) => width() * (i + 1) / n);
  // grid lines: cell edges and halves
  const lines = (n, size) => Array.from({ length: n * 2 - 1 }, (_, i) => (i + 1) / 2).map((v) => (v > n - 1 ? (n - 1 + size) / 2 : v));
  const linesX = () => lines(S.nx, width()), linesY = () => lines(S.ny, deep());
  const edges = () => { const w = width() * CELL, d = deep() * CELL; return [[0, 0, 0, d], [w, 0, w, d], [0, d, w, d], [0, 0, w, 0]]; };

  function setWidth(nx, narrow) {
    const old = width();
    S.nx = nx; S.narrow = narrow;
    if (narrow) S.join[1] = false;
    const f = width() / old;
    S.rows.forEach((r) => { r.x = r.x.map((x) => x * f); r.o = r.o.map((q) => q.map((x) => x * f)); r.hx = (r.hx || []).map((x) => x * f); r.hy = (r.hy || []).map((q) => q.map((x) => x * f)); r.c = (r.c || []).map(([x, ...v]) => [x * f, ...v]); });
    S.fc = S.fc.map(([x, ...v]) => [x * f, ...v]);
  }
  function setDepth(ny, narrow) {
    const old = deep();
    S.ny = ny; S.narrow_y = narrow;
    if (narrow) S.join[3] = false;
    S.rows.forEach((r) => { r.d *= deep() / old; });
  }
  // label cards: r.l[i] = text of compartment i; only compartments with room for the card at the back are offered and sent (= _labels() in gridfinity.py)
  function labelable() {
    const links = opened(), total = S.rows.reduce((a, r) => a + r.d, 0), cut2 = cuts(), last = S.rows.length - 1;
    return S.rows.flatMap((r, ri) => sizes(r.x).flatMap((w, i) => {
      const across = (width() * CELL - 2.9 - 1.2 * r.x.length) * w / width() - 5 * (S.join[0] && !i) - 5 * (S.join[1] && i === r.x.length), along = (deep() * CELL - 2.9 - 1.2 * last) * r.d / total;
      const room = deepest() * (1 - Math.max(0, ...cut2.filter((q) => q[0] === ri && q[1] === i).map((q) => q[3])) / 100); // below a hand opening
      const no = room < 14 || across < 39 || along < (S.stand ? 14 : 24) || (ri === last && S.join[3]) || links.some(([a, k]) => a === ri && k === i)
        || merged(ri, i, links).all.some(([a, k]) => S.rows[a].b[k]);
      return no ? [] : [[ri, i]];
    }));
  }
  const labels = () => labelable().flatMap(([r, i]) => { const v = ((S.rows[r].l || [])[i] || '').trim(); return v ? [[r, i, v]] : []; });
  function open(box, title) {
    const total = box.rows.reduce((a, r) => a + r[0], 0);
    const { open: links = [], hex, ...rest } = structuredClone(box);
    S = { narrow_y: false, stand: false, ...rest, fc: [], hw: hex ? [...hex.walls] : [false, false, false, false], rows: [] };
    delete S.labels; delete S.cuts;
    sel = null;
    S.rows = box.rows.map(([d, widths, b]) => {
      const sum = widths.reduce((a, v) => a + v, 0);
      let c = 0;
      return { d: d / total * deep(), x: widths.slice(0, -1).map((v) => (c += v) / sum * width()), b: b ? structuredClone(b) : widths.map(() => ''), o: [] };
    });
    links.forEach(([i, k, m]) => { const q = touching(i).find((v) => v[0] === k && v[1] === m); if (q) setOpen(S.rows[i], q[2], q[3], true); });
    if (hex) {
      hex.x.forEach(([i, k]) => { const r = S.rows[i]; (r.hx ||= []).push(r.x[k - 1]); });
      hex.y.forEach(([i, k, m]) => { const q = touching(i).find((v) => v[0] === k && v[1] === m); if (q) setOpen(S.rows[i], q[2], q[3], true, 'hy'); });
    }
    (box.cuts || []).forEach(([i, k, m, ...v]) => { const q = cuttable(i).find((c) => c[1] === k && c[2] === m); if (q) q[6].push([(q[3] + q[4]) / 2, ...v]); });
    (box.labels || []).forEach(([i, k, v]) => { (S.rows[i].l ||= [])[k] = v; });
    name = title || '';
  }
  const label = (b) => b.name ? `${b.name} (${b.nx}×${b.ny}×${b.height})` : [`${b.nx}×${b.ny}×${b.height}`, tn(b.rows.reduce((a, r) => a + r[1].length, 0), '{n} compartment|{n} compartments'),
    [...new Set(b.rows.flatMap((r) => r[2] || []).filter((v) => v).map((v) => (Array.isArray(v) ? t('Solid with holes') : v)))].join(', '),
    b.join.some((v) => v) ? t('joined: {sides}', { sides: [t('Left'), t('Right'), t('Front'), t('Back side')].filter((_, i) => b.join[i]).join(', ') }) : '']
    .filter(Boolean).join(', ');

  // Nearest thing to a click: a compartment (battery tool), an edge, a vertical line inside a row, a part of a divider across
  // or a line for a new one.
  function hit(svg, e) {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x = q.x / CELL, y = deep() - q.y / CELL;
    let from = 0, i = 0;
    while (i < S.rows.length - 1 && y > from + S.rows[i].d) from += S.rows[i++].d;
    const r = S.rows[i];
    if (tool && tool !== HEX && tool !== CUT) return x < 0 || x > width() || y < 0 || y > deep() ? null : { i, cell: r.x.filter((v) => v < x).length };
    const dist = [x * CELL, (width() - x) * CELL, y * CELL, (deep() - y) * CELL], side = dist.indexOf(Math.min(...dist));
    if (dist[side] < -4) return null;
    if (tool === CUT) { // the nearest wall across: the front one or a divider
      let at = 0;
      const [n, Y] = [0, ...S.rows.slice(0, -1).map((q) => (at += q.d))].map((v, k) => [k - 1, v]).sort((a, b) => Math.abs(a[1] - y) - Math.abs(b[1] - y))[0];
      const wall = Math.abs(Y - y) * CELL < 12 && cuttable(n).find((v) => x >= v[3] && x <= v[4]);
      return wall ? { wall, line: [wall[3] * CELL, (deep() - Y) * CELL, wall[4] * CELL, (deep() - Y) * CELL] } : null;
    }
    if (dist[side] < 7) return ((side === 1 && S.narrow) || (side === 3 && S.narrow_y)) && tool !== HEX ? null : { side, line: edges()[side] };
    const borders = [];
    S.rows.slice(0, -1).reduce((a, b) => (borders.push(a + b.d), a + b.d), 0);
    const nearest = (v, grid, own) => [...own, ...grid.filter((j) => !own.some((a) => Math.abs(a - j) < 0.2))].sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
    const X = nearest(x, tool === HEX ? [] : linesX(), r.x), Y = nearest(y, tool === HEX ? [] : linesY(), borders);
    const dx = X == null ? 1e4 : Math.abs(X - x), dy = Y == null ? 1e4 : Math.abs(Y - y);
    if ((dx === 1e4 && dy === 1e4) || (tool === HEX && Math.min(dx, dy) * CELL > 10)) return null; // honeycomb: only an existing divider
    const j = borders.indexOf(Y), part = j < 0 || dx <= dy ? null : touching(j).find(([, , lo, hi]) => x >= lo && x <= hi);
    if (part) return { j, part, line: [part[2] * CELL, (deep() - Y) * CELL, part[3] * CELL, (deep() - Y) * CELL] };
    if (j >= 0 && dy < dx) return null;
    return dx <= dy ? { i, X, line: [X * CELL, (S.ny - from) * CELL, X * CELL, (S.ny - from - r.d) * CELL] }
      : { Y, line: [0, (S.ny - Y) * CELL, width() * CELL, (S.ny - Y) * CELL] };
  }
  // A CR2032 is wider than half a cell: make room for one long row of them at the expense of the neighbour.
  const COIN = 20.8 / CELL;
  function widen(parts, k, ends) {
    const gap = (i) => (i < 0 ? ends[0] ? 6.6 : 1.5 : ends[1] ? 6.6 : 1.5) / CELL;
    const total = parts.reduce((a, v) => a + v, 0), inner = total - (2.9 - 1.4 * (ends[0] + ends[1]) + 1.2 * (parts.length - 1)) / CELL;
    const need = (COIN + (k ? 0 : gap(-1)) + (k < parts.length - 1 ? 0 : gap(1))) * total / inner - parts[k];
    const j = [k - 1, k + 1].filter((i) => parts[i]).sort((a, b) => parts[b] - parts[a])[0];
    if (need > 0 && j != null && parts[j] - need >= 0.4) { parts[k] += need; parts[j] -= need; }
    return parts;
  }
  function coinRoom(i, k) {
    const r = S.rows[i], w = sizes(r.x);
    if (r.o.length || (i && S.rows[i - 1].o.length)) return; // merged compartments have to stay aligned
    if (w[k] >= r.d) widen(S.rows.map((q) => q.d), i, [S.join[2], S.join[3]]).forEach((d, n) => { S.rows[n].d = d; });
    else { let c = 0; r.x = widen(w, k, [S.join[0], S.join[1]]).slice(0, -1).map((v) => (c += v)); }
  }
  function apply(c) {
    if (c.wall) {
      const [, , , lo, hi, free, own, there] = c.wall, old = cutIn(c.wall);
      if (!there || free < MIN_CUT) { toast(t(there ? 'This wall is too narrow for a cut-out.' : 'There is no wall to cut out.')); return; }
      own.splice(0, own.length, ...own.filter((v) => v[0] <= lo || v[0] >= hi));
      if (!old || old[1] !== cut[0] || old[2] !== cut[1]) own.push([(lo + hi) / 2, ...cut]);
    } else if (tool === HEX) {
      if (c.side != null) {
        if (S.join[c.side]) toast(t('A joined side has no wall.'));
        else S.hw[c.side] = !S.hw[c.side];
      } else if (c.X != null) {
        const r = S.rows[c.i];
        r.hx = has(r.hx, c.X) ? r.hx.filter((v) => Math.abs(v - c.X) >= 0.01) : [...(r.hx || []), c.X];
      } else if (c.part && !c.part[4]) setOpen(S.rows[c.j], c.part[2], c.part[3], !covers(S.rows[c.j].hy, c.part[2], c.part[3]), 'hy');
    } else if (c.cell != null) {
      const m = merged(c.i, c.cell), [i, k] = m.all[0], b = S.rows[i].b;
      if (!m.box) { toast(t('Only a rectangular compartment can be filled.')); return; }
      if (tool === SOLID) { if (!Array.isArray(b[k])) b[k] = []; sel = [i, k, -1]; return; }
      if (Array.isArray(b[k]) && b[k].length) { toast(t('Remove the solid filling first.')); return; }
      b[k] = b[k] === tool ? '' : tool;
      if (b[k] === 'CR2032') coinRoom(i, k);
    } else if (c.side != null) S.join[c.side] = !S.join[c.side];
    else if (c.X != null) {
      const r = S.rows[c.i], j = r.x.findIndex((a) => Math.abs(a - c.X) < EPS);
      if (j < 0) {
        const n = r.x.filter((v) => v < c.X).length;
        r.x.splice(n, 0, c.X); r.b.splice(n, 0, structuredClone(r.b[n])); (r.l ||= []).splice(n + 1, 0, '');
      } else { r.x.splice(j, 1); r.b.splice(j + 1, 1); (r.l ||= []).splice(j + 1, 1); }
    } else if (c.part) {
      const m = c.part[4] && merged(c.j, c.part[0]); // the divider comes back: both parts keep the filling
      if (m && m.box) S.rows[c.j + 1].b[c.part[1]] = structuredClone(S.rows[m.all[0][0]].b[m.all[0][1]]);
      setOpen(S.rows[c.j], c.part[2], c.part[3], !c.part[4]);
    } else {
      let from = 0, i = 0;
      while (c.Y > from + S.rows[i].d) from += S.rows[i++].d;
      const r = S.rows[i];
      S.rows.splice(i + 1, 0, { d: from + r.d - c.Y, x: [...r.x], b: structuredClone(r.b), o: r.o, hx: [...(r.hx || [])], hy: r.hy, c: r.c, l: r.l });
      r.d = c.Y - from; r.o = []; r.hy = []; r.c = []; r.l = []; // the label stays at the back
    }
  }

  // a click that moves dividers: every hole stays where it is, in whichever block is there now
  function solids() {
    const links = opened();
    return S.rows.flatMap((r, i) => r.b.flatMap((b, k) => { const m = Array.isArray(b) && merged(i, k, links); return m && m.box ? [{ b, o: area(m.all) }] : []; }));
  }
  function click(c) {
    if (c.cell != null || c.side != null || c.wall) { apply(c); return; }
    const holes = solids().flatMap(({ b, o }) => b.map((q) => [q[0], q[1] + o.x, q[2] + o.y, ...q.slice(3)]));
    apply(c);
    settle();
    const inside = ({ o }, [, x, y]) => x > o.x - 8 && x < o.x + o.w + 8 && y > o.y - 8 && y < o.y + o.d + 8; // 8 = margins at a joint
    const off2 = ({ o }, [, x, y]) => Math.hypot(Math.max(0, o.x - x, x - o.x - o.w), Math.max(0, o.y - y, y - o.y - o.d));
    const now = solids();
    now.forEach(({ b }) => { b.length = 0; });
    holes.forEach((q) => {
      const to = now.filter((v) => inside(v, q)).sort((a, b) => off2(a, q) - off2(b, q))[0];
      if (to && to.b.length < 120) to.b.push([q[0], q[1] - to.o.x, q[2] - to.o.y, ...q.slice(3)]);
    });
    if (sel) sel[2] = -1;
  }

  function drawPlan(svg, ghost) {
    const w = width() * CELL, d = deep() * CELL, Y = (y) => d - y * CELL, out = [];
    const line = (a, b, c, e, cls) => out.push(svgEl('line', { x1: a, y1: b, x2: c, y2: e, class: cls }));
    if (S.narrow) out.push(svgEl('rect', { x: (S.nx - 1) * CELL, y: 0, width: cellMM(S.narrow), height: d, class: 'gf-narrow' }));
    if (S.narrow_y) out.push(svgEl('rect', { x: 0, y: 0, width: w, height: cellMM(S.narrow_y), class: 'gf-narrow' }));
    linesX().forEach((x) => line(x * CELL, 0, x * CELL, d, x % 1 ? 'gf-half' : 'gf-line'));
    linesY().forEach((y) => line(0, Y(y), w, Y(y), y % 1 ? 'gf-half' : 'gf-line'));
    const links = opened(), holes = [];
    let y = 0;
    S.rows.forEach((r, ri) => {
      if (ri) touching(ri - 1).forEach(([, , lo, hi, gone]) => line(lo * CELL, Y(y), hi * CELL, Y(y), gone ? 'gf-gone' : 'gf-wall'));
      r.x.forEach((x) => line(x * CELL, Y(y), x * CELL, Y(y + r.d), 'gf-wall'));
      let x = 0;
      sizes(r.x).forEach((a, i) => {
        const m = merged(ri, i, links), front = m.all[0][0] === ri, all = m.box ? m.all : [[ri, i]], left = x;
        x += a;
        if (m.box && !front) return; // drawn with the front one
        const deep = all.reduce((q, [k]) => q + S.rows[k].d, 0), b = r.b[i], n = info.counts[`${ri} ${i} ${b}`], o = area(all), solid = Array.isArray(b);
        const text = solid ? (b.length ? '' : t('solid')) : b ? b + (n ? ` ×${n}` : '') : o.inner.map((v) => Math.round(v)).join(' × ');
        if (b || (tool && tool !== CUT)) {
          const on = solid && tool === SOLID && sel && sel[0] === ri && sel[1] === i;
          const cell = svgEl('rect', { x: left * CELL + 2, y: Y(y + deep) + 2, width: Math.max(0, a * CELL - 4), height: Math.max(0, deep * CELL - 4), rx: 2, class: (b ? 'gf-bat' : 'gf-cell') + (on ? ' on' : '') });
          if (tool) {
            for (const [k, v] of Object.entries({ tabindex: 0, role: 'button', 'data-cell': `${ri} ${i}`,
              'aria-label': t('Row {r}, compartment {c}: {what}', { r: ri + 1, c: i + 1, what: solid ? t('Solid with holes') : b || t('empty') }) })) cell.setAttribute(k, v);
          }
          out.push(cell);
        }
        if (solid) {
          b.forEach((q, k) => {
            const h1 = svgEl('polygon', { points: outline(q).map(([u, v]) => `${(o.x + q[1] + u).toFixed(2)},${(d - o.y - q[2] - v).toFixed(2)}`).join(' '),
              class: 'gf-hole' + (tooBig(q, o) ? ' bad' : '') + (sel && sel[0] === ri && sel[1] === i && sel[2] === k ? ' on' : '') });
            if (tool === SOLID) {
              for (const [key, v] of Object.entries({ tabindex: 0, role: 'button', 'data-hole': `${ri} ${i} ${k}`, 'aria-label': t('Hole {n}: {what}', { n: k + 1, what: t(SHAPES[q[0]]) }) })) h1.setAttribute(key, v);
            }
            holes.push(h1);
          });
        }
        if (text && a * CELL > text.length * 4.4 && deep * CELL > 12) {
          const tx = svgEl('text', { x: (left + a / 2) * CELL, y: Y(y + deep / 2) + 3 });
          tx.textContent = text;
          out.push(tx);
        }
      });
      y += r.d;
    });
    out.push(...holes);
    let at = 0;
    S.rows.forEach((r, ri) => {
      r.x.forEach((x) => { if (has(r.hx, x)) line(x * CELL, Y(at), x * CELL, Y(at + r.d), 'gf-hex'); });
      at += r.d;
      if (ri < S.rows.length - 1) touching(ri).forEach(([, , lo, hi, gone]) => { if (!gone && covers(r.hy, lo, hi)) line(lo * CELL, Y(at), hi * CELL, Y(at), 'gf-hex'); });
    });
    const front = []; // hand openings: the deeper, the thicker
    at = 0;
    S.rows.forEach((r, ri) => {
      cuttable(ri - 1).forEach((q) => {
        const v = q[7] && q[5] >= MIN_CUT && cutIn(q);
        if (!v) return;
        const m = (q[3] + q[4]) / 2, u = Math.max(7, ((q[4] - q[3]) * CELL - 14) * v[2] / 200);
        (ri ? out : front).push(svgEl('line', { x1: m * CELL - u, y1: Y(at), x2: m * CELL + u, y2: Y(at), class: 'gf-cut', style: `stroke-width:${2.5 + v[1] / 20}` }));
      });
      at += r.d;
    });
    edges().forEach(([a, b, c, e], i) => {
      if (!S.join[i]) { line(a, b, c, e, 'gf-edge'); if (S.hw[i]) line(a, b, c, e, 'gf-hex'); return; }
      for (let k = 0; k < (i < 2 ? S.ny : S.nx); k++) {
        const p = k === (i < 2 ? S.ny : S.nx) - 1 ? cellMM(i < 2 ? S.narrow_y : S.narrow) : CELL;
        for (const q of p < 36 ? [p / 2] : [14, p - 14]) { // clips instead of the wall
          const s = k * CELL + q;
          out.push(svgEl('rect', { ...(i < 2 ? { x: a - 3, y: d - s - 4, width: 6, height: 8 } : { x: s - 4, y: b - 3, width: 8, height: 6 }), class: 'gf-clip' }));
        }
      }
    });
    out.push(...front);
    if (ghost) line(...ghost, 'gf-ghost');
    svg.setAttribute('viewBox', `-4 -4 ${w + 8} ${d + 8}`);
    svg.replaceChildren(...out);
  }

  /* ---------- 3D preview (WebGL, orthographic) ---------- */
  function parseOff(text) {
    const lines = text.split('\n'), [nv, nf] = lines[1].split(' ').map(Number);
    const v = new Float32Array(nv * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < nv; i++) {
      lines[i + 2].split(' ', 3).forEach((s, k) => { const n = v[i * 3 + k] = Number(s); lo[k] = Math.min(lo[k], n); hi[k] = Math.max(hi[k], n); });
    }
    const out = new Float32Array(nf * 21); // 3 vertices of position, normal and part
    for (let f = 0; f < nf; f++) {
      const p = lines[f + 2 + nv].split(' '), [a, b, c] = [p[1] * 3, p[2] * 3, p[3] * 3]; // OpenSCAD writes triangles
      const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
      const n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx], l = Math.hypot(...n) || 1;
      const part = p[4] === '1' ? 0 : p[4] === '2' ? 1 : 2;
      [a, b, c].forEach((q, k) => out.set([v[q], v[q + 1], v[q + 2], n[0] / l, n[1] / l, n[2] / l, part], f * 21 + k * 7));
    }
    return { buf: out, n: nf * 3, mid: lo.map((x, i) => (x + hi[i]) / 2), flat: Math.hypot(hi[0] - lo[0], hi[1] - lo[1]) / 2, tall: (hi[2] - lo[2]) / 2, r: Math.hypot(...lo.map((x, i) => hi[i] - x)) / 2 };
  }
  function viewer(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [kind, src] of [[gl.VERTEX_SHADER, `attribute vec3 p, n; attribute float k; uniform vec4 rot; uniform vec3 mid, fit; uniform vec3 col[3]; varying vec3 c;
      vec3 turn(vec3 v) { vec3 q = vec3(rot.x*v.x - rot.y*v.y, rot.y*v.x + rot.x*v.y, v.z); return vec3(q.x, q.z*rot.z + q.y*rot.w, q.y*rot.z - q.z*rot.w); }
      void main() { vec3 a = turn(p - mid), m = turn(n);
        gl_Position = vec4(a.x*fit.x, a.y*fit.y, a.z*fit.z, 1.0);
        vec3 base = k < .5 ? col[0] : k < 1.5 ? col[1] : col[2];
        c = (base*.82 + .12)*(.42 + .58*max(dot(m, normalize(vec3(-.35, .7, -.6))), 0.)); }`],
    [gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 c; void main() { gl_FragColor = vec4(c, 1.0); }']]) {
      const sh = gl.createShader(kind);
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    [['p', 3, 0], ['n', 3, 12], ['k', 1, 24]].forEach(([a, size, at]) => {
      const loc = gl.getAttribLocation(prog, a);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, at);
    });
    gl.enable(gl.DEPTH_TEST);
    const u = (s) => gl.getUniformLocation(prog, s);
    let mesh = null, colors = [], raf = 0;
    const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
    function paint() {
      raf = 0;
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(canvas.clientWidth * dpr), d = Math.round(canvas.clientHeight * dpr);
      if (!w || !d) return;
      if (canvas.width !== w || canvas.height !== d) { canvas.width = w; canvas.height = d; }
      gl.viewport(0, 0, w, d);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!mesh) return;
      gl.uniform4f(u('rot'), Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
      gl.uniform3fv(u('mid'), mesh.mid);
      const up = mesh.flat * Math.abs(Math.sin(pitch)) + mesh.tall * Math.cos(pitch); // the whole box stays visible in every rotation
      const k = 0.96 * zoom * Math.min(w / 2 / mesh.flat, d / 2 / up);
      gl.uniform3f(u('fit'), k * 2 / w, k * 2 / d, 1 / mesh.r);
      gl.uniform3fv(u('col'), colors.flatMap(rgb));
      gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
    }
    const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const turn = (dx, dy) => { yaw += dx; pitch = Math.min(1.5, Math.max(-0.4, pitch + dy)); draw(); };
    const scale = (f) => { zoom = Math.min(8, Math.max(1, zoom * f)); draw(); };
    const large = () => !!canvas.closest('dialog'); // the small preview leaves the wheel and two fingers to the page
    const fingers = new Map(), spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    canvas.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      const last = fingers.get(e.pointerId);
      if (!last) return;
      const before = fingers.size === 2 ? spread() : 0;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (before) { if (large()) scale(spread() / before); } else turn((e.clientX - last[0]) * 0.01, (e.clientY - last[1]) * 0.01);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => canvas.addEventListener(ev, (e) => fingers.delete(e.pointerId)));
    canvas.addEventListener('wheel', (e) => { if (large()) { e.preventDefault(); scale(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015))); } }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
      if (k) { e.preventDefault(); turn(...k); }
      if (large() && (e.key === '+' || e.key === '-')) scale(e.key === '+' ? 1.25 : 0.8);
    });
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return {
      mesh(m) { mesh = m; gl.bufferData(gl.ARRAY_BUFFER, m.buf, gl.STATIC_DRAW); draw(); },
      colors(c) { colors = c; draw(); },
      reset() { zoom = 1; draw(); },
      close() { ro.disconnect(); cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
  }

  /* ---------- controls ---------- */
  function number(title, lo, hi, get, set, step = 1) {
    const val = h('input', { type: 'number', min: lo, max: hi, step: step === 1 ? 1 : 'any', inputmode: step === 1 ? 'numeric' : 'decimal', 'aria-label': title, onchange: () => { set(clamp(val.value, lo, hi, step)); sync(); } });
    const btn = (d, text, aria) => h('button', { type: 'button', class: 'icon-btn tonal', 'aria-label': t(aria, { name: title }), onclick: () => { set(clamp(get() + d, lo, hi, step)); sync(); } }, text);
    const less = btn(-1, '−', 'Less: {name}'), more = btn(1, '+', 'More: {name}');
    const el = h('div', { class: 'gf-num' }, h('span', { text: title }), h('div', null, less, val, more));
    function sync() { val.value = val.defaultValue = get(); less.disabled = get() <= lo; more.disabled = get() >= hi; }
    el.sync = sync;
    sync();
    return el;
  }
  // like number(), for a list of allowed values; a saved box may have one outside it
  function picker(title, list, get, set) {
    const val = h('select', { 'aria-label': title, onchange: () => { set(+val.value); sync(); } });
    const el = h('div', { class: 'gf-num' }, h('span', { text: title }), h('div', null, val));
    function sync() { val.replaceChildren(...list().map((v) => h('option', { value: v, text: v }))); val.value = get(); }
    el.sync = sync;
    sync();
    return el;
  }
  function toggle(title, sub, get, set) {
    const box = h('input', { type: 'checkbox', onchange: () => set(box.checked) });
    const el = h('label', { class: 'opt' }, h('span', { class: 'ot' }, h('b', { text: title }), sub ? h('span', { text: sub }) : null), box);
    el.sync = (off) => { box.checked = get(); box.disabled = !!off; };
    return el;
  }
  function fold(ic, title, ...body) { // closed card, its header shows what is set inside
    const sum = h('span', { class: 'gf-sum' });
    const el = h('details', { class: 'card gf-fold' }, h('summary', null, h('h3', null, icon(ic), title), sum, icon('chevron', 's')), h('div', { class: 'stack' }, body));
    el.sum = (...kids) => put(sum, ...kids);
    return el;
  }
  const head = (ic, title, n) => h('div', { class: 'card-head' }, h('h3', null, icon(ic), title), n ? h('span', { class: 'count', text: String(n) }) : null);

  return () => {
    const g = gen;
    let ghost = null, drag = null, skip = false, copies = 0, debounce = 0, running = false, again = false, library = {}, slotsKey = '', stock = [];

    const nx = number(t('Width'), 1, 6, () => S.nx, (v) => { if (v !== S.nx) { setWidth(v, S.narrow); changed(); } });
    const ny = number(t('Depth'), 1, 6, () => S.ny, (v) => { if (v !== S.ny) { setDepth(v, S.narrow_y); changed(); } });
    const hi = picker(t('Height'), () => [...new Set([...Array.from({ length: 11 }, (_, i) => 3 * i + 3), S.height])].sort((x, y) => x - y), () => S.height, (v) => {
      if (v === S.height) return;
      const bottom = deepest() - 0.01; // holes down to the floor stay that deep, settle() trims them
      S.height = v;
      S.rows.forEach((r) => r.b.forEach((b) => { if (Array.isArray(b)) b.forEach((a) => { if (a[5] >= bottom) a[5] = 1e3; }); }));
      changed();
    });
    const rows = number(t('Rows'), 1, 12, () => S.rows.length, (v) => {
      if (v === S.rows.length) return;
      S.rows = Array.from({ length: v }, (_, i) => { const r = S.rows[i] || S.rows.at(-1); return { d: deep() / v, x: [...r.x], l: [...(r.l || [])], b: structuredClone(r.b), o: i < S.rows.length && i < v - 1 ? r.o : [], hx: [...(r.hx || [])], hy: i < S.rows.length && i < v - 1 ? r.hy : [], c: i < S.rows.length && i < v - 1 ? r.c : [] }; });
      changed();
    });
    const size = h('p', { class: 'muted small', role: 'status' });
    const undo = h('button', { type: 'button', class: 'icon-btn tonal', 'aria-label': t('Undo'), title: `${t('Undo')} (Ctrl+Z)`, onclick: () => travel(past, future) }, icon('undo'));
    const redo = h('button', { type: 'button', class: 'icon-btn tonal', 'aria-label': t('Redo'), title: `${t('Redo')} (Ctrl+Y)`, onclick: () => travel(future, past) }, icon('redo'));
    const keys = (e) => {
      if (mode !== 'box') return;
      const k = e.key.toLowerCase(), at = e.target;
      if (!(e.ctrlKey || e.metaKey) || e.altKey || (k !== 'z' && k !== 'y') || document.querySelector('dialog[open]')) return;
      if (at.matches && at.matches('input') && (at.type === 'number' ? at.value !== at.defaultValue : ['text', 'search'].includes(at.type))) return; // the field undoes its own typing
      e.preventDefault();
      if (k === 'y' || e.shiftKey) travel(future, past); else travel(past, future);
    };
    document.addEventListener('keydown', keys);
    cleanup.push(() => document.removeEventListener('keydown', keys));
    const tools = h('div', { class: 'chips', style: 'flex-wrap:wrap', role: 'group', 'aria-label': t('What a click on the plan does') });
    const types = h('div', { class: 'chips', style: 'flex-wrap:wrap', role: 'group', 'aria-label': t('Battery type') });
    const cutSize = h('div', { class: 'stack', hidden: true });
    const hint = h('p', { class: 'muted small' });
    const plan = svgEl('svg', { class: 'gf-plan', role: 'group', 'aria-label': t('Plan of the box') });
    const block = h('div', { class: 'stack', hidden: true });
    const perRow = h('div', { class: 'gf-nums' });
    const problem = h('div', { role: 'alert' });
    const canvas = h('canvas', { class: 'gf-3d', tabindex: '0', role: 'img', 'aria-label': t('Box preview, rotate with the arrow keys or by dragging') });
    const spin = h('span', { class: 'gf-spin', hidden: true }, icon('refresh', 'spin'));
    const gl = viewer(canvas);
    cleanup.push(() => { clearTimeout(debounce); if (gl) gl.close(); });
    const enlarge = h('button', { type: 'button', class: 'icon-btn glass gf-enlarge', 'aria-label': t('Enlarge the preview'), title: t('Enlarge the preview'), onclick: () => { big.prepend(canvas); big.showModal(); canvas.focus(); } }, icon('expand'));
    const shown = h('div', { class: 'gf-view' }, canvas, enlarge, spin);
    const big = h('dialog', { class: 'gf-big', 'aria-label': t('Preview'), onclose: () => { shown.prepend(canvas); if (gl) gl.reset(); enlarge.focus(); } },
      h('p', { class: 'muted small', text: t('Drag to rotate, scroll or pinch to zoom.') }),
      h('button', { type: 'button', class: 'icon-btn glass gf-enlarge', 'aria-label': t('Close'), onclick: () => big.close() }, icon('close')));

    const narrow = toggle(t('Narrow right column'), t('For what is left at the drawer wall'), () => !!S.narrow, (v) => { setWidth(S.nx, v); changed(); });
    const narrowY = toggle(t('Narrow back row'), t('For what is left at the back of the drawer'), () => !!S.narrow_y, (v) => { setDepth(S.ny, v); changed(); });
    const narrowW = number(t('Column width in mm'), 15, 41.9, () => cellMM(S.narrow), (v) => { setWidth(S.nx, v === NARROW ? true : v); changed(); }, 0.1);
    const narrowD = number(t('Row depth in mm'), 15, 41.9, () => cellMM(S.narrow_y), (v) => { setDepth(S.ny, v === NARROW ? true : v); changed(); }, 0.1);
    const labelWay = h('div', { class: 'chips', style: 'flex-wrap:wrap', role: 'group', 'aria-label': t('How the card sits') });
    const labelList = h('div', { class: 'stack' });
    const scoop = toggle(t('Scoop'), t('Rounded front of each compartment'), () => S.scoop, (v) => { S.scoop = v; changed(); });
    const honey = toggle(t('Honeycomb everywhere'), t('Holes in every wall and divider, saves material'), allHex, (v) => { setAllHex(v); changed(); });
    const lip = toggle(t('Lip in another color'), t('One filament change near the end of the print'), () => S.lip, (v) => { S.lip = v; changed(); });
    const joins = h('div', { class: 'chips', style: 'flex-wrap:wrap' });
    const joinNote = h('div', { class: 'stack', hidden: true }, h('p', { class: 'muted small', text: t('The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.') }),
      h('button', { type: 'button', class: 'btn tonal', onclick: () => {
        const [l, r, f, b] = S.join;
        if (l) setWidth(S.nx, false);
        if (f) setDepth(S.ny, false);
        S.join = [r, l, b, f];
        S.hw = [S.hw[1], S.hw[0], S.hw[3], S.hw[2]];
        name = '';
        changed();
        toast(t('The opposite sides are open now, change the dividers as you like.'));
      } }, icon('refresh'), t('Make the counterpart')));

    const fils = h('div', { class: 'stack' });
    const nameIn = h('input', { type: 'text', maxlength: '60', placeholder: t('Name (optional)'), 'aria-label': t('Name (optional)'), oninput: () => { name = nameIn.value; now = snap(); } });
    const pieces = number(t('Pieces'), 1, 20, () => count, (v) => { count = v; });
    const add = h('button', { type: 'button', class: 'btn tonal', onclick: () => {
      const box = data(), shape = JSON.stringify(box), old = list.find(({ count: c, name: n, ...b }) => JSON.stringify(b) === shape);
      if (old) old.count = Math.min(20, old.count + count);
      else list.push({ ...box, name: name.trim(), count });
      count = 1;
      pieces.sync();
      drawList();
      toast(t('Added to the print list.'));
    } }, icon('clipboard'), t('Add to print'));
    const save = h('button', { type: 'button', class: 'btn tonal', onclick: () => act(save, async () => {
      const r = await api('api/gridfinity/library', { method: 'POST', json: { name: name.trim(), box: data() } });
      toast(t('Saved as {name}.', { name: r.name }));
      await loadLibrary();
    }) }, icon('bookmark'), t('Save'));
    const queue = h('div', { class: 'stack' });
    const order = () => ({ boxes: list.length ? list : [{ ...data(), name: name.trim(), count }], filaments: filaments() });
    const print = h('button', { type: 'button', class: 'btn hero-btn', onclick: () => act(print, async () => {
      const r = await api('api/gridfinity/print', { method: 'POST', json: order() });
      location.hash = `#/job/${enc(r.job_id)}`;
    }).finally(buttons) });
    const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches && !/Android|iPhone|iPad/.test(navigator.userAgent);
    const opened = h('div');
    const studio = h('button', { type: 'button', class: 'btn tonal', hidden: !desktop, onclick: () => act(studio, async () => {
      const r = await api('api/gridfinity/studio', { method: 'POST', json: order() });
      const link = h('a', { class: 'small', href: `bambustudio://open?file=${enc(`${location.origin}${r.path}&name=${r.name}`)}` }, t('Nothing opened? Click here.'));
      opened.replaceChildren(link); // the browser may block the first try when the build took longer than a few seconds
      link.click();
      toast(t('Bambu Studio is opening. Confirm that you trust the file.'));
    }).finally(buttons) }, icon('external'), t('Open in Bambu Studio'));
    const saved = h('div', { class: 'stack' }), clashNote = h('div', { role: 'alert' });

    // baseplates for a shelf: the add-on cuts it into pieces, the panel only draws them
    const shelf = { width: 800, depth: 400, x: ['edge', 'right'], y: ['edge', 'back'], mount: '', ...stored('shelf', {}) };
    let layout = null, asked = 0, late = 0;
    const shelfPlan = svgEl('svg', { class: 'gf-shelf', role: 'img', 'aria-label': t('Plan of the shelf') });
    const shelfInfo = h('p', { class: 'muted small', role: 'status' });
    const shelfNarrow = h('div', { class: 'actions' });
    const shelfOrder = () => ({ plate: shelf, filaments: filaments() });
    const shelfPrint = h('button', { type: 'button', class: 'btn hero-btn', disabled: true, onclick: () => act(shelfPrint, async () => {
      const r = await api('api/gridfinity/print', { method: 'POST', json: shelfOrder() });
      location.hash = `#/job/${enc(r.job_id)}`;
    }) }, icon('clipboard'), t('Print the baseplates'));
    const shelfStudio = h('button', { type: 'button', class: 'btn tonal', hidden: !desktop, disabled: true, onclick: () => act(shelfStudio, async () => {
      const r = await api('api/gridfinity/studio', { method: 'POST', json: shelfOrder() });
      const link = h('a', { class: 'small', href: `bambustudio://open?file=${enc(`${location.origin}${r.path}&name=${r.name}`)}` }, t('Nothing opened? Click here.'));
      shelfInfo.after(link);
      link.click();
    }) }, icon('external'), t('Open in Bambu Studio'));
    async function drawShelf() {
      store('shelf', shelf);
      const n = ++asked;
      let fail = '';
      try { layout = await api('api/gridfinity/plate', { method: 'POST', json: shelf }); } catch (e) { layout = null; fail = e.message; }
      if (g !== gen || n !== asked) return;
      shelfPrint.disabled = shelfStudio.disabled = !layout;
      shelfPlan.replaceChildren();
      shelfNarrow.replaceChildren();
      if (!layout) { shelfInfo.textContent = fail; return; }
      shelfPlan.setAttribute('viewBox', `-2 -2 ${shelf.width + 4} ${shelf.depth + 4}`);
      shelfPlan.append(svgEl('rect', { x: 0, y: 0, width: shelf.width, height: shelf.depth, class: 'gf-board' }));
      layout.pieces.forEach((p) => {
        let x = p.x + p.edge[0];
        const top = shelf.depth - p.y - p.d; // the front of the shelf is at the bottom
        shelfPlan.append(svgEl('rect', { x: p.x, y: top, width: p.w, height: p.d, class: 'gf-piece' }));
        p.cols.forEach((w) => {
          let y = p.y + p.edge[2];
          p.rows.forEach((d) => { shelfPlan.append(svgEl('rect', { x: x + 3, y: shelf.depth - y - d + 3, width: w - 6, height: d - 6, rx: 4, class: 'gf-slot' })); y += d; });
          x += w;
        });
      });
      shelfInfo.textContent = t('{x} × {y} cells, {n} pieces and {c} connectors + 2 spare. Left over: {rx} × {ry} mm.',
        { x: layout.cells[0], y: layout.cells[1], n: layout.pieces.length, c: layout.connectors, rx: mm(layout.rest[0]), ry: mm(layout.rest[1]) });
      // a box for a narrow cell has the same measure as the cell
      const make = (key, text, set) => {
        const size = layout.pieces.flatMap((p) => p[key]).find((v) => v < 42);
        return size ? h('button', { type: 'button', class: 'btn tonal', onclick: () => { set(size === NARROW ? true : size); name = ''; setMode('box'); changed(); view.scrollIntoView(); } }, t(text, { mm: mm(size) })) : null;
      };
      put(shelfNarrow, make('cols', 'Box for the narrow column ({mm} mm)', (v) => setWidth(S.nx, v)), make('rows', 'Box for the narrow row ({mm} mm)', (v) => setDepth(S.ny, v)));
    }
    const later = () => { clearTimeout(late); late = setTimeout(drawShelf, 300); };
    cleanup.push(() => clearTimeout(late));
    const size2 = (key, text) => h('label', { class: 'gf-field' }, h('span', { class: 'small', text }),
      h('input', { class: 'gf-select', type: 'number', min: '43', max: '1500', step: '1', value: String(shelf[key]), oninput: (e) => { shelf[key] = +e.target.value; later(); } }));
    const choose = (text, value, options, set) => h('label', { class: 'gf-field' }, h('span', { class: 'small', text }),
      h('select', { class: 'gf-select', onchange: (e) => { set(e.target.value); drawShelf(); } }, options.map(([v, o]) => h('option', { value: v, selected: v === value }, o))));
    const rest = [['edge', t('solid edge')], ['narrow', t('narrow cells (from 15 mm)')]];
    const rowsFold = fold('layers', t('Rows and compartments'), h('div', { class: 'gf-nums' }, rows), h('p', { class: 'muted small', text: t('Compartments in each row') }), perRow);
    const shapeFold = fold('box', t('Shape'), h('div', null, narrow, narrowW, narrowY, narrowD, scoop, honey, lip));
    const labelFold = fold('bookmark', t('Labels'), h('p', { class: 'muted small', text: t('The card sits at the back of the compartment, so the back rows stay readable too. It is printed separately with the text in the second color.') }), labelWay, labelList);
    const joinFold = fold('link', t('Join another box'), joins, joinNote);
    const filFold = fold('spool', t('Filaments'), fils);
    const savedFold = fold('bookmark', t('Saved boxes'), saved);
    const settings = h('div', { class: 'stack gf-set' }, rowsFold, shapeFold, labelFold, joinFold, filFold, savedFold);
    const boxView = h('div', { class: 'gf' },
      h('div', { class: 'card stack gf-a' }, h('div', { class: 'gf-nums' }, nx, ny, hi), h('div', { class: 'gf-top' }, size, h('div', { class: 'gf-undo' }, undo, redo)), tools, types, cutSize, hint, problem, plan, h('p', { class: 'muted small gf-front', text: t('front of the drawer') }), block),
      h('div', { class: 'card stack gf-b' }, gl ? [shown, big] : note('warn', 'alert', t('This browser cannot show the 3D preview.'))),
      settings,
      h('div', { class: 'card stack gf-d' }, head('box', t('This box')), h('div', { class: 'field box' }, nameIn), h('div', { class: 'gf-nums' }, pieces, add, save), queue, clashNote, print, studio, opened));
    const shelfSet = h('div', { class: 'stack' },
      h('div', { class: 'card stack' },
        h('div', { class: 'gf-nums' }, size2('width', t('Shelf width in mm')), size2('depth', t('Shelf depth in mm'))),
        h('div', { class: 'gf-nums' },
          choose(t('Left over in width'), shelf.x[0], rest, (v) => { shelf.x[0] = v; }),
          choose(t('on the side'), shelf.x[1], [['left', t('Left')], ['right', t('Right')], ['both', t('Half on each side')]], (v) => { shelf.x[1] = v; })),
        h('div', { class: 'gf-nums' },
          choose(t('Left over in depth'), shelf.y[0], rest, (v) => { shelf.y[0] = v; }),
          choose(t('on the side'), shelf.y[1], [['front', t('Front')], ['back', t('Back side')], ['both', t('Half on each side')]], (v) => { shelf.y[1] = v; })),
        choose(t('Fixing'), shelf.mount, [['', t('just laid or tape')], ['screws', t('countersunk screws Ø3 (head up to 6 mm)')], ['magnets', t('6 × 2 magnets, metal shelf')]], (v) => { shelf.mount = v; })));
    const shelfView = h('div', { class: 'gf gf-two' },
      h('div', { class: 'card stack' }, h('p', { class: 'muted small', text: t('Cut into pieces for the plate, joined from below by connectors.') }), shelfPlan, h('p', { class: 'muted small gf-front', text: t('front of the shelf') }), shelfInfo, shelfNarrow),
      shelfSet);
    const shelfGo = h('div', { class: 'card stack' }, shelfPrint, shelfStudio);
    const modes = h('div', { class: 'gf-modes', role: 'group', 'aria-label': t('What to make') });
    function setMode(v) {
      mode = v;
      store('mode', v);
      put(modes, [['box', 'box', t('Box')], ['shelf', 'layers', t('Baseplates for a shelf')]].map(([k, ic, text]) => h('button', { type: 'button', class: k === v ? 'on' : '', 'aria-pressed': k === v ? 'true' : 'false', onclick: () => { setMode(k); modes.querySelector('.on').focus(); } }, icon(ic), text)));
      boxView.hidden = v !== 'box';
      shelfView.hidden = v === 'box';
      if (v === 'box') savedFold.before(filFold); else shelfSet.append(filFold, shelfGo); // both use the same filaments
      drawFilaments();
    }
    put(view, page(pageHead('Gridfinity', t('Gridfinity boxes')), modes, boxView, shelfView));

    const loaded = () => ((status && status.slots) || []).filter((s) => !s.empty && s.type);
    const color = (s) => safeColor(s.color) || '#808080';
    function pick(which) { // chosen slot or a filament outside the AMS, else the first PETG for the box and another color of the same material for the lip
      const all = loaded(), own = slots[which] && slots[which].type ? slots[which] : all.find((s) => s.slot === slots[which]);
      if (own) return own;
      if (!which) return all.find((s) => baseType(s.type) === 'PETG') || all[0] || FALLBACK[0];
      const body = pick(0);
      return all.find((s) => s.slot !== body.slot && baseType(s.type) === baseType(body.type)) || (body === FALLBACK[0] ? FALLBACK[1] : body);
    }
    const filaments = () => [0, 1].map((i) => { const s = pick(i); return { type: baseType(s.type), color: color(s) }; });
    const second = (b) => b.lip || (b.labels || []).length > 0; // the second filament: lip or label text
    const anyLip = () => (list.length ? list.some(second) : second(data()));
    const clash = () => { const [a, b] = filaments(); return a.type !== b.type && anyLip(); };

    function other(which, title, cur, set) { // spool from the stock, or any material and color
      const at = stock.findIndex((i) => i.name === cur.name && i.type === cur.type && i.color === cur.color);
      const own = { type: cur.type, color: cur.color };
      return h('div', { class: 'stack' },
        stock.length ? h('select', { class: 'gf-select', 'aria-label': `${title}: ${t('From the stock')}`, onchange: (e) => { const i = stock[e.target.value]; set(which, i ? { type: i.type, color: i.color, name: i.name } : own); } },
          h('option', { value: '', selected: at < 0 }, t('Own material and color')),
          [...new Set(stock.map((i) => i.type))].map((type) => h('optgroup', { label: type }, stock.map((i, n) => (i.type === type
            ? h('option', { value: String(n), selected: n === at }, `${i.name} (${i.grams} g)`) : null))))) : null,
        at < 0 ? h('div', { class: 'gf-own' },
          h('select', { class: 'gf-select', 'aria-label': `${title}: ${t('Material')}`, onchange: (e) => set(which, { ...own, type: e.target.value }) },
            MATERIALS.map((m) => h('option', { value: m, selected: m === cur.type }, m))),
          h('input', { type: 'color', value: cur.color.toLowerCase(), 'aria-label': `${title}: ${t('Color')}`, onchange: (e) => set(which, { ...own, color: e.target.value }) })) : null,
        h('p', { class: 'muted small', text: t('Load this filament into the AMS before you start the print.') }));
    }
    function drawFilaments() {
      const all = loaded();
      slotsKey = JSON.stringify(all);
      const set = (which, v) => { slots[which] = v; store('slots', slots); drawFilaments(); };
      const choice = (which, title) => {
        const cur = pick(which), out = !cur.slot;
        const tile = (on, label, dot, name, sub, click) => h('button', { class: 'sp' + (on ? ' on' : ''), type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', title: label, onclick: click },
          swatch(dot), h('b', { text: name }), h('span', { text: sub }));
        return h('div', { class: 'stack' }, h('b', { text: title }),
          h('div', { class: 'slot-pick', role: 'radiogroup', 'aria-label': title },
            all.map((s) => tile(!out && cur.slot === s.slot, slotTitle(s), s.color, `A${s.slot}`, s.type, () => set(which, s.slot))),
            tile(out, t('Filament that is not in the AMS'), out ? cur.color : null, t('Other'), out ? cur.type : '…', () => { if (!out) set(which, { type: baseType(cur.type), color: color(cur) }); })),
          out ? other(which, title, cur, set) : null);
      };
      const two = mode === 'box' && anyLip();
      put(fils, choice(0, mode === 'box' ? t('Box filament') : t('Baseplate filament')), two ? choice(1, t('Lip and label text')) : null);
      filFold.sum(filaments().slice(0, two ? 2 : 1).map((f) => [swatch(f.color), f.type]));
      put(clashNote, clash() ? note('err', 'alert', t('The box and the lip must be printed from the same material.')) : null);
      const [a, b] = filaments().map((f) => f.color);
      if (gl) gl.colors([a, S.lip ? b : a, '#5AA9E6']);
      buttons();
    }
    function buttons() {
      const ok = good === JSON.stringify(data()), n = list.reduce((a, b) => a + b.count, 0);
      add.disabled = save.disabled = !ok;
      print.disabled = studio.disabled = clash() || (!n && !ok);
      put(print, icon('sparkle'), n ? t('Slice the list ({n}×)', { n }) : t('Slice this box'));
    }
    function drawList() {
      store('list', list);
      queue.hidden = !list.length;
      put(queue, h('b', { text: `${t('To print')} (${list.length})` }),
        list.map((b, i) => h('div', { class: 'gf-item' },
          h('button', { type: 'button', class: 'btn text', title: t('Open {name}', { name: label(b) }), onclick: () => { const { count: c, name: n, ...box } = b; open(box, n); changed(); window.scrollTo(0, 0); } }, label(b)),
          number(t('Pieces'), 1, 20, () => b.count, (v) => { b.count = v; store('list', list); buttons(); }),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('Remove {name}', { name: label(b) }), onclick: () => { list.splice(i, 1); drawList(); } }, icon('close')))),
        h('p', { class: 'muted small', text: t('Everything goes into one job, on several plates when needed.') }),
        h('button', { type: 'button', class: 'btn text', onclick: async () => {
          if (await confirmDialog(t('Clear the print list?'), [], t('Clear the list'), true)) { list = []; if (g === gen) drawList(); }
        } }, t('Clear the list')));
      drawFilaments();
    }
    async function loadLibrary() {
      try { library = (await api('api/gridfinity/library')).boxes || {}; } catch (e) {
        if (g === gen) { put(saved, note('err', 'alert', e.message)); savedFold.open = true; }
        return;
      }
      if (g !== gen) return;
      const names = Object.keys(library);
      savedFold.sum(names.length ? String(names.length) : '');
      put(saved, names.length ? names.map((n) => h('div', { class: 'gf-item' },
        h('button', { type: 'button', class: 'btn text', title: t('Open {name}', { name: n }), onclick: () => { open(library[n], n); changed(); window.scrollTo(0, 0); } }, n),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `${t('Delete')}: ${n}`, onclick: async () => {
          if (!(await confirmDialog(t('Delete the saved box?'), [n], t('Delete'), true))) return;
          act(null, async () => { await api(`api/gridfinity/library/${enc(n)}`, { method: 'DELETE' }); await loadLibrary(); });
        } }, icon('trash')))) : h('p', { class: 'muted small', text: t('Nothing saved yet.') }));
    }

    function drawTools() {
      const bat = BATTERIES.includes(tool);
      const chip = (on, text, to) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => { tool = to; if (BATTERIES.includes(to)) battery = to; drawTools(); drawPlan(plan); drawBlock(); } }, text);
      put(tools, chip(!tool, t('Dividers'), ''), chip(tool === HEX, t('Honeycomb'), HEX), chip(tool === CUT, t('Cut-out'), CUT), chip(tool === SOLID, t('Solid with holes'), SOLID), chip(bat, t('Batteries'), battery));
      types.hidden = !bat;
      cutSize.hidden = tool !== CUT;
      put(cutSize, [['Depth of the cut-out', [[25, '¼'], [50, '½'], [75, '¾'], [100, t('to the floor')]]], ['Width of the cut-out', [[50, '½'], [75, '¾'], [100, t('full width')]]]].map(([title, options], k) =>
        h('div', { class: 'chips', style: 'flex-wrap:wrap;align-items:center', role: 'group', 'aria-label': t(title) }, h('span', { class: 'small', text: t(title) }),
          options.map(([v, text]) => h('button', { type: 'button', class: 'chip' + (cut[k] === v ? ' on' : ''), 'aria-pressed': cut[k] === v ? 'true' : 'false', onclick: () => { cut[k] = v; drawTools(); } }, text)))));
      put(types, BATTERIES.map((b) => chip(b === tool, b === 'CR2032' ? t('CR2032 and 1632') : b, b)));
      hint.textContent = !tool ? t('Click a grid line to add a divider. Click a divider to remove only that part of it, click the gap to put it back. Click an edge to open that side for joining.')
        : tool === HEX ? t('Click a wall or a divider to give it honeycomb holes, click again to make it solid. Walls of filled compartments stay solid.')
        : tool === CUT ? t('Click the front edge or a divider between rows to cut it out for your hand. Click again with the same depth and width to put the wall back.')
        : tool === SOLID ? t('Click a compartment to fill it with a solid block, then add holes to it below.')
        : COINS.includes(tool) ? t('Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.', { type: tool })
          : t('Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.', { type: tool });
    }
    function drawBlock() { // holes of the selected solid block
      const list2 = tool === SOLID && sel ? S.rows[sel[0]].b[sel[1]] : null;
      block.hidden = !list2;
      if (!list2) { block.replaceChildren(); return; }
      const o = area(merged(sel[0], sel[1]).all), a = list2[sel[2]];
      const addHole = (q) => {
        if (list2.length >= 120) return; // MAX_HOLES in gridfinity.py
        const [spot] = arrange(q, o, list2, 1);
        [q[1], q[2]] = spot || [o.w / 2, o.d / 2];
        sel[2] = list2.push(q) - 1;
        changed();
      };
      const num = (title, lo, hi2, k, step = 0.5) => number(title, lo, hi2, () => a[k], (v) => { a[k] = v; if (k === 3 && (a[0] === 'circle' || a[0] === 'hex')) a[4] = v; changed(); }, step);
      const round = a && (a[0] === 'circle' || a[0] === 'hex');
      const same = a ? list2.filter((q) => [0, 3, 4, 5, 6].every((k) => q[k] === a[k])).length : 0;
      const many = a ? number(t('How many'), 1, 120, () => copies || same, (v) => { copies = v; }) : null;
      put(block, h('b', { text: t('Holes in the block') }),
        h('div', { class: 'chips', style: 'flex-wrap:wrap', role: 'group', 'aria-label': t('Add a hole') }, Object.entries(SHAPES).map(([kind, title]) => h('button', { type: 'button', class: 'chip',
          'aria-label': `${t('Add a hole')}: ${t(title)}`, onclick: () => { copies = 0; addHole([kind, 0, 0, ...SIZES[kind].map((v) => Math.max(5, Math.min(v, Math.floor(Math.min(o.w, o.d))))), deepest(), 0]); } }, `+ ${t(title)}`))),
        list2.length ? h('p', { class: 'muted small', text: t('Drag a hole on the plan to move it, or use the arrow keys. Holes may overlap. The sizes are those of the hole, add some clearance to the size of the tool.') }) : null,
        a ? [h('div', { class: 'gf-nums gf-sizes' },
          num(t(a[0] === 'circle' ? 'Diameter' : a[0] === 'hex' ? 'Across flats' : 'Hole width'), 2, 250, 3), round ? null : num(t('Hole length'), 2, 250, 4), num(t('Hole depth'), 1, deepest(), 5, 0.25),
          a[0] === 'circle' ? null : num(t('Angle'), -180, 180, 6, 1), num(t('Center from the left'), 0, +o.w.toFixed(1), 1), num(t('Center from the front'), 0, +o.d.toFixed(1), 2)),
        tooBig(a, o) ? note('warn', 'alert', t('This hole reaches out of the free area and will be cut off.')) : null,
        h('div', { class: 'gf-nums' }, many, h('button', { type: 'button', class: 'btn tonal', onclick: () => {
          const n = copies || same, others = list2.filter((q) => ![0, 3, 4, 5, 6].every((k) => q[k] === a[k])), spots = arrange(a, o, others, Math.min(n, 120 - others.length));
          if (!spots.length) { toast(t('Only {n} fit.', { n: 0 })); return; }
          if (spots.length < n) toast(t('Only {n} fit.', { n: spots.length }));
          list2.splice(0, list2.length, ...others, ...spots.map(([x, y]) => [a[0], x, y, ...a.slice(3)]));
          sel[2] = others.length; copies = 0;
          changed();
        } }, t('Arrange evenly'))),
        h('p', { class: 'muted small', text: t('Arranges copies of the selected hole, other holes stay where they are.') }),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn tonal', onclick: () => addHole([...a]) }, t('Copy')),
          h('button', { type: 'button', class: 'btn tonal', onclick: () => { list2.splice(sel[2], 1); sel[2] = -1; changed(); } }, icon('trash'), t('Delete the hole')))] : null,
        h('button', { type: 'button', class: 'btn text', onclick: async () => {
          const [i, k] = sel;
          if (list2.length && !(await confirmDialog(t('Remove the filling with all its holes?'), [], t('Remove the filling'), true))) return;
          if (g === gen && S.rows[i] && S.rows[i].b[k] === list2) { S.rows[i].b[k] = ''; changed(); }
        } }, t('Remove the filling')));
    }
    function draw() {
      [nx, ny, hi, rows, pieces, narrow, narrowW, narrowY, narrowD, scoop, honey, lip].forEach((c) => c.sync());
      nameIn.value = name;
      undo.disabled = !past.length; redo.disabled = !future.length;
      const w = width() * CELL - 0.5 + 0.2 * (S.join[0] + S.join[1]), d = deep() * CELL - 0.5 + 0.2 * (S.join[2] + S.join[3]);
      size.textContent = t('{w} × {d} × {h} mm.', { w: mm(w), d: mm(d), h: mm(S.height * 7 + LIP) })
        + (info.top > S.height * 7 ? ' ' + t('{h} mm with the batteries in, no other box fits on top.', { h: mm(info.top) }) : '');
      put(perRow, S.rows.map((r, i) => number(S.rows.length > 1 && i === 0 ? t('Row {n} (front)', { n: 1 }) : S.rows.length > 1 && i === S.rows.length - 1 ? t('Row {n} (back)', { n: i + 1 }) : t('Row {n}', { n: i + 1 }),
        1, 24, () => r.x.length + 1, (v) => { if (v !== r.x.length + 1) { r.x = even(v); r.b = Array.from({ length: v }, (_, j) => structuredClone(r.b[j] ?? r.b.at(-1))); changed(); } })));
      put(joins, [t('Left'), t('Right'), t('Front'), t('Back side')].map((s, i) => h('button', { type: 'button', class: 'chip' + (S.join[i] ? ' on' : ''),
        'aria-pressed': S.join[i] ? 'true' : 'false', disabled: !!((i === 1 && S.narrow) || (i === 3 && S.narrow_y)), onclick: () => { S.join[i] = !S.join[i]; changed(); } }, s)));
      joinNote.hidden = !S.join.some((v) => v);
      rowsFold.sum(S.rows.map((r) => r.x.length + 1).join(' + '));
      shapeFold.sum([S.narrow && t('Narrow right column'), S.narrow_y && t('Narrow back row'), S.scoop && t('Scoop'), allHex() && t('Honeycomb everywhere'), S.lip && t('Lip in another color')].filter(Boolean).join(', '));
      labelFold.sum(String((data().labels || []).length || ''));
      joinFold.sum([t('Left'), t('Right'), t('Front'), t('Back side')].filter((_, i) => S.join[i]).join(', '));
      narrowW.hidden = !S.narrow; narrowD.hidden = !S.narrow_y;
      put(labelWay, [[false, 'Lying, for a drawer'], [true, 'Upright, for a shelf']].map(([v, text]) => h('button', { type: 'button', class: 'chip' + (S.stand === v ? ' on' : ''), 'aria-pressed': S.stand === v ? 'true' : 'false', onclick: () => { S.stand = v; changed(); } }, t(text))));
      const offered = labelable();
      put(labelList, offered.length ? offered.map(([r, i]) => h('label', { class: 'gf-field' },
        h('span', { class: 'small', text: t('Row {r}, compartment {c}', { r: r + 1, c: i + 1 }) }),
        h('input', { class: 'gf-select', type: 'text', maxlength: 24, value: (S.rows[r].l || [])[i] || '', onchange: (e) => { (S.rows[r].l ||= [])[i] = e.target.value; changed(); } })))
        : h('p', { class: 'muted small', text: t('A label needs an empty compartment at least 39 mm wide, a wall behind it and height 3 or more.') }));
      put(problem, error ? note('err', 'alert', error) : null);
      drawPlan(plan);
      drawBlock();
      drawFilaments();
    }
    function travel(from, to) {
      if (drag || !from.length) return;
      to.push(now);
      now = from.pop();
      [S, name] = JSON.parse(now);
      copies = 0;
      changed();
    }
    function changed() {
      ghost = null;
      settle();
      const next = snap();
      if (next !== now) { past.push(now); past.splice(0, past.length - 100); future = []; now = next; }
      const at = document.activeElement, label2 = at && view.contains(at) ? at.getAttribute('aria-label') : null;
      draw();
      if (label2 && !at.isConnected) [...view.querySelectorAll('[aria-label]')].find((e) => e.getAttribute('aria-label') === label2)?.focus(); // redrawn control keeps the focus
      clearTimeout(debounce);
      debounce = setTimeout(preview, 250);
    }
    async function preview() { // one request at a time, the newest box next
      if (running) { again = true; return; }
      running = true;
      spin.hidden = false;
      const box = data(), key = JSON.stringify(box);
      try {
        const r = await api('api/gridfinity/preview', { method: 'POST', json: box });
        if (g !== gen) return;
        info = { top: Math.max(0, ...r.batteries.map((b) => b[4])), counts: Object.fromEntries(r.batteries.map(([a, i, b, n]) => [`${a} ${i} ${b}`, n])) };
        off = parseOff(r.off);
        if (gl) gl.mesh(off);
        good = key;
        error = '';
      } catch (e) {
        if (g !== gen) return;
        if (key === JSON.stringify(data())) { error = e.message; good = ''; info = { top: 0, counts: {} }; }
      }
      running = false;
      spin.hidden = true;
      draw();
      if (again) { again = false; preview(); }
    }

    const hole = (e) => { const k = tool === SOLID && e.target.getAttribute && e.target.getAttribute('data-hole'); return k ? k.split(' ').map(Number) : null; };
    const point = (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(plan.getScreenCTM().inverse()); return [q.x, -q.y]; };
    plan.addEventListener('pointerdown', (e) => {
      skip = false;
      const at = hole(e);
      if (!at || e.button) return;
      e.preventDefault(); // no text selection while dragging
      skip = true; // the click that follows does not select the compartment
      if (String(sel) !== String(at)) copies = 0;
      sel = at;
      const a = S.rows[at[0]].b[at[1]][at[2]];
      drag = { id: e.pointerId, a, from: point(e), x: a[1], y: a[2], o: area(merged(at[0], at[1]).all) };
      plan.setPointerCapture(e.pointerId);
      drawPlan(plan);
      drawBlock();
      plan.querySelector(`[data-hole="${at.join(' ')}"]`)?.focus();
    });
    plan.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [x, y] = point(e), { a, o } = drag;
      a[1] = clamp(drag.x + x - drag.from[0], 0, 260, 0.5); a[2] = clamp(drag.y + y - drag.from[1], 0, 260, 0.5);
      keepIn(a, o);
      drawPlan(plan);
    });
    ['pointerup', 'pointercancel'].forEach((ev) => plan.addEventListener(ev, (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.a[1] !== drag.x || drag.a[2] !== drag.y;
      drag = null;
      if (moved) changed();
    }));
    plan.addEventListener('pointermove', (e) => { const c = e.pointerType === 'mouse' && !tool && hit(plan, e); const l = (c && c.line) || null; if (String(l) !== String(ghost)) { ghost = l; drawPlan(plan, ghost); } });
    plan.addEventListener('pointerleave', () => { if (ghost) { ghost = null; drawPlan(plan); } });
    plan.addEventListener('click', (e) => { if (skip) { skip = false; return; } copies = 0; const c = hit(plan, e); if (c) { click(c); changed(); } });
    plan.addEventListener('keydown', (e) => {
      const at = hole(e);
      if (at) {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], list2 = S.rows[at[0]].b[at[1]];
        if (!step && !['Enter', ' ', 'Delete'].includes(e.key)) return;
        e.preventDefault();
        sel = at;
        if (step) { list2[at[2]][1] += step[0]; list2[at[2]][2] += step[1]; }
        if (e.key === 'Delete') { list2.splice(at[2], 1); sel[2] = -1; }
        changed();
        plan.querySelector(`[data-hole="${at.join(' ')}"]`)?.focus();
        return;
      }
      const key = e.target.getAttribute && e.target.getAttribute('data-cell');
      if (!key || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      const [i, cell] = key.split(' ').map(Number);
      apply({ i, cell });
      changed();
      plan.querySelector(`[data-cell="${key}"]`)?.focus();
    });
    onStatus = () => { if (JSON.stringify(loaded()) !== slotsKey) drawFilaments(); };

    api('api/gridfinity/stock').then((r) => { if (g === gen && r.items.length) { stock = r.items; drawFilaments(); } }).catch(() => {}); // optional

    now = snap();
    setMode(mode === 'shelf' ? 'shelf' : 'box');
    drawTools();
    if (gl && off) gl.mesh(off);
    draw();
    drawList();
    loadLibrary();
    preview();
    drawShelf();
  };
})();
