"""Gridfinity boxes: checks the box from the panel, runs OpenSCAD (WebAssembly in Node) and writes a multi-plate 3MF.

A box is {nx, ny, height, narrow, scoop, lip, join: [left, right, front, back], rows: [[depth, [widths], [fillings]?], ...], open?: [[r, i, k], ...]}
with rows front to back and depths and widths in grid cells; gridfinity.scad draws it. A filling is "" (none), a battery or the list of holes
in a solid block: [[shape, x, y, width, length, depth, angle], ...] in mm, x and y of the center from the front left corner of the free area.
open = no divider between compartment i of row r and compartment k of the row behind it; a filling of merged compartments belongs to the front one.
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
OPENSCAD = os.environ.get("P2ST_OPENSCAD", "/opt/p2st/openscad.js")
BATTERIES = ("AA", "AAA", "CR2032", "LR44", "9V", "18650", "21700")  # = BATTERIES in gridfinity.scad
SHAPES = ("circle", "ellipse", "rect", "slot", "hex")  # = hole() in gridfinity.scad
MAX_HOLES = 120                     # per compartment
HEIGHT_MAX = 33                     # units of 7 mm; 33 with the lip is 235 mm of the 256 mm the P2S prints
MAX_BOXES, MAX_COPIES, MAX_PIECES, MAX_SAVED = 40, 20, 60, 200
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
    for key in ("narrow", "scoop", "lip"):
        box[key] = d.get(key) is True
    join, rows = d.get("join"), d.get("rows")
    if not (isinstance(join, list) and len(join) == 4 and all(type(x) is bool for x in join)):
        raise bad
    if box["narrow"] and join[1]:
        raise GridError(tr("The narrow column ends at the drawer wall, nothing can be joined to its right."))
    box["join"] = list(join)
    if not (isinstance(rows, list) and rows and all(isinstance(r, list) and len(r) in (2, 3) for r in rows)):
        raise bad
    depths = _ratios([r[0] for r in rows], box["ny"] * 42 - .5, box["ny"])
    box["rows"] = []
    for depth, r in zip(depths, rows):
        row = [depth, _ratios(r[1], box["nx"] * 42 - (2.5 if box["narrow"] else 0) - .5, box["nx"])]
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
    return box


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


def clean_name(name) -> str:
    return re.sub(r"[^\w+ .-]", "", str(name or "")).strip()[:60]


def default_name(box: dict) -> str:
    cells = sorted({b if isinstance(b, str) else "holes" for r in box["rows"] if len(r) == 3 for b in r[2] if b != ""})
    return " ".join([f"{box['nx']}x{box['ny']}x{box['height']}", *cells])


def check_print(d: dict) -> dict:
    """{boxes: [box + count + name], filaments: [{type, color} body, lip]} to the spec stored with the job."""
    boxes, fils = d.get("boxes"), d.get("filaments")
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
    if any(x["box"]["lip"] for x in out):
        if fils[0]["type"] != fils[1]["type"]:
            raise GridError(tr("The box and the lip must be printed from the same material."))
    else:
        fils = fils[:1]
    return {"boxes": out, "filaments": fils}


def title(spec: dict) -> str:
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
    return {"nx": box["nx"], "ny": box["ny"], "height": box["height"], "narrow": box["narrow"],
            "scoop": 8 if box["scoop"] else 0, "join": [int(x) for x in box["join"]], "rows": box["rows"], "open": box.get("open", []),
            "hex": [[int(v) for v in h["walls"]], h["x"], h["y"]] if (h := box.get("hex")) else []}


async def _openscad(defs: dict, height: int = 99) -> tuple[str, list]:
    """Run gridfinity.scad; returns (OFF text, batteries [[row, compartment, type, count, top in mm]])."""
    args = [x for k, v in defs.items() for x in ("-D", f"{k}={json.dumps(v)}")]
    async with _one:
        with tempfile.TemporaryDirectory() as d:
            out = Path(d) / "out.off"
            try:
                p = await asyncio.create_subprocess_exec(
                    "nice", "-n", "10", "node", OPENSCAD, "-o", str(out), *args, str(SCAD),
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
    sides = {}  # (height, cells along the joint, narrow) -> marked sides in the whole job
    for x in items:
        b = x["box"]
        j = b["join"]
        for n, key in ((j[0] + j[1], (b["height"], b["ny"], False)), (j[2] + j[3], (b["height"], b["nx"], b["narrow"]))):
            sides[key] = sides.get(key, 0) + n * x["count"]
    clips, wedges = 0, {}
    for (height, cells, _), n in sides.items():
        pairs = -(-n // 2)
        clips += 2 * cells * pairs
        groove = 7 * height - 1 - 5.75
        wedge = min(14, int(groove * 5) / 5 - .2)  # = wh in gridfinity.scad
        kind = min(height, 3)  # from height 3 up the wedge is the same 14 mm part
        wedges[kind] = wedges.get(kind, 0) + 2 * pairs * int(groove // wedge)
    return [("clip", 3, clips)] * bool(clips) + [("wedge", h, n) for h, n in wedges.items() if n]


def pack(sizes: list[tuple]) -> list[tuple]:
    """Shelf packing of (w, d) rectangles: [(plate, x, y)] of their lower left corners, in input order."""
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
    spots = pack([tuple(hi - lo for lo, hi in boxes[i][:2]) for i, _ in copies])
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
