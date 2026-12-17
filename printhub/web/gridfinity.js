/* Gridfinity box editor (#/gridfinity). Uses the helpers of app.js; the server draws the box (POST api/gridfinity/preview). */
'use strict';

const GRID_I18N = {
  cs: {
    'Boxes': 'Krabičky',
    'Gridfinity boxes': 'Krabičky Gridfinity',
    'Width': 'Šířka', 'Depth': 'Hloubka', 'Height': 'Výška', 'Rows': 'Řady',
    'Less: {name}': 'Méně: {name}', 'More: {name}': 'Více: {name}',
    'Row {n}': 'Řada {n}', 'Row {n} (front)': 'Řada {n} (vpředu)', 'Row {n} (back)': 'Řada {n} (vzadu)',
    'Compartments in each row': 'Přihrádky v řadách',
    '{w} × {d} × {h} mm.': '{w} × {d} × {h} mm.',
    '{h} mm with the batteries in, no other box fits on top.': 'S bateriemi celkem {h} mm, další krabička se na ni nepostaví.',
    'Dividers': 'Přepážky',
    'What a click on the plan does': 'Co dělá kliknutí do půdorysu',
    'Click a grid line to add a divider, click again to remove it. Click an edge to open that side for joining.': 'Klikněte na čáru mřížky: přepážka se přidá, dalším kliknutím zmizí. Kliknutím na okraj se strana otevře k napojení.',
    'Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.': 'Klikněte do přihrádky: vytvoří se v ní místa na {type} nastojato. Dalším kliknutím se zruší.',
    'Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.': 'Klikněte do přihrádky: vytvoří se v ní štěrbiny na {type} na hraně. Dalším kliknutím se zruší.',
    'CR2032 and 1632': 'CR2032 a 1632',
    'Plan of the box': 'Půdorys krabičky',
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
    'For the 39.5 mm column at the drawer wall': 'Pro sloupec 39,5 mm u stěny šuplíku',
    'Scoop': 'Náběh na vybírání',
    'Rounded front of each compartment': 'Zaoblená přední strana přihrádek',
    'Lip in another color': 'Lem jinou barvou',
    'One filament change near the end of the print': 'Jedna výměna filamentu ke konci tisku',
    'Join another box': 'Napojit další krabičku',
    'Left': 'Vlevo', 'Right': 'Vpravo', 'Front': 'Vpředu', 'Back side': 'Vzadu',
    'The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.': 'Na otevřené straně nebude stěna. Druhá krabička potřebuje stejnou výšku, stejně dlouhou stranu a otevřenou protější stranu. Sponky a klínky se k tisku přidají samy.',
    'Make the counterpart': 'Přejít na protikus',
    'The opposite sides are open now, change the dividers as you like.': 'Otevřené strany jsou prohozené, přepážky si můžete upravit.',
    'Box filament': 'Filament krabičky', 'Lip filament': 'Filament lemu',
    'Other': 'Jiný', 'Filament that is not in the AMS': 'Filament, který není v AMS', 'From the stock': 'Ze skladu', 'Own material and color': 'Vlastní materiál a barva', 'Material': 'Materiál', 'Color': 'Barva',
    'Load this filament into the AMS before you start the print.': 'Před spuštěním tisku vložte tento filament do AMS.',
    'The box and the lip must be printed from the same material.': 'Krabička a lem musí být ze stejného materiálu.',
    'This box': 'Tato krabička',
    'Name (optional)': 'Název (nepovinný)',
    'Pieces': 'Kusů',
    'Add to print': 'Přidat k tisku',
    'Saved as {name}.': 'Uloženo jako {name}.',
    'Added to the print list.': 'Přidáno k tisku.',
    'To print': 'K tisku',
    'The list is empty, only the box above will be sliced.': 'Seznam je prázdný, naslicuje se jen rozdělaná krabička.',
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
    'Boxes': 'Boxen',
    'Gridfinity boxes': 'Gridfinity-Boxen',
    'Width': 'Breite', 'Depth': 'Tiefe', 'Height': 'Höhe', 'Rows': 'Reihen',
    'Less: {name}': 'Weniger: {name}', 'More: {name}': 'Mehr: {name}',
    'Row {n}': 'Reihe {n}', 'Row {n} (front)': 'Reihe {n} (vorne)', 'Row {n} (back)': 'Reihe {n} (hinten)',
    'Compartments in each row': 'Fächer je Reihe',
    '{w} × {d} × {h} mm.': '{w} × {d} × {h} mm.',
    '{h} mm with the batteries in, no other box fits on top.': 'Mit Batterien {h} mm, darauf passt keine weitere Box.',
    'Dividers': 'Trennwände',
    'What a click on the plan does': 'Was ein Klick in den Grundriss bewirkt',
    'Click a grid line to add a divider, click again to remove it. Click an edge to open that side for joining.': 'Klicke auf eine Rasterlinie, um eine Trennwand hinzuzufügen, ein weiterer Klick entfernt sie. Ein Klick auf den Rand öffnet die Seite zum Verbinden.',
    'Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.': 'Klicke in ein Fach, um es mit stehenden Plätzen für {type} zu füllen. Ein weiterer Klick entfernt sie.',
    'Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.': 'Klicke in ein Fach, um es mit Schlitzen für hochkant stehende {type} zu füllen. Ein weiterer Klick entfernt sie.',
    'CR2032 and 1632': 'CR2032 und 1632',
    'Plan of the box': 'Grundriss der Box',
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
    'For the 39.5 mm column at the drawer wall': 'Für die 39,5-mm-Spalte an der Schubladenwand',
    'Scoop': 'Griffrundung',
    'Rounded front of each compartment': 'Abgerundete Vorderseite jedes Fachs',
    'Lip in another color': 'Rand in anderer Farbe',
    'One filament change near the end of the print': 'Ein Filamentwechsel gegen Ende des Drucks',
    'Join another box': 'Weitere Box verbinden',
    'Left': 'Links', 'Right': 'Rechts', 'Front': 'Vorne', 'Back side': 'Hinten',
    'The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.': 'Die offene Seite hat keine Wand. Die andere Box braucht dieselbe Höhe, eine gleich lange Seite und die gegenüberliegende Seite offen. Klammern und Keile kommen automatisch zum Druck dazu.',
    'Make the counterpart': 'Zum Gegenstück',
    'The opposite sides are open now, change the dividers as you like.': 'Die offenen Seiten sind vertauscht, die Trennwände kannst du anpassen.',
    'Box filament': 'Filament der Box', 'Lip filament': 'Filament des Randes',
    'Other': 'Anderes', 'Filament that is not in the AMS': 'Filament, das nicht im AMS ist', 'From the stock': 'Aus dem Lager', 'Own material and color': 'Eigenes Material und Farbe', 'Material': 'Material', 'Color': 'Farbe',
    'Load this filament into the AMS before you start the print.': 'Lege dieses Filament vor dem Druckstart ins AMS ein.',
    'The box and the lip must be printed from the same material.': 'Box und Rand müssen aus demselben Material gedruckt werden.',
    'This box': 'Diese Box',
    'Name (optional)': 'Name (optional)',
    'Pieces': 'Stück',
    'Add to print': 'Zum Druck hinzufügen',
    'Saved as {name}.': 'Gespeichert als {name}.',
    'Added to the print list.': 'Zur Druckliste hinzugefügt.',
    'To print': 'Zu drucken',
    'The list is empty, only the box above will be sliced.': 'Die Liste ist leer, nur die aktuelle Box wird gesliced.',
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
  const CELL = 42, EPS = 1e-3, LIP = 3.9, NARROW = 2.5 / CELL;
  const BATTERIES = ['AA', 'AAA', 'CR2032', 'LR44', '9V', '18650', '21700'];
  const MATERIALS = ['PLA', 'PETG', 'ABS', 'ASA', 'TPU', 'PC', 'PA', 'PVA', 'HIPS']; // KNOWN_TYPES in slicer.py
  const COINS = ['CR2032', 'LR44'];
  const FALLBACK = [{ type: 'PETG', color: '#000000' }, { type: 'PETG', color: '#FFFFFF' }];
  const stored = (k, d) => { try { return JSON.parse(localStorage.getItem('gridfinity.' + k)) || d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem('gridfinity.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const mm = (v) => v.toLocaleString(LANG, { maximumFractionDigits: 1 });
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v)) || lo));

  // Rows front to back: d = depth in cells, x = divider positions in cells, b = battery of each compartment ('' = none).
  let S = { nx: 3, ny: 2, height: 3, narrow: false, scoop: true, lip: true, join: [false, false, false, false],
    rows: [{ d: 1, x: [1, 2], b: ['', '', ''] }, { d: 1, x: [], b: [''] }] };
  let name = '', count = 1, tool = '', list = stored('list', []), slots = stored('slots', [null, null]);
  let info = { top: 0, counts: {} }, good = '', error = '', off = null, yaw = -0.45, pitch = 0.75, zoom = 1;
  if (!Array.isArray(list)) list = [];

  const width = () => S.nx - (S.narrow ? NARROW : 0); // in cells
  const sizes = (x) => [...x, width()].map((v, i) => +(v - (i ? x[i - 1] : 0)).toFixed(6));
  const data = () => ({ nx: S.nx, ny: S.ny, height: S.height, narrow: S.narrow, scoop: S.scoop, lip: S.lip, join: [...S.join],
    rows: S.rows.map((r) => [+r.d.toFixed(6), sizes(r.x), ...(r.b.some((v) => v) ? [[...r.b]] : [])]) });
  const even = (n) => Array.from({ length: n - 1 }, (_, i) => width() * (i + 1) / n);
  // grid lines: cell edges and halves
  const linesX = () => Array.from({ length: S.nx * 2 - 1 }, (_, i) => (i + 1) / 2).map((v) => (v > S.nx - 1 ? (S.nx - 1 + width()) / 2 : v));
  const edges = () => { const w = width() * CELL, d = S.ny * CELL; return [[0, 0, 0, d], [w, 0, w, d], [0, d, w, d], [0, 0, w, 0]]; };

  function setWidth(nx, narrow) {
    const old = width();
    S.nx = nx; S.narrow = narrow;
    if (narrow) S.join[1] = false;
    const f = width() / old;
    S.rows.forEach((r) => { r.x = r.x.map((x) => x * f); });
  }
  function open(box, title) {
    const total = box.rows.reduce((a, r) => a + r[0], 0);
    S = { ...structuredClone(box), rows: [] };
    S.rows = box.rows.map(([d, widths, b]) => {
      const sum = widths.reduce((a, v) => a + v, 0);
      let c = 0;
      return { d: d / total * box.ny, x: widths.slice(0, -1).map((v) => (c += v) / sum * width()), b: b ? [...b] : widths.map(() => '') };
    });
    name = title || '';
  }
  const label = (b) => b.name ? `${b.name} (${b.nx}×${b.ny}×${b.height})` : [`${b.nx}×${b.ny}×${b.height}`, tn(b.rows.reduce((a, r) => a + r[1].length, 0), '{n} compartment|{n} compartments'),
    [...new Set(b.rows.flatMap((r) => r[2] || []).filter((v) => v))].join(', '),
    b.join.some((v) => v) ? t('joined: {sides}', { sides: [t('Left'), t('Right'), t('Front'), t('Back side')].filter((_, i) => b.join[i]).join(', ') }) : '']
    .filter(Boolean).join(', ');

  // Nearest thing to a click: a compartment (battery tool), an edge, a vertical line inside a row or a line across.
  function hit(svg, e) {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x = q.x / CELL, y = S.ny - q.y / CELL;
    let from = 0, i = 0;
    while (i < S.rows.length - 1 && y > from + S.rows[i].d) from += S.rows[i++].d;
    const r = S.rows[i];
    if (tool) return x < 0 || x > width() || y < 0 || y > S.ny ? null : { i, cell: r.x.filter((v) => v < x).length };
    const dist = [x * CELL, (width() - x) * CELL, y * CELL, (S.ny - y) * CELL], side = dist.indexOf(Math.min(...dist));
    if (dist[side] < -4) return null;
    if (dist[side] < 7) return side === 1 && S.narrow ? null : { side, line: edges()[side] };
    const borders = [];
    S.rows.slice(0, -1).reduce((a, b) => (borders.push(a + b.d), a + b.d), 0);
    const nearest = (v, grid, own) => [...own, ...grid.filter((j) => !own.some((a) => Math.abs(a - j) < 0.2))].sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
    const X = nearest(x, linesX(), r.x), Y = nearest(y, Array.from({ length: S.ny * 2 - 1 }, (_, k) => (k + 1) / 2), borders);
    const dx = X == null ? 1e4 : Math.abs(X - x), dy = Y == null ? 1e4 : Math.abs(Y - y);
    if (dx === 1e4 && dy === 1e4) return null;
    return dx <= dy ? { i, X, line: [X * CELL, (S.ny - from) * CELL, X * CELL, (S.ny - from - r.d) * CELL] }
      : { Y, borders, line: [0, (S.ny - Y) * CELL, width() * CELL, (S.ny - Y) * CELL] };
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
    if (w[k] >= r.d) widen(S.rows.map((q) => q.d), i, [S.join[2], S.join[3]]).forEach((d, n) => { S.rows[n].d = d; });
    else { let c = 0; r.x = widen(w, k, [S.join[0], S.join[1]]).slice(0, -1).map((v) => (c += v)); }
  }
  function apply(c) {
    if (c.cell != null) {
      const b = S.rows[c.i].b;
      b[c.cell] = b[c.cell] === tool ? '' : tool;
      if (b[c.cell] === 'CR2032') coinRoom(c.i, c.cell);
    } else if (c.side != null) S.join[c.side] = !S.join[c.side];
    else if (c.X != null) {
      const r = S.rows[c.i], j = r.x.findIndex((a) => Math.abs(a - c.X) < EPS);
      if (j < 0) {
        const n = r.x.filter((v) => v < c.X).length;
        r.x.splice(n, 0, c.X); r.b.splice(n, 0, r.b[n]);
      } else { r.x.splice(j, 1); r.b.splice(j + 1, 1); }
    } else {
      const j = c.borders.findIndex((a) => Math.abs(a - c.Y) < EPS);
      if (j >= 0) { S.rows[j].d += S.rows[j + 1].d; S.rows.splice(j + 1, 1); } else {
        let from = 0, i = 0;
        while (c.Y > from + S.rows[i].d) from += S.rows[i++].d;
        const r = S.rows[i];
        S.rows.splice(i + 1, 0, { d: from + r.d - c.Y, x: [...r.x], b: [...r.b] });
        r.d = c.Y - from;
      }
    }
  }

  function drawPlan(svg, ghost) {
    const w = width() * CELL, d = S.ny * CELL, Y = (y) => d - y * CELL, out = [];
    const line = (a, b, c, e, cls) => out.push(svgEl('line', { x1: a, y1: b, x2: c, y2: e, class: cls }));
    if (S.narrow) out.push(svgEl('rect', { x: (S.nx - 1) * CELL, y: 0, width: 39.5, height: d, class: 'gf-narrow' }));
    linesX().forEach((x) => line(x * CELL, 0, x * CELL, d, x % 1 ? 'gf-half' : 'gf-line'));
    for (let y = 0.5; y < S.ny; y += 0.5) line(0, y * CELL, w, y * CELL, y % 1 ? 'gf-half' : 'gf-line');
    const inner = d - 2.9 + 1.4 * (S.join[2] + S.join[3]) - 1.2 * (S.rows.length - 1);
    let y = 0;
    S.rows.forEach((r, ri) => {
      if (y > 0) line(0, Y(y), w, Y(y), 'gf-wall');
      r.x.forEach((x) => line(x * CELL, Y(y), x * CELL, Y(y + r.d), 'gf-wall'));
      const across = w - 2.9 + 1.4 * (S.join[0] + S.join[1]) - 1.2 * r.x.length;
      let x = 0;
      sizes(r.x).forEach((a, i) => {
        const b = r.b[i], n = info.counts[`${ri} ${i} ${b}`];
        const text = b ? b + (n ? ` ×${n}` : '') : `${Math.round(across * a / width())} × ${Math.round(inner * r.d / S.ny)}`;
        if (b || tool) {
          const cell = svgEl('rect', { x: x * CELL + 2, y: Y(y + r.d) + 2, width: Math.max(0, a * CELL - 4), height: Math.max(0, r.d * CELL - 4), rx: 2, class: b ? 'gf-bat' : 'gf-cell' });
          if (tool) {
            for (const [k, v] of Object.entries({ tabindex: 0, role: 'button', 'data-cell': `${ri} ${i}`,
              'aria-label': t('Row {r}, compartment {c}: {what}', { r: ri + 1, c: i + 1, what: b || t('empty') }) })) cell.setAttribute(k, v);
          }
          out.push(cell);
        }
        if (a * CELL > text.length * 4.4 && r.d * CELL > 12) {
          const tx = svgEl('text', { x: (x + a / 2) * CELL, y: Y(y + r.d / 2) + 3 });
          tx.textContent = text;
          out.push(tx);
        }
        x += a;
      });
      y += r.d;
    });
    if (ghost) line(...ghost, 'gf-ghost');
    edges().forEach(([a, b, c, e], i) => {
      if (!S.join[i]) { line(a, b, c, e, 'gf-edge'); return; }
      for (let k = 0; k < (i < 2 ? S.ny : S.nx); k++) {
        for (const q of [14, (i > 1 && S.narrow && k === S.nx - 1 ? 39.5 : CELL) - 14]) { // clips instead of the wall
          const s = k * CELL + q;
          out.push(svgEl('rect', { ...(i < 2 ? { x: a - 3, y: s - 4, width: 6, height: 8 } : { x: s - 4, y: b - 3, width: 8, height: 6 }), class: 'gf-clip' }));
        }
      }
    });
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
  function number(title, lo, hi, get, set) {
    const val = h('input', { type: 'number', min: lo, max: hi, inputmode: 'numeric', 'aria-label': title, onchange: () => { set(clamp(val.value, lo, hi)); sync(); } });
    const btn = (d, text, aria) => h('button', { type: 'button', class: 'icon-btn tonal', 'aria-label': t(aria, { name: title }), onclick: () => { set(clamp(get() + d, lo, hi)); sync(); } }, text);
    const less = btn(-1, '−', 'Less: {name}'), more = btn(1, '+', 'More: {name}');
    const el = h('div', { class: 'gf-num' }, h('span', { text: title }), h('div', null, less, val, more));
    function sync() { val.value = get(); less.disabled = get() <= lo; more.disabled = get() >= hi; }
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
  const head = (ic, title, n) => h('div', { class: 'card-head' }, h('h3', null, icon(ic), title), n ? h('span', { class: 'count', text: String(n) }) : null);

  return () => {
    const g = gen;
    let ghost = null, debounce = 0, running = false, again = false, library = {}, slotsKey = '', stock = [];

    const nx = number(t('Width'), 1, 6, () => S.nx, (v) => { if (v !== S.nx) { setWidth(v, S.narrow); changed(); } });
    const ny = number(t('Depth'), 1, 6, () => S.ny, (v) => { if (v !== S.ny) { S.rows.forEach((r) => { r.d *= v / S.ny; }); S.ny = v; changed(); } });
    const hi = number(t('Height'), 2, 6, () => S.height, (v) => { if (v !== S.height) { S.height = v; changed(); } });
    const rows = number(t('Rows'), 1, 12, () => S.rows.length, (v) => {
      if (v === S.rows.length) return;
      S.rows = Array.from({ length: v }, (_, i) => { const r = S.rows[i] || S.rows.at(-1); return { d: S.ny / v, x: [...r.x], b: [...r.b] }; });
      changed();
    });
    const size = h('p', { class: 'muted small', role: 'status' });
    const tools = h('div', { class: 'chips', style: 'flex-wrap:wrap', role: 'group', 'aria-label': t('What a click on the plan does') });
    const hint = h('p', { class: 'muted small' });
    const plan = svgEl('svg', { class: 'gf-plan', role: 'group', 'aria-label': t('Plan of the box') });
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

    const narrow = toggle(t('Narrow right column'), t('For the 39.5 mm column at the drawer wall'), () => S.narrow, (v) => { setWidth(S.nx, v); changed(); });
    const scoop = toggle(t('Scoop'), t('Rounded front of each compartment'), () => S.scoop, (v) => { S.scoop = v; changed(); });
    const lip = toggle(t('Lip in another color'), t('One filament change near the end of the print'), () => S.lip, (v) => { S.lip = v; changed(); });
    const joins = h('div', { class: 'chips', style: 'flex-wrap:wrap' });
    const joinNote = h('div', { class: 'stack', hidden: true }, h('p', { class: 'muted small', text: t('The open side has no wall. The other box needs the same height, an equally long side and its opposite side open. Clips and wedges are added to the print by themselves.') }),
      h('button', { type: 'button', class: 'btn tonal', onclick: () => {
        const [l, r, f, b] = S.join;
        if (l) setWidth(S.nx, false);
        S.join = [r, l, b, f];
        name = '';
        changed();
        toast(t('The opposite sides are open now, change the dividers as you like.'));
      } }, icon('refresh'), t('Make the counterpart')));

    const fils = h('div', { class: 'stack' });
    const nameIn = h('input', { type: 'text', maxlength: '60', placeholder: t('Name (optional)'), 'aria-label': t('Name (optional)'), oninput: () => { name = nameIn.value; } });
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
    const saved = h('div', { class: 'stack' });

    put(view, page(pageHead('Gridfinity', t('Gridfinity boxes')), h('div', { class: 'gf' },
      h('div', { class: 'stack' },
        h('div', { class: 'card stack' }, h('div', { class: 'gf-nums' }, nx, ny, hi), size, tools, hint, problem, plan, h('p', { class: 'muted small gf-front', text: t('front of the drawer') }),
          h('div', { class: 'gf-nums' }, rows), h('p', { class: 'muted small', text: t('Compartments in each row') }), perRow),
        h('div', { class: 'card stack' }, head('box', t('Preview')),
          gl ? [shown, big] : note('warn', 'alert', t('This browser cannot show the 3D preview.')))),
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, head('layers', t('Shape')), narrow, scoop, lip),
        h('div', { class: 'card stack' }, head('link', t('Join another box')), joins, joinNote),
        h('div', { class: 'card' }, fils),
        h('div', { class: 'card stack' }, head('box', t('This box')), h('div', { class: 'field box' }, nameIn), pieces, h('div', { class: 'actions' }, add, save)),
        h('div', { class: 'card stack' }, queue, print, studio, opened),
        h('div', { class: 'card stack' }, saved)))));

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
    const anyLip = () => (list.length ? list.some((b) => b.lip) : S.lip);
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
      put(fils, head('spool', t('Filaments')), choice(0, t('Box filament')), S.lip || anyLip() ? choice(1, t('Lip filament')) : null,
      clash() ? note('err', 'alert', t('The box and the lip must be printed from the same material.')) : null);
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
      put(queue, head('clipboard', t('To print'), list.length),
        list.map((b, i) => h('div', { class: 'gf-item' },
          h('button', { type: 'button', class: 'btn text', title: t('Open {name}', { name: label(b) }), onclick: () => { const { count: c, name: n, ...box } = b; open(box, n); changed(); window.scrollTo(0, 0); } }, label(b)),
          number(t('Pieces'), 1, 20, () => b.count, (v) => { b.count = v; store('list', list); buttons(); }),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('Remove {name}', { name: label(b) }), onclick: () => { list.splice(i, 1); drawList(); } }, icon('close')))),
        h('p', { class: 'muted small', text: list.length ? t('Everything goes into one job, on several plates when needed.') : t('The list is empty, only the box above will be sliced.') }),
        list.length ? h('button', { type: 'button', class: 'btn text', onclick: async () => {
          if (await confirmDialog(t('Clear the print list?'), [], t('Clear the list'), true)) { list = []; if (g === gen) drawList(); }
        } }, t('Clear the list')) : null);
      drawFilaments();
    }
    async function loadLibrary() {
      try { library = (await api('api/gridfinity/library')).boxes || {}; } catch (e) {
        if (g === gen) put(saved, head('bookmark', t('Saved boxes')), note('err', 'alert', e.message));
        return;
      }
      if (g !== gen) return;
      const names = Object.keys(library);
      put(saved, head('bookmark', t('Saved boxes'), names.length), names.length ? names.map((n) => h('div', { class: 'gf-item' },
        h('button', { type: 'button', class: 'btn text', title: t('Open {name}', { name: n }), onclick: () => { open(library[n], n); changed(); window.scrollTo(0, 0); } }, n),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `${t('Delete')}: ${n}`, onclick: async () => {
          if (!(await confirmDialog(t('Delete the saved box?'), [n], t('Delete'), true))) return;
          act(null, async () => { await api(`api/gridfinity/library/${enc(n)}`, { method: 'DELETE' }); await loadLibrary(); });
        } }, icon('trash')))) : h('p', { class: 'muted small', text: t('Nothing saved yet.') }));
    }

    function drawTools() {
      put(tools, ['', ...BATTERIES].map((b) => h('button', { type: 'button', class: 'chip' + (b === tool ? ' on' : ''), 'aria-pressed': b === tool ? 'true' : 'false',
        onclick: () => { tool = b; drawTools(); drawPlan(plan); } }, b === 'CR2032' ? t('CR2032 and 1632') : b || t('Dividers'))));
      hint.textContent = !tool ? t('Click a grid line to add a divider, click again to remove it. Click an edge to open that side for joining.')
        : COINS.includes(tool) ? t('Click a compartment to fill it with slots for {type} standing on edge. Click again to remove them.', { type: tool })
          : t('Click a compartment to fill it with holders for {type} standing upright. Click again to remove them.', { type: tool });
    }
    function draw() {
      [nx, ny, hi, rows, pieces, narrow, scoop, lip].forEach((c) => c.sync());
      nameIn.value = name;
      const w = width() * CELL - 0.5 + 0.2 * (S.join[0] + S.join[1]), d = S.ny * CELL - 0.5 + 0.2 * (S.join[2] + S.join[3]);
      size.textContent = t('{w} × {d} × {h} mm.', { w: mm(w), d: mm(d), h: mm(S.height * 7 + LIP) })
        + (info.top > S.height * 7 ? ' ' + t('{h} mm with the batteries in, no other box fits on top.', { h: mm(info.top) }) : '');
      put(perRow, S.rows.map((r, i) => number(S.rows.length > 1 && i === 0 ? t('Row {n} (front)', { n: 1 }) : S.rows.length > 1 && i === S.rows.length - 1 ? t('Row {n} (back)', { n: i + 1 }) : t('Row {n}', { n: i + 1 }),
        1, 24, () => r.x.length + 1, (v) => { if (v !== r.x.length + 1) { r.x = even(v); r.b = Array.from({ length: v }, (_, j) => r.b[j] ?? r.b.at(-1)); changed(); } })));
      put(joins, [t('Left'), t('Right'), t('Front'), t('Back side')].map((s, i) => h('button', { type: 'button', class: 'chip' + (S.join[i] ? ' on' : ''),
        'aria-pressed': S.join[i] ? 'true' : 'false', disabled: i === 1 && S.narrow, onclick: () => { S.join[i] = !S.join[i]; changed(); } }, s)));
      joinNote.hidden = !S.join.some((v) => v);
      put(problem, error ? note('err', 'alert', error) : null);
      drawPlan(plan);
      drawFilaments();
    }
    function changed() {
      ghost = null;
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

    plan.addEventListener('pointermove', (e) => { const c = e.pointerType === 'mouse' && !tool && hit(plan, e); const l = (c && c.line) || null; if (String(l) !== String(ghost)) { ghost = l; drawPlan(plan, ghost); } });
    plan.addEventListener('pointerleave', () => { if (ghost) { ghost = null; drawPlan(plan); } });
    plan.addEventListener('click', (e) => { const c = hit(plan, e); if (c) { apply(c); changed(); } });
    plan.addEventListener('keydown', (e) => {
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

    drawTools();
    if (gl && off) gl.mesh(off);
    draw();
    drawList();
    loadLibrary();
    preview();
  };
})();
