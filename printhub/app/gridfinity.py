"""Gridfinity boxes: checks the box from the panel, runs OpenSCAD (WebAssembly in Node) and writes a multi-plate 3MF.

A box is {nx, ny, height, narrow, narrow_y?, labels?: [[r, i, text], ...], stand?, cuts?: [[r, i, k, depth %, width %], ...], scoop, lip, join: [left, right, front, back], rows: [[depth, [widths], [fillings]?], ...], open?: [[r, i, k], ...]}
with rows front to back and depths and widths in grid cells; gridfinity.scad draws it. A filling is "" (none), a battery or the list of holes
in a solid block: [[shape, x, y, width, length, depth, angle], ...] in mm, x and y of the center from the front left corner of the free area.
A baseplate for a shelf is {width, depth, x: [mode, side], y: [mode, side], mount} (plate_layout, plate.scad).
open = no divider between compartment i of row r and compartment k of the row behind it; a filling of merged compartments belongs to the front one,
a label to the back one. cuts = hand openings in the divider at the same place, r = -1 (and i = 0) in the front wall. stand = label cards stand upright.
"""
import asyncio
import json
import logging
import math
import os
import re
import tempfile
import zipfile
from pathlib import Path
from xml.sax.saxutils import quoteattr

from .ams import base_type
from .i18n import tr
from .slicer import KNOWN_TYPES, MACHINE, _stub, filament_stub, process_stub

log = logging.getLogger("p2st.gridfinity")

SCAD = Path(__file__).with_name("gridfinity.scad")
PLATE_SCAD = Path(__file__).with_name("plate.scad")
OPENSCAD = os.environ.get("P2ST_OPENSCAD", "/opt/p2st/openscad.js")
BATTERIES = ("AA", "AAA", "CR2032", "LR44", "9V", "18650", "21700")  # = BATTERIES in gridfinity.scad
SHAPES = ("circle", "ellipse", "rect", "slot", "hex")  # = hole() in gridfinity.scad
MAX_HOLES = 120                     # per compartment
HEIGHT_MAX = 33                     # units of 7 mm; 33 with the lip is 235 mm of the 256 mm the P2S prints
MAX_BOXES, MAX_COPIES, MAX_PIECES, MAX_SAVED = 40, 20, 60, 200
MAX_LABELS, MAX_TEXT = 36, 24
NARROW_MM = 39.5
FONTS = ("/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
BED, MARGIN, GAP = 256, 1.8, 3      # P2S plate in mm, free edge, distance between the parts
STRIDE = BED * 1.2                  # distance of the plates in a Bambu Studio project
COLOR = re.compile(r"#[0-9A-Fa-f]{6}")
BATTERY_INFILL = "8%"  # the block around batteries and holes carries nothing, it is only closed so that no dirt falls in
_one = asyncio.Semaphore(1)         # one OpenSCAD at a time, Home Assistant shares the host


class GridError(ValueError):
    """User-facing problem of a box."""


# --- input --------------------------------------------------------------------------------------

def _ratios(v, mm: float, cells: int) -> list[float]:
    """Parts in grid cells, so that the same shape always has the same record (1:1 = 3:3)."""
    if not (isinstance(v, list) and 1 <= len(v) <= 24 and all(type(x) in (int, float) and 0 < x < 100 for x in v)):
        raise GridError(tr("Invalid box."))
    if min(v) / sum(v) * (mm - 2.4 - 1.2 * (len(v) - 1)) < 8:
        raise GridError(tr("A compartment would be narrower than 8 mm."))
    return [round(x / sum(v) * cells, 3) for x in v]


def _filling(f):
    """One entry of the list of fillings."""
    if isinstance(f, str) and (f == "" or f in BATTERIES):
        return f
    if not isinstance(f, list) or len(f) > MAX_HOLES:
        raise GridError(tr("Invalid box."))
    for h in f:
        if not (isinstance(h, list) and len(h) == 7 and isinstance(h[0], str) and h[0] in SHAPES and all(
                type(v) in (int, float) and lo <= v <= hi for v, (lo, hi) in zip(h[1:], ((0, 260), (0, 260), (2, 260), (2, 260), (1, 7 * HEIGHT_MAX), (-360, 360))))):
            raise GridError(tr("Invalid box."))
    return [[h[0], *(round(v, 2) for v in h[1:])] for h in f]


def _merged(rows: list, joined) -> list:
    """Checks the removed parts of the dividers and that every filled compartment stays a rectangle."""
    if not (isinstance(joined, list) and len(joined) <= 300 and all(
            isinstance(o, list) and len(o) == 3 and all(type(v) is int and v >= 0 for v in o) for o in joined)):
        raise GridError(tr("Invalid box."))
    def side(r, i):
        w = rows[r][1]
        return sum(w[:i]), sum(w[:i + 1])
    joined = sorted({tuple(o) for o in joined})
    for r, i, k in joined:
        if r + 1 >= len(rows) or i >= len(rows[r][1]) or k >= len(rows[r + 1][1]):
            raise GridError(tr("Invalid box."))
        (a, b), (c, d) = side(r, i), side(r + 1, k)
        if min(b, d) - max(a, c) < .09:  # in cells; narrower parts hide behind the dividers
            raise GridError(tr("Invalid box."))
        for fill in (rows[r][2][i] if len(rows[r]) > 2 else "", rows[r + 1][2][k] if len(rows[r + 1]) > 2 else ""):
            if fill != "" and (abs(a - c) > .02 or abs(b - d) > .02):
                raise GridError(tr("Only a rectangular compartment can be filled. Put the divider back or remove the filling."))
        if len(rows[r + 1]) > 2 and rows[r + 1][2][k] != "":
            raise GridError(tr("Invalid box."))
    for r, row in enumerate(rows):  # the rest of a filled stack
        for i, fill in enumerate(row[2] if len(row) > 2 else []):
            at = (r, i)
            while fill != "" and (up := [o for o in joined if o[:2] == at]):
                nxt = (at[0] + 1, up[0][2])
                (a, b), (c, d) = side(*at), side(*nxt)
                if len(up) > 1 or abs(a - c) > .02 or abs(b - d) > .02 or sum(o[0] + 1 == nxt[0] and o[2] == nxt[1] for o in joined) > 1:
                    raise GridError(tr("Only a rectangular compartment can be filled. Put the divider back or remove the filling."))
                at = nxt
    return [list(o) for o in joined]


def _cell(v) -> float:
    """Width in mm of the last column / row: off = 42."""
    return 42 if not v else NARROW_MM if v is True else v


def _labels(box: dict, d, wide: float, deep: float) -> list:
    """[[row, compartment, text]] of the label cards at the back of an empty compartment at least 39 mm wide."""
    bad = GridError(tr("Invalid box."))
    if not (isinstance(d, list) and len(d) <= MAX_LABELS and all(
            isinstance(q, list) and len(q) == 3 and type(q[0]) is int and type(q[1]) is int and isinstance(q[2], str) for q in d)):
        raise bad
    rows, out, links, join = box["rows"], {}, box.get("open", []), box["join"]
    full = {(r, i) for r, row in enumerate(rows) if len(row) > 2 for i, f in enumerate(row[2]) if f != ""}
    for r, i, k in links:  # sorted front to back
        if (r, i) in full:
            full.add((r + 1, k))
    for r, i, text in d:
        text = " ".join("".join(c for c in text if c.isprintable()).split())
        if not text or not 0 <= r < len(rows) or not 0 <= i < len(rows[r][1]):
            continue
        if len(text) > MAX_TEXT:
            raise GridError(tr("A label can have at most {n} characters.", n=MAX_TEXT))
        while behind := next((o for o in links if o[:2] == [r, i]), None):  # merged compartments: at their back
            r, i = r + 1, behind[2]
        n = len(rows[r][1])
        width = (wide - 2.4 - 1.2 * (n - 1)) * rows[r][1][i] / sum(rows[r][1]) - 5 * (join[0] and i == 0) - 5 * (join[1] and i == n - 1)
        room = (7 * box["height"] - 6.75) * (1 - max([0, *(c[3] for c in box.get("cuts", []) if c[:2] == [r, i])]) / 100)  # below a hand opening
        depth = (deep - 2.4 - 1.2 * (len(rows) - 1)) * rows[r][0] / sum(x[0] for x in rows)
        if room < 14 or width < 39 or depth < (14 if box.get("stand") else 24) or (r == len(rows) - 1 and join[3]) or (r, i) in full:
            raise GridError(tr("No room for the label “{text}”: it needs an empty compartment at least 39 mm wide and height 3 or more, with a wall behind it that is not cut out too deep.", text=text))
        out[r, i] = text
    return [[r, i, text] for (r, i), text in sorted(out.items())]


def check(d) -> dict:
    """Clean box from untrusted input; everything that reaches OpenSCAD passes through here."""
    bad = GridError(tr("Invalid box."))
    if not isinstance(d, dict):
        raise bad
    box = {}
    for key, lo, hi in (("nx", 1, 6), ("ny", 1, 6), ("height", 2, HEIGHT_MAX)):  # 6 cells = 251.5 mm of the 256 mm plate
        if type(d.get(key)) is not int or not lo <= d[key] <= hi:
            raise bad
        box[key] = d[key]
    for key in ("scoop", "lip"):
        box[key] = d.get(key) is True
    for key in ("narrow", "narrow_y"):  # off, the 39.5 mm drawer column, or a width of its own
        v = d.get(key)
        if type(v) in (int, float):
            if not 15 <= v < 42:
                raise bad
            v = True if v == NARROW_MM else round(float(v), 1)
        elif v not in (None, True, False):
            v = False
        if key == "narrow" or v:  # narrow_y is not stored when off, older boxes stay as they are
            box[key] = v or False
    join, rows = d.get("join"), d.get("rows")
    if not (isinstance(join, list) and len(join) == 4 and all(type(x) is bool for x in join)):
        raise bad
    if box["narrow"] and join[1]:
        raise GridError(tr("The narrow column ends at the drawer wall, nothing can be joined to its right."))
    if box.get("narrow_y") and join[3]:
        raise GridError(tr("The narrow row ends at the drawer wall, nothing can be joined behind it."))
    box["join"] = list(join)
    if not (isinstance(rows, list) and rows and all(isinstance(r, list) and len(r) in (2, 3) for r in rows)):
        raise bad
    wide, deep = box["nx"] * 42 - 42 + _cell(box["narrow"]) - .5, box["ny"] * 42 - 42 + _cell(box.get("narrow_y")) - .5
    depths = _ratios([r[0] for r in rows], deep, box["ny"])
    box["rows"] = []
    for depth, r in zip(depths, rows):
        row = [depth, _ratios(r[1], wide, box["nx"])]
        if len(r) == 3:
            if not (isinstance(r[2], list) and len(r[2]) == len(r[1])):
                raise bad
            fills = [_filling(f) for f in r[2]]
            if any(f != "" for f in fills):
                row.append(fills)
        box["rows"].append(row)
    if d.get("open") and (joined := _merged(box["rows"], d["open"])):
        box["open"] = joined
    if d.get("hex") and (holes := _hex(box, d["hex"])):
        box["hex"] = holes
    if d.get("cuts") and (cuts := _cuts(box, d["cuts"], wide)):
        box["cuts"] = cuts
    if d.get("stand") is True:
        box["stand"] = True
    if d.get("labels") and (labels := _labels(box, d["labels"], wide, deep)):
        box["labels"] = labels
    return box


def _cuts(box: dict, d, wide: float) -> list:
    """Hand openings [[r, i, k, depth %, width %]]; what has no wall any more or is too narrow is dropped."""
    if not (isinstance(d, list) and len(d) <= 200 and all(isinstance(q, list) and len(q) == 5 and all(type(n) is int for n in q)
                                                          and 10 <= q[3] <= 100 and 10 <= q[4] <= 100 for q in d)):
        raise GridError(tr("Invalid box."))
    rows, out = box["rows"], {}

    def side(r, i):
        v = rows[r][1]
        k = (wide - 2.4 - 1.2 * (len(v) - 1)) / sum(v)
        return k * sum(v[:i]) + 1.2 * i, k * sum(v[:i + 1]) + 1.2 * i
    for r, i, k, depth, width in d:
        if not (-1 <= r < len(rows) - 1 and 0 <= k < len(rows[r + 1][1]) and (i == 0 if r < 0 else 0 <= i < len(rows[r][1]))) or (
                box["join"][2] if r < 0 else [r, i, k] in box.get("open", [])):
            continue
        (a, b), (c, e) = side(max(r, 0), k if r < 0 else i), side(r + 1, k)
        if min(b, e) - max(a, c) >= 28:
            out[r, i, k] = [r, i, k, depth, width]
    return [out[q] for q in sorted(out)]


def _hex(box: dict, d) -> dict | None:
    """Walls and dividers with honeycomb holes; what no longer exists (a removed divider, a joined side) is dropped."""
    bad = GridError(tr("Invalid box."))
    if not isinstance(d, dict):
        raise bad
    walls, rows = d.get("walls"), box["rows"]
    if not (isinstance(walls, list) and len(walls) == 4 and all(type(v) is bool for v in walls)):
        raise bad
    lists = []
    for key, size in (("x", 2), ("y", 3)):
        v = d.get(key, [])
        if not (isinstance(v, list) and len(v) <= 200 and all(
                isinstance(q, list) and len(q) == size and all(type(n) is int for n in q) for q in v)):
            raise bad
        lists.append(sorted({tuple(q) for q in v}))
    x = [[r, i] for r, i in lists[0] if 0 <= r < len(rows) and 0 < i < len(rows[r][1])]
    y = [[r, i, k] for r, i, k in lists[1] if 0 <= r < len(rows) - 1 and 0 <= i < len(rows[r][1]) and 0 <= k < len(rows[r + 1][1])]
    walls = [w and not j for w, j in zip(walls, box["join"])]
    return {"walls": walls, "x": x, "y": y} if any(walls) or x or y else None


# --- baseplates for a shelf ----------------------------------------------------------------------

PIECE = 252.4           # longest piece that fits on the plate (= BED - 2 * MARGIN)
SHELF_MIN, SHELF_MAX = 43, 1500
MOUNTS = ("", "screws", "magnets")


def check_plate(d) -> dict:
    bad = GridError(tr("Invalid box."))
    if not isinstance(d, dict):
        raise bad
    plate = {}
    for key in ("width", "depth"):
        if type(d.get(key)) not in (int, float) or not SHELF_MIN <= d[key] <= SHELF_MAX:
            raise GridError(tr("The shelf has to be {lo} to {hi} mm.", lo=SHELF_MIN, hi=SHELF_MAX))
        plate[key] = round(float(d[key]), 1)
    for key, sides in (("x", ("right", "left", "both")), ("y", ("back", "front", "both"))):
        v = d.get(key)
        if not (isinstance(v, list) and len(v) == 2 and v[0] in ("edge", "narrow") and v[1] in sides):
            raise bad
        plate[key] = list(v)
    if d.get("mount", "") not in MOUNTS:
        raise bad
    plate["mount"] = d.get("mount", "")
    return plate


def _axis(length: float, mode: str, side: str) -> list[dict]:
    """One direction of the shelf cut into pieces: [{cells: [mm], edge: [before, after]}]; side "both" halves the rest."""
    n = int((length - .5) // 42)          # .5 mm of play in the shelf
    both = side == "both"
    rest = round((length - .5 - n * 42) / (2 if both else 1), 2)
    narrow = mode == "narrow" and rest >= 15
    cells = [rest] * (narrow and both) + [42] * n + [rest] * narrow
    edge = 0 if narrow or rest < 2 else rest   # a strip under 2 mm would only curl
    for k in range(1, len(cells) + 1):
        base, extra = divmod(len(cells), k)
        groups, at = [], 0
        for i in range(k):
            size = base + (i < extra)
            groups.append(cells[at:at + size])
            at += size
        if all(sum(g) + (edge if i == k - 1 else 0) + (edge if both and i == 0 else 0) <= PIECE for i, g in enumerate(groups)):
            break
    out = [{"cells": g, "edge": [edge if both and i == 0 else 0, edge if i == len(groups) - 1 else 0]} for i, g in enumerate(groups)]
    if side in ("left", "front"):  # the same, mirrored
        out = [{"cells": p["cells"][::-1], "edge": p["edge"][::-1]} for p in out[::-1]]
    return out


def plate_layout(plate: dict) -> dict:
    """{pieces: [{col, row, x, y, w, d, cols, rows, edge, pockets}], connectors, cells: [nx, ny], rest: [x, y]}; x, y from the front left corner."""
    xs = _axis(plate["width"], *plate["x"])
    ys = _axis(plate["depth"], *plate["y"])
    pieces, connectors, y = [], 0, 0
    for j, py in enumerate(ys):
        x = 0
        for i, px in enumerate(xs):
            w, d = sum(px["cells"]) + sum(px["edge"]), sum(py["cells"]) + sum(py["edge"])
            pieces.append({"col": i, "row": j, "x": round(x, 1), "y": round(y, 1), "w": round(w, 1), "d": round(d, 1),
                           "cols": px["cells"], "rows": py["cells"], "edge": px["edge"] + py["edge"],
                           "pockets": [int(i > 0), int(i < len(xs) - 1), int(j > 0), int(j < len(ys) - 1)]})
            connectors += (len(py["cells"]) - 1 if i else 0) + (len(px["cells"]) - 1 if j else 0)
            x += w
        y += d
    whole = [sum(c == 42 for p in a for c in p["cells"]) for a in (xs, ys)]
    rest = [round(plate[k] - .5 - sum(sum(p["cells"]) for p in a), 1) for k, a in (("width", xs), ("depth", ys))]  # a narrow row uses it up
    return {"pieces": pieces, "connectors": connectors, "cells": whole, "rest": rest}


def plate_parts(plate: dict) -> list[tuple]:
    """Pieces to print, the same ones counted together: [(defs of plate.scad, count)]; connectors with two spares."""
    layout = plate_layout(plate)
    parts = []
    for p in layout["pieces"]:
        defs = {"cols": p["cols"], "rows": p["rows"], "edge": p["edge"], "pockets": p["pockets"], "mount": plate["mount"]}
        same = next((x for x in parts if x[0] == defs), None)
        if same:
            same[1] += 1
        else:
            parts.append([defs, 1])
    if layout["connectors"]:
        parts.append([{"part": "bone"}, layout["connectors"] + 2])
    return [tuple(x) for x in parts]


def clean_name(name) -> str:
    return re.sub(r"[^\w+ .-]", "", str(name or "")).strip()[:60]


def default_name(box: dict) -> str:
    cells = sorted({b if isinstance(b, str) else "holes" for r in box["rows"] if len(r) == 3 for b in r[2] if b != ""})
    return " ".join([f"{box['nx']}x{box['ny']}x{box['height']}", *cells])


def check_print(d: dict) -> dict:
    """{boxes: [box + count + name], filaments: [{type, color} body, lip]} to the spec stored with the job."""
    boxes, fils = d.get("boxes"), d.get("filaments")
    if d.get("plate") is not None:
        plate = check_plate(d["plate"])
        if not (isinstance(fils, list) and fils and isinstance(fils[0], dict) and isinstance(fils[0].get("color"), str)
                and COLOR.fullmatch(fils[0]["color"]) and base_type(str(fils[0].get("type") or "")) in KNOWN_TYPES):
            raise GridError(tr("Choose the filament of the box and of the lip."))
        return {"boxes": [], "plate": plate, "filaments": [{"type": base_type(fils[0]["type"]), "color": fils[0]["color"].upper()}]}
    if not (isinstance(boxes, list) and 1 <= len(boxes) <= MAX_BOXES):
        raise GridError(tr("Add 1 to {n} boxes.", n=MAX_BOXES))
    out = []
    for b in boxes:
        box = check(b)
        n = b.get("count")
        if type(n) is not int or not 1 <= n <= MAX_COPIES:
            raise GridError(tr("Invalid box."))
        same = next((x for x in out if x["box"] == box), None)
        if same:
            same["count"] += n
        else:
            out.append({"box": box, "count": n, "name": clean_name(b.get("name")) or default_name(box)})
    if sum(x["count"] for x in out) > MAX_PIECES:
        raise GridError(tr("One job can have at most {n} boxes.", n=MAX_PIECES))
    if not (isinstance(fils, list) and len(fils) == 2 and all(
            isinstance(f, dict) and isinstance(f.get("color"), str) and COLOR.fullmatch(f["color"])
            and base_type(str(f.get("type") or "")) in KNOWN_TYPES for f in fils)):
        raise GridError(tr("Choose the filament of the box and of the lip."))
    fils = [{"type": base_type(f["type"]), "color": f["color"].upper()} for f in fils]
    if any(x["box"]["lip"] or x["box"].get("labels") for x in out):
        if fils[0]["type"] != fils[1]["type"]:
            raise GridError(tr("The box and the lip must be printed from the same material."))
    else:
        fils = fils[:1]
    return {"boxes": out, "filaments": fils}


def title(spec: dict) -> str:
    if p := spec.get("plate"):
        return f"Gridfinity {p['width']:g}x{p['depth']:g}"
    n = sum(x["count"] for x in spec["boxes"])
    names = list(dict.fromkeys(x["name"] for x in spec["boxes"]))
    return ", ".join(names[:3]) + ("…" if len(names) > 3 else "") + (f" ({n}×)" if n > 1 else "")


class Library:
    """Saved boxes {name: box} in one JSON file."""

    def __init__(self, path: Path):
        self.path = path

    def load(self) -> dict:
        try:
            return json.loads(self.path.read_text("utf-8"))
        except FileNotFoundError:
            return {}

    def _write(self, lib: dict) -> None:
        tmp = self.path.with_suffix(".tmp")
        tmp.write_text(json.dumps(lib, ensure_ascii=False, indent=1), "utf-8")
        tmp.replace(self.path)

    def save(self, name, box: dict) -> str:
        """A taken name with another shape gets v2, v3…; nothing is overwritten."""
        lib = self.load()
        base = key = clean_name(name) or default_name(box)
        n = 2
        while key in lib and lib[key] != box:
            key, n = f"{base} v{n}", n + 1
        if key not in lib and len(lib) >= MAX_SAVED:
            raise GridError(tr("Too many saved boxes, delete some first."))
        lib[key] = box
        self._write(lib)
        return key

    def delete(self, name: str) -> None:
        lib = self.load()
        if lib.pop(name, None) is not None:
            self._write(lib)


# --- OpenSCAD -----------------------------------------------------------------------------------

def _defs(box: dict) -> dict:
    return {"nx": box["nx"], "ny": box["ny"], "height": box["height"], "narrow": box["narrow"], "narrow_y": box.get("narrow_y", False),
            "labels": [q[:2] for q in box.get("labels", [])], "stand": box.get("stand", False), "cuts": box.get("cuts", []),
            "scoop": 8 if box["scoop"] else 0, "join": [int(x) for x in box["join"]], "rows": box["rows"], "open": box.get("open", []),
            "hex": [[int(v) for v in h["walls"]], h["x"], h["y"]] if (h := box.get("hex")) else []}


async def _openscad(defs: dict, height: int = 99, scad: Path = SCAD) -> tuple[str, list]:
    """Run gridfinity.scad (or plate.scad); returns (OFF text, batteries [[row, compartment, type, count, top in mm]])."""
    args = [x for k, v in defs.items() for x in ("-D", f"{k}={json.dumps(v)}")]
    async with _one:
        with tempfile.TemporaryDirectory() as d:
            out = Path(d) / "out.off"
            try:
                p = await asyncio.create_subprocess_exec(
                    "nice", "-n", "10", "node", OPENSCAD, "-o", str(out), *args, str(scad),
                    stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.PIPE)
            except OSError as e:
                raise GridError(tr("The box could not be generated, see the add-on log.")) from e
            try:
                err = (await asyncio.wait_for(p.communicate(), 180))[1].decode("utf-8", "replace")
            except asyncio.TimeoutError as e:
                raise GridError(tr("Generating the box took too long.")) from e
            finally:
                if p.returncode is None:
                    p.kill()
                    await p.wait()
            if p.returncode or not out.exists():
                log.error("OpenSCAD failed (%s): %s", p.returncode, err[-800:])
                raise GridError(tr("The box could not be generated, see the add-on log."))
            off = out.read_text("utf-8")
    cells = []
    for r, i, kind, n, low, top in re.findall(r"BATTERY (\d+) (\d+) (\w+) (\d+) (\d+) ([\d.]+)", err):
        if n == "0":
            raise GridError(tr("The {type} battery does not fit into its compartment, make it larger.", type=kind))
        if int(low) > height:
            raise GridError(tr("The {type} battery needs a box with height {n} or more.", type=kind, n=-(-int(low) // 3) * 3))  # the panel offers heights in steps of 3
        cells.append([int(r), int(i), kind, int(n), float(top)])
    return off, cells


async def preview(box: dict) -> dict:
    """Colored OFF for the viewer; the panel recolors the body and the lip itself."""
    off, cells = await _openscad({**_defs(box), "preview": ["#010101", "#020202"]}, box["height"])
    return {"off": off, "batteries": cells}


def parse_off(text: str) -> tuple[list, list]:
    """(vertices, triangles); larger faces are fanned."""
    lines = iter(text.split("\n"))
    head = next(lines).split()
    nv, nf = map(int, (head[1:] if len(head) > 1 else next(lines).split())[:2])
    vs = [tuple(map(float, next(lines).split()[:3])) for _ in range(nv)]
    tris = []
    for _ in range(nf):
        f = list(map(int, (line := next(lines).split())[1:int(line[0]) + 1]))
        tris += [(f[0], f[k], f[k + 1]) for k in range(1, len(f) - 1)]
    if not tris:
        raise GridError(tr("The box could not be generated, see the add-on log."))
    return vs, tris


# --- 3MF ----------------------------------------------------------------------------------------

def joints(items: list) -> list[tuple]:
    """Clips and wedges for the joined sides: [(part, box height, count)]. Two marked sides make one joint, an odd one gets a full set."""
    sides = {}  # (height, cells along the joint, narrow cell) -> marked sides in the whole job
    for x in items:
        b = x["box"]
        j = b["join"]
        for n, key in ((j[0] + j[1], (b["height"], b["ny"], b.get("narrow_y", False))), (j[2] + j[3], (b["height"], b["nx"], b["narrow"]))):
            sides[key] = sides.get(key, 0) + n * x["count"]
    clips, wedges = 0, {}
    for (height, cells, short), n in sides.items():
        pairs = -(-n // 2)
        clips += (2 * cells - (_cell(short) < 36)) * pairs
        wedges[height] = wedges.get(height, 0) + 2 * pairs  # one in each corner, as long as the box is high
    return [("clip", 3, clips)] * bool(clips) + [("wedge", h, n) for h, n in wedges.items() if n]


async def card_text(text: str) -> tuple:
    """Raised text of a label card, fitted to 31 x 9 mm and centered on the card."""
    font = next(f for f in FONTS if Path(f).exists())
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / "text.scad"
        lines = [text]
        if len(text) > 13 and (spaces := [i for i, c in enumerate(text) if c == " "]):  # a long text in two lines stays readable
            cut = min(spaces, key=lambda i: abs(i - len(text) / 2))
            lines = [text[:cut], text[cut + 1:]]
        src.write_text(f'use <{font}>\n' + "".join(
            f'translate([0, {4 * (len(lines) - 1) - 8 * n}, 0]) linear_extrude(0.6) text({json.dumps(line, ensure_ascii=False)}, size=6, $fn=24, '
            'font="DejaVu Sans:style=Bold", halign="center", valign="center");\n' for n, line in enumerate(lines)), "utf-8")
        off, _ = await _openscad({}, scad=src)
    vs, tris = parse_off(off)
    (x0, x1), (y0, y1) = [(min(c), max(c)) for c in list(zip(*vs))[:2]]
    k = min(1, 31 / (x1 - x0), 9 / (y1 - y0))
    return [((x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k, z + .8) for x, y, z in vs], tris


def card() -> tuple:
    """The card itself, 36 x 12 x 0.8 mm."""
    vs = [(x, y, z) for z in (0, .8) for y in (-6, 6) for x in (-18, 18)]
    quads = ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))
    return vs, [t for a, b, c, d in quads for t in ((a, b, c), (a, c, d))]


def pack(sizes: list[tuple]) -> list[tuple]:
    """Shelf packing of (w, d) rectangles, each plate centered: [(plate, x, y)] of their lower left corners, in input order."""
    out = [None] * len(sizes)
    room = BED - 2 * MARGIN + 1e-6
    shelves = []  # [plate, y, depth, used width]
    used = []     # used depth per plate
    for i in sorted(range(len(sizes)), key=lambda i: (-sizes[i][1], -sizes[i][0])):
        w, d = sizes[i]
        if w > room or d > room:
            raise GridError(tr("The box is larger than the build plate."))
        shelf = next((s for s in shelves if d <= s[2] + 1e-6 and s[3] + w <= room), None)
        if not shelf:
            plate = next((p for p, u in enumerate(used) if u + d <= room), len(used))
            if plate == len(used):
                used.append(0)
            shelf = [plate, used[plate], d, 0]
            used[plate] += d + GAP
            shelves.append(shelf)
        out[i] = (shelf[0], MARGIN + shelf[3], MARGIN + shelf[1])
        shelf[3] += w + GAP
    for p in range(len(used)):
        some = [i for i, s in enumerate(out) if s[0] == p]
        dx, dy = ((BED - MARGIN - max(out[i][k + 1] + sizes[i][k] for i in some)) / 2 for k in (0, 1))
        for i in some:
            out[i] = (p, out[i][1] + dx, out[i][2] + dy)
    return out


def _mesh(oid: int, mesh: tuple) -> str:
    vs, tris = mesh
    return (f'<object id="{oid}" type="model"><mesh><vertices>' + "".join('<vertex x="%.5f" y="%.5f" z="%.5f"/>' % v for v in vs)
            + "</vertices><triangles>" + "".join('<triangle v1="%d" v2="%d" v3="%d"/>' % t for t in tris) + "</triangles></mesh></object>\n")


def project_settings(filaments: list[dict], studio: bool = False) -> dict:
    """The least a project needs: without the shrink, soluble, nozzle, printable and *_settings_id keys the Bambu Studio CLI
    crashes, and without the Bambu Studio header it drops the plates and the second filament. The real values come
    from the profiles sent with the slicing request. studio = for opening in Bambu Studio: it takes the presets by name
    and on top of them only the values listed in different_settings_to_system."""
    n = len(filaments)
    prof = profiles({"filaments": filaments})
    over = {k: v for k, v in prof["process"].items() if k not in ("name", "inherits", "from", "type", "curr_bed_type")}
    extra = {**over, "curr_bed_type": prof["process"]["curr_bed_type"], "inherits_group": [""] * (n + 2),
             "different_settings_to_system": [";".join(sorted(over))] + [""] * (n + 1),
             "filament_diameter": ["1.75"] * n} if studio else {}  # Studio counts the filaments by their diameters
    return {**extra, "from": "project", "name": "project_settings", "printer_model": "Bambu Lab P2S", "printer_settings_id": MACHINE,
            "print_settings_id": prof["process"]["name"], "printer_notes": "", "nozzle_diameter": ["0.4"],
            "printable_area": ["0x0", f"{BED}x0", f"{BED}x{BED}", f"0x{BED}"], "printable_height": str(BED),
            "filament_settings_id": [f["name"] for f in prof["filaments"]], "filament_type": [f["type"] for f in filaments],
            "filament_colour": [f["color"] for f in filaments], "filament_shrink": ["100%"] * n, "filament_soluble": ["0"] * n}


def write_3mf(path: Path, parts: list[dict], filaments: list[dict], studio: bool = False) -> int:
    """parts = [{name, count, meshes: [mesh of filament 1, mesh of filament 2?], infill?}]; returns the number of plates."""
    boxes = []
    for p in parts:
        pts = [v for m in p["meshes"] for v in m[0]]
        boxes.append([(min(c), max(c)) for c in zip(*pts)])
    copies = [(i, k) for i, p in enumerate(parts) for k in range(p["count"])]
    sizes = [tuple(hi - lo for lo, hi in boxes[i][:2]) for i, _ in copies]
    spots, first = [None] * len(copies), 0
    for own in (False, True):  # label cards on plates of their own: their second color would slow down every box next to them
        some = [n for n, (i, _) in enumerate(copies) if parts[i].get("own_plate", False) == own]
        for n, (plate, x, y) in zip(some, pack([sizes[n] for n in some])):
            spots[n] = (first + plate, x, y)
        first = max([first, *(s[0] + 1 for s in spots if s)])
    plates = max(s[0] for s in spots) + 1
    cols = math.ceil(math.sqrt(plates))
    res, build, cfg, oid, ids = [], [], [], 0, []
    for p in parts:
        sub = []
        for n, m in enumerate(p["meshes"]):
            oid += 1
            res.append(_mesh(oid, m))
            sub.append((oid, n + 1))
        oid += 1
        ids.append(oid)
        res.append(f'<object id="{oid}" type="model"><components>' + "".join(f'<component objectid="{s}"/>' for s, _ in sub) + "</components></object>\n")
        name = quoteattr(p["name"])
        cfg.append(f'<object id="{oid}"><metadata key="name" value={name}/><metadata key="extruder" value="1"/>'
                   + (f'<metadata key="sparse_infill_density" value="{p["infill"]}"/>' if p.get("infill") else "") + "".join(
            f'<part id="{s}" subtype="normal_part"><metadata key="name" value={name}/><metadata key="extruder" value="{e}"/></part>' for s, e in sub) + "</object>\n")
    inst = [[] for _ in range(plates)]
    for (i, k), (plate, x, y) in zip(copies, spots):
        (x0, _), (y0, _), (z0, _) = boxes[i]
        build.append(f'<item objectid="{ids[i]}" transform="1 0 0 0 1 0 0 0 1 {x - x0 + plate % cols * STRIDE:.4f} {y - y0 - plate // cols * STRIDE:.4f} {0 - z0:.4f}" printable="1"/>\n')
        inst[plate].append(f'<model_instance><metadata key="object_id" value="{ids[i]}"/><metadata key="instance_id" value="{k}"/></model_instance>\n')
    for n, items in enumerate(inst, 1):
        cfg.append(f'<plate><metadata key="plater_id" value="{n}"/><metadata key="plater_name" value=""/><metadata key="locked" value="false"/>\n{"".join(items)}</plate>\n')
    tmp = path.with_suffix(".tmp")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
                   '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
                   '<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
        z.writestr("_rels/.rels", '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                   '<Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
        z.writestr("3D/3dmodel.model", '<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" '
                   'xmlns:BambuStudio="http://schemas.bambulab.com/package/2021">\n<metadata name="Application">BambuStudio-02.00.00.00</metadata>\n'
                   '<metadata name="BambuStudio:3mfVersion">1</metadata>\n<resources>\n' + "".join(res) + "</resources>\n<build>\n" + "".join(build) + "</build>\n</model>\n")
        z.writestr("Metadata/model_settings.config", '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n' + "".join(cfg) + "</config>\n")
        z.writestr("Metadata/project_settings.config", json.dumps(project_settings(filaments, studio), indent=1))
    tmp.replace(path)
    return plates


async def build(spec: dict, path: Path, studio: bool = False) -> int:
    """Generate every part of the job and write the 3MF project."""
    parts = []
    for defs, n in plate_parts(spec["plate"]) if spec.get("plate") else []:
        off, _ = await _openscad(defs, scad=PLATE_SCAD)
        name = "bone" if defs.get("part") else f"plate {len(defs['cols'])}x{len(defs['rows'])}"
        parts.append({"name": name, "count": n, "meshes": [parse_off(off)]})
    cards = {}
    for x in spec["boxes"]:
        for *_, text in x["box"].get("labels", []):
            cards[text] = cards.get(text, 0) + x["count"]
    for text, n in cards.items():
        parts.append({"name": f"label {text}", "count": n, "meshes": [card(), await card_text(text)], "own_plate": True})
    for x in spec["boxes"]:
        box = x["box"]
        meshes = []
        for part in (("body", "lip") if box["lip"] else ("",)):
            off, _ = await _openscad({**_defs(box), "part": part}, box["height"])
            meshes.append(await asyncio.to_thread(parse_off, off))
        sparse = any(b != "" for row in box["rows"] for b in (row[2] if len(row) > 2 else []))
        parts.append({"name": x["name"], "count": x["count"], "meshes": meshes, "infill": BATTERY_INFILL if sparse else None})
    for part, height, n in joints(spec["boxes"]):
        off, _ = await _openscad({"height": height, "part": part})
        parts.append({"name": part, "count": n, "meshes": [parse_off(off)]})
    path.parent.mkdir(parents=True, exist_ok=True)
    return await asyncio.to_thread(write_3mf, path, parts, spec["filaments"], studio)


def profiles(spec: dict, bed_type: str | None = None) -> dict:
    """P2S profiles for boxes: 2 walls and 15 % infill are enough (BATTERY_INFILL in boxes with a filling); no brim, 6 cells would not fit on the plate with it."""
    over = {"wall_loops": "2", "sparse_infill_density": "15%", "brim_type": "no_brim", "enable_prime_tower": "0",
            "curr_bed_type": bed_type or "Textured PEI Plate"}  # the slicer's own default, Cool Plate, refuses PETG
    return {"printer": _stub(MACHINE, "machine"), "process": process_stub(0.20, over),
            "filaments": [filament_stub(f["type"], f["color"]) for f in spec["filaments"]]}
