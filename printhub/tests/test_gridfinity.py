"""Gridfinity boxes: input checks, joints, plate packing, 3MF and the API (OpenSCAD runs only when P2ST_OPENSCAD exists)."""
import json
import os
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest import mock

from app import gridfinity as g, i18n, threemf
from app.ha_api import HA, HAError
from app.server import CFG

OK = {"nx": 6, "ny": 3, "height": 3, "narrow": False, "scoop": True, "lip": True, "join": [False] * 4,
      "rows": [[1, [1] * 6], [2, [1, 1]]]}
FILS = [{"type": "PETG", "color": "#000000"}, {"type": "PETG HF", "color": "#ffffff"}]
TETRA = "OFF 4 4 0\n0 0 0\n10 0 0\n0 10 0\n0 0 10\n3 0 2 1\n3 0 1 3\n3 0 3 2\n3 1 2 3 1 2 3\n"


class Check(unittest.TestCase):
    def test_normalised(self):
        box = g.check(OK)
        self.assertEqual(box["rows"], [[1, [1] * 6], [2, [3, 3]]])
        self.assertEqual(g.check(box), box)
        rows = [[1, [1, 1], ["", "AA"]], [2, [1], [""]]]
        self.assertEqual(g.check({**OK, "rows": rows})["rows"], [[1, [3, 3], ["", "AA"]], [2, [6]]])

    def test_refused(self):
        for ch in ({"nx": 7}, {"nx": "6"}, {"nx": True}, {"height": 1}, {"height": 34}, {"narrow": True, "join": [False, True, False, False]},
                   {"join": [1, 0, 0, 0]}, {"join": None}, {"rows": []}, {"rows": [[1, ["1];cube(9"]]]}, {"rows": [[1, [0, 1]]]},
                   {"rows": [[1, [1] * 24]], "nx": 1}, {"rows": [[float("nan"), [1]]]}, {"rows": [[1, [1], ["AA", "AA"]]]},
                   {"rows": [[1, [1], ['"];cube(9']]]}, {"rows": [[1, [1], [["AA"]]]]}):
            with self.assertRaises(g.GridError, msg=str(ch)):
                g.check({**OK, **ch})
        with self.assertRaises(g.GridError):
            g.check(None)

    def test_hex(self):
        box = {"nx": 2, "ny": 2, "height": 12, "narrow": False, "scoop": True, "lip": True, "join": [False, True, False, False],
               "rows": [[1, [1, 1]], [1, [1]]]}
        want = {"walls": [True, True, False, False], "x": [[0, 1], [0, 2], [5, 1]], "y": [[0, 1, 0], [1, 0, 0]]}
        got = g.check({**box, "hex": want})
        self.assertEqual(got["hex"], {"walls": [True, False, False, False], "x": [[0, 1]], "y": [[0, 1, 0]]})
        self.assertEqual(g.check(got), got)
        self.assertNotIn("hex", g.check({**box, "hex": {"walls": [False] * 4}}))
        self.assertNotIn("hex", g.check(box))
        for bad in ([1], {"walls": [1, 0, 0, 0]}, {"walls": [False] * 4, "x": [[0]]}):
            with self.assertRaises(g.GridError):
                g.check({**box, "hex": bad})

    def test_plate(self):
        d = {"width": 800, "depth": 400, "x": ["edge", "right"], "y": ["edge", "back"], "mount": "screws"}
        p = g.check_plate(d)
        self.assertEqual(g.check_plate(p), p)
        a = g.plate_layout(p)
        self.assertEqual(a["cells"], [19, 9])
        self.assertEqual(a["rest"], [1.5, 21.5])
        self.assertEqual([len(q["cols"]) for q in a["pieces"][:4]], [5, 5, 5, 4])
        self.assertEqual([len(q["rows"]) for q in a["pieces"][::4]], [5, 4])
        self.assertEqual(a["pieces"][-1]["edge"], [0, 0, 0, 21.5])
        self.assertLessEqual(max(max(q["w"], q["d"]) for q in a["pieces"]), g.PIECE)
        self.assertEqual(sum(q["d"] for q in a["pieces"][::4]), 399.5)
        self.assertEqual(a["connectors"], 3 * (4 + 3) + 3 * 4 + 3)  # every cell boundary of a seam
        front = g.plate_layout({**p, "y": ["narrow", "front"]})
        self.assertEqual(front["pieces"][0]["rows"][0], 21.5)
        self.assertEqual(front["rest"], [1.5, 0])
        self.assertEqual(g.plate_layout({**p, "width": 100, "x": ["narrow", "left"]})["pieces"][0]["cols"], [15.5, 42, 42])
        self.assertEqual(g.plate_layout({**p, "width": 96, "x": ["narrow", "left"]})["pieces"][0]["edge"][:2], [11.5, 0])
        self.assertEqual(sum(n for defs, n in g.plate_parts(p) if not defs.get("part")), 8)
        both = g.plate_layout({**p, "x": ["edge", "both"], "y": ["narrow", "both"]})  # the rest halved on both sides
        self.assertEqual([both["pieces"][0]["edge"][0], both["pieces"][3]["edge"][1]], [0, 0])  # 0.75 mm, under 2: no strip
        self.assertEqual([both["pieces"][0]["rows"][0], both["pieces"][-1]["rows"][-1]], [42, 42])  # 10.75 < 15: an edge
        self.assertEqual([both["pieces"][0]["edge"][2], both["pieces"][-1]["edge"][3]], [10.75, 10.75])
        wide = g.plate_layout({**p, "depth": 410, "y": ["narrow", "both"]})["pieces"]
        self.assertEqual([wide[0]["rows"][0], wide[-1]["rows"][-1]], [15.75, 15.75])
        self.assertLessEqual(max(q["d"] for q in wide), g.PIECE)
        spec = g.check_print({"plate": d, "filaments": [{"type": "PETG", "color": "#000000"}]})
        self.assertEqual((spec["boxes"], g.title(spec)), ([], "Gridfinity 800x400"))
        for bad in ({"width": 10}, {"x": ["edge", "back"]}, {"mount": "glue"}, {"depth": "400"}):
            with self.assertRaises(g.GridError):
                g.check_plate({**d, **bad})

    def test_narrow_and_labels(self):
        box = g.check({**OK, "narrow": 20, "narrow_y": 30.5})
        self.assertEqual((box["narrow"], box["narrow_y"]), (20.0, 30.5))
        self.assertEqual(g.check(box), box)
        self.assertIs(g.check({**OK, "narrow": 39.5})["narrow"], True)
        self.assertNotIn("narrow_y", g.check(OK))
        for bad in ({"narrow": 14}, {"narrow_y": 42}, {"narrow_y": 20, "join": [False, False, False, True]}):
            with self.assertRaises(g.GridError):
                g.check({**OK, **bad})
        one = {**OK, "nx": 2, "ny": 2, "rows": [[1, [1]], [1, [1]]]}
        box = g.check({**one, "labels": [[1, 0, "  běh \n x "], [0, 0, "a"], [0, 0, "b"], [5, 0, "gone"]]})
        self.assertEqual(box["labels"], [[0, 0, "b"], [1, 0, "běh x"]])
        self.assertEqual(g.check(box), box)
        for bad in ({"labels": [[0, 0, "x" * 25]]}, {"labels": [[0, 0, "x"]], "height": 2}, {"labels": [[1, 0, "x"]], "join": [False, False, False, True]},
                    {"labels": [[0, 0, "x"]], "cuts": [[0, 0, 0, 50, 75]]}, {"labels": [[0, 0, "x"]], "open": [[0, 0, 0]], "rows": [[1, [1], ["AA"]], [1, [1]]]}, {"labels": [[0, 0, "x"]], "rows": [[1, [1, 1, 1]]]}, {"labels": "x"}):
            with self.assertRaises(g.GridError):
                g.check({**one, **bad})
        self.assertEqual(g.check({**one, "join": [False, False, True, False], "labels": [[0, 0, "x"]], "open": [[0, 0, 0]]})["labels"], [[1, 0, "x"]])  # goes to the back
        self.assertIs(g.check({**one, "labels": [[0, 0, "x"]], "stand": True})["stand"], True)
        spec = g.check_print({"boxes": [{**one, "lip": False, "labels": [[0, 0, "a"]], "count": 1}], "filaments": [{"type": "PETG", "color": "#000000"}, {"type": "PETG", "color": "#FFFFFF"}]})
        self.assertEqual(len(spec["filaments"]), 2)
        self.assertEqual(g.joints([{"box": g.check({**OK, "nx": 2, "narrow": 20, "join": [False, False, True, False]}), "count": 1}])[0], ("clip", 3, 3))

    def test_cuts(self):
        one = {**OK, "nx": 2, "ny": 2, "height": 6, "rows": [[1, [1, 1]], [1, [1]]]}
        cuts = [[0, 1, 0, 25, 100], [-1, 0, 0, 100, 75], [-1, 0, 5, 50, 50], [1, 0, 0, 50, 50]]
        box = g.check({**one, "cuts": cuts})
        self.assertEqual(box["cuts"], [[-1, 0, 0, 100, 75], [0, 1, 0, 25, 100]])
        self.assertEqual(g.check(box), box)
        self.assertEqual(g.check({**one, "cuts": cuts, "join": [False, False, True, False]})["cuts"], [[0, 1, 0, 25, 100]])
        self.assertNotIn("cuts", g.check({**one, "cuts": cuts[:1], "open": [[0, 1, 0]]}))
        self.assertNotIn("cuts", g.check({**one, "cuts": cuts[1:2], "rows": [[1, [1, 1, 1]], [1, [1]]]}))  # too narrow
        for bad in ("x", [[0, 0, 0, 50]], [[0, 0, 0, 5, 50]], [[0, 0, 0, 50, 101]], [[0, 0, 0, 50.5, 50]], [[0, 0, 0, True, 50]]):
            with self.assertRaises(g.GridError, msg=str(bad)):
                g.check({**one, "cuts": bad})

    def test_height(self):
        for n in (2, 4, 33):  # 2 and 4 are in boxes saved before the panel offered steps of 3
            self.assertEqual(g.check({**OK, "height": n})["height"], n)
        g.check({**OK, "height": 33, "rows": [[1, [1], [[["rect", 20, 20, 10, 10, 224.25, 0]]]]]})

    def test_filling(self):
        hole = ["rect", 10, 12.345, 20, 8, 5, 30]
        box = g.check({**OK, "rows": [[1, [1], [[hole]]], [2, [1], [[]]]]})
        self.assertEqual([r[2] for r in box["rows"]], [[[["rect", 10, 12.35, 20, 8, 5, 30]]], [[]]])
        self.assertEqual(g.check(box), box)
        self.assertEqual(g.default_name(box), "6x3x3 holes")
        for bad in (["cube", *hole[1:]], hole[:6], [*hole[:6], float("nan")], [*hole[:6], "0"], [*hole[:3], 1, 8, 5, 0], "AA"):
            with self.assertRaises(g.GridError, msg=str(bad)):
                g.check({**OK, "rows": [[1, [1], [[bad]]]]})

    def test_open(self):
        rows = [[1, [1, 2], ["AA", ""]], [1, [1, 2]], [1, [1, 1, 1]]]
        box = g.check({**OK, "rows": rows, "open": [[0, 0, 0], [1, 1, 2], [0, 0, 0]]})
        self.assertEqual(box["open"], [[0, 0, 0], [1, 1, 2]])
        self.assertEqual(g.check(box), box)
        self.assertNotIn("open", g.check({**OK, "open": []}))
        for joined in ([[0, 0, 1]], [[2, 0, 0]], [[0, 2, 0]], [[0, 0]], [[0, 0, True]], "x", [[0, 0, -1]]):
            with self.assertRaises(g.GridError, msg=str(joined)):
                g.check({**OK, "rows": rows, "open": joined})
        for r in ([[1, [1], ["AA"]], [1, [1, 1]]],                         # L shape
                  [[1, [1, 1], ["", ""]], [1, [1], ["AA"]]],               # filling behind
                  [[1, [1], ["AA"]], [1, [1]], [1, [1, 1]]]):              # L shape one row further
            with self.assertRaises(g.GridError, msg=str(r)):
                g.check({**OK, "rows": r, "open": [[0, 0, 0], [1, 0, 0]][:len(r) - 1]})

    def test_print(self):
        spec = g.check_print({"boxes": [{**OK, "count": 2}, {**OK, "count": 1}, {**OK, "nx": 3, "count": 1, "name": "<a>"}], "filaments": FILS})
        self.assertEqual([x["count"] for x in spec["boxes"]], [3, 1])
        self.assertEqual(spec["boxes"][1]["name"], "a")
        self.assertEqual(spec["filaments"][1], {"type": "PETG", "color": "#FFFFFF"})
        self.assertEqual(len(g.check_print({"boxes": [{**OK, "lip": False, "count": 1}], "filaments": FILS})["filaments"]), 1)
        for d in ({"boxes": [], "filaments": FILS}, {"boxes": [{**OK, "count": 0}], "filaments": FILS},
                  {"boxes": [{**OK, "nx": n, "count": 20} for n in (1, 2, 3, 4)], "filaments": FILS},
                  {"boxes": [{**OK, "count": 1}], "filaments": [FILS[0], {"type": "PLA", "color": "#FFFFFF"}]},
                  {"boxes": [{**OK, "count": 1}], "filaments": [FILS[0], {"type": "PETG", "color": "red"}]}):
            with self.assertRaises(g.GridError):
                g.check_print(d)


class Project(unittest.TestCase):
    def test_joints(self):
        right = {"box": {**OK, "join": [False, True, False, False]}, "count": 2}
        self.assertEqual(g.joints([right]), [("clip", 3, 6), ("wedge", 3, 2)])
        left = {"box": {**OK, "join": [True, False, False, False]}, "count": 1}  # a counterpart shares the set
        self.assertEqual(g.joints([{**right, "count": 1}, left]), g.joints([right]))
        self.assertEqual(g.joints([{"box": OK, "count": 5}]), [])

    def test_pack(self):
        sizes = [(251.5, 125.5)] * 3 + [(83.5, 41.5)] * 4 + [(12.8, 8)] * 30 + [(251.9, 251.9)]
        spots = g.pack(sizes)
        self.assertLessEqual(max(s[0] for s in spots), 3)
        rects = [(p, x, y, x + w, y + d) for (p, x, y), (w, d) in zip(spots, sizes)]
        for i, a in enumerate(rects):
            self.assertTrue(a[1] >= 1 and a[2] >= 1 and a[3] <= 255 and a[4] <= 255, a)
            for b in rects[:i]:
                self.assertTrue(a[0] != b[0] or a[1] >= b[3] + 2.9 or b[1] >= a[3] + 2.9 or a[2] >= b[4] + 2.9 or b[2] >= a[4] + 2.9)
        for p in {r[0] for r in rects}:  # in the middle of the plate
            for k in (1, 2):
                self.assertAlmostEqual(min(r[k] for r in rects if r[0] == p) + max(r[k + 2] for r in rects if r[0] == p), g.BED)
        self.assertEqual([round(v, 6) for v in g.pack([(100, 40)])[0]], [0, 78, 108])
        with self.assertRaises(g.GridError):
            g.pack([(253, 10)])

    def test_3mf(self):
        mesh = g.parse_off(TETRA)
        self.assertEqual((len(mesh[0]), len(mesh[1])), (4, 4))
        big = ([(x * 25, y * 25, z) for x, y, z in mesh[0]], mesh[1])
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "in.3mf"
            self.assertEqual(g.write_3mf(f, [{"name": 'a"&', "count": 2, "meshes": [big, mesh], "infill": "8%"}, {"name": "b", "count": 1, "meshes": [mesh]}], FILS), 3)
            self.assertEqual(threemf.count_plates(f), 3)
            self.assertEqual(threemf.plate_objects(f, 1)[0], 'a"&')
            with zipfile.ZipFile(f) as z:
                self.assertIn('objectid="3" transform="1 0 0 0 1 0 0 0 1 310.2000 3.0000 0.0000"', z.read("3D/3dmodel.model").decode())

    def test_plate_type(self):  # the slicer's default Cool Plate refuses PETG
        self.assertEqual(g.profiles({"filaments": FILS})["process"]["curr_bed_type"], "Textured PEI Plate")
        self.assertEqual(g.profiles({"filaments": FILS}, "Engineering Plate")["process"]["curr_bed_type"], "Engineering Plate")

    def test_library(self):
        with tempfile.TemporaryDirectory() as d:
            lib = g.Library(Path(d) / "x.json")
            box, other = g.check(OK), g.check({**OK, "nx": 2})
            self.assertEqual([lib.save("Šrouby/..", box), lib.save("Šrouby..", box), lib.save("Šrouby..", other)], ["Šrouby..", "Šrouby..", "Šrouby.. v2"])
            lib.delete("Šrouby..")
            self.assertEqual(lib.load(), {"Šrouby.. v2": other})


class Api(unittest.IsolatedAsyncioTestCase):
    async def test_routes(self):
        from aiohttp.test_utils import TestClient, TestServer
        from app.server import create_app
        from tests.test_server import make_cfg

        async def fake(defs, height=99):
            return TETRA, []
        with tempfile.TemporaryDirectory() as d, mock.patch.object(g, "_openscad", fake):
            c = TestClient(TestServer(create_app(make_cfg(Path(d)))))
            await c.start_server()
            try:
                self.assertEqual((await (await c.post("/api/gridfinity/preview", json=OK)).json())["off"], TETRA)
                self.assertEqual((await c.post("/api/gridfinity/preview", json={**OK, "nx": 9})).status, 400)
                self.assertEqual((await (await c.post("/api/gridfinity/library", json={"name": "a b", "box": OK})).json())["name"], "a b")
                self.assertEqual(list((await (await c.get("/api/gridfinity/library")).json())["boxes"]), ["a b"])
                await c.delete("/api/gridfinity/library/a%20b")
                self.assertEqual((await (await c.get("/api/gridfinity/library")).json())["boxes"], {})
                r = await c.post("/api/gridfinity/print", json={"boxes": [{**OK, "count": 2}], "filaments": FILS})
                job = await (await c.get(f"/api/jobs/{(await r.json())['job_id']}")).json()
                self.assertEqual((job["source"], job["title"]), ("gridfinity", "6x3x3 (2×)"))
                self.assertNotIn("_", job)
                with mock.patch.object(HA, "ws_call", mock.AsyncMock(side_effect=lambda m: {"path": m["path"] + "?authSig=x"})):
                    res = await (await c.post("/api/gridfinity/studio", json={"boxes": [{**OK, "count": 2}], "filaments": FILS})).json()
                self.assertEqual(res["name"], "6x3x3_2.3mf")
                items = [{"label": "A PLA", "material": "PLA Matte", "hex": "102030", "grams": 500.4}, {"label": "B PETG", "material": "PETG", "hex": "FFFFFF", "grams": 9},
                         {"label": "empty", "material": "PETG", "hex": "FFFFFF", "grams": 0}, {"label": "no color", "material": "PETG", "hex": None, "grams": 9}]
                with mock.patch.object(HA, "ws_call", mock.AsyncMock(return_value={"items": items})):
                    stock = (await (await c.get("/api/gridfinity/stock")).json())["items"]
                self.assertTrue(all(i["color"][0] == "#" and len(i["color"]) == 7 for i in stock))  # the integration sends hex without "#"
                self.assertEqual([(i["type"], i["name"], i["grams"]) for i in stock], [("PETG", "B PETG", 9), ("PLA", "A PLA", 500)])
                with mock.patch.object(HA, "ws_call", mock.AsyncMock(side_effect=HAError("no integration"))):
                    self.assertEqual((await (await c.get("/api/gridfinity/stock")).json())["items"], [])
                with zipfile.ZipFile(c.app[CFG].media_dir / "p2s" / res["path"].split("/")[-1].split("?")[0]) as z:
                    conf = json.loads(z.read("Metadata/project_settings.config"))
                self.assertEqual(conf["different_settings_to_system"], ["brim_type;enable_prime_tower;sparse_infill_density;wall_loops", "", "", ""])
                self.assertEqual(conf["wall_loops"], "2")
                self.assertEqual(len(conf["filament_diameter"]), 2)  # else Studio loses the preset of the lip
            finally:
                await c.close()


@unittest.skipUnless(os.path.exists(g.OPENSCAD), "OpenSCAD not installed")
class Model(unittest.IsolatedAsyncioTestCase):
    async def test_batteries(self):
        self.addCleanup(i18n.set_lang, i18n.current())
        i18n.set_lang("en")
        one = {**OK, "nx": 3, "ny": 2, "rows": [[1, [1], ["AAA"]]]}
        res = await g.preview(g.check(one))
        self.assertEqual(res["batteries"], [[0, 0, "AAA", 60, 49.7]])
        # closed block between the batteries: cross-section half way up = rectangle minus the holes
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "in.3mf"
            for rows, n in ((one["rows"], 1), ([[1, [1]]], 0)):
                await g.build(g.check_print({"boxes": [{**one, "rows": rows, "count": 1}], "filaments": FILS}), f)
                with zipfile.ZipFile(f) as z:
                    self.assertEqual(z.read("Metadata/model_settings.config").decode().count('"sparse_infill_density" value="8%"'), n)
        vs, tris = g.parse_off((await g._openscad({**g._defs(g.check(one)), "part": "body"}, 3))[0])
        top = sum(abs((vs[b][0] - vs[a][0]) * (vs[c][1] - vs[a][1]) - (vs[c][0] - vs[a][0]) * (vs[b][1] - vs[a][1])) / 2
                  for a, b, c in tris if all(abs(vs[i][2] - 20) < .01 for i in (a, b, c)))
        self.assertGreater(top, 3000)  # 123 x 81 mm minus 60 holes of 11.9 mm; 2000 with gaps
        with self.assertRaisesRegex(g.GridError, "does not fit"):
            await g.preview(g.check({**one, "nx": 1, "ny": 1, "rows": [[1, [1, 1], ["18650", ""]]]}))
        with self.assertRaisesRegex(g.GridError, "height 3"):
            await g.preview(g.check({**one, "height": 2, "rows": [[1, [1], ["CR2032"]]]}))

    @staticmethod
    def solid_at(tris, vs, x, y, z):
        """Is the point inside the mesh? Counts the faces above it."""
        n = 0
        for t in tris:
            (ax, ay, az), (bx, by, bz), (cx, cy, cz) = (vs[i] for i in t)
            det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
            if abs(det) < 1e-9:
                continue
            u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / det
            v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / det
            n += u >= 0 and v >= 0 and u + v <= 1 and az + u * (bz - az) + v * (cz - az) > z
        return n % 2 == 1

    async def test_cuts_labels_wedge(self):
        box = g.check({**OK, "nx": 2, "ny": 2, "height": 6, "rows": [[1, [1]], [1, [1]]], "cuts": [[-1, 0, 0, 100, 75], [0, 0, 0, 50, 75]], "labels": [[0, 0, "a"], [1, 0, "b"]]})
        for stand in (False, True):
            vs, tris = g.parse_off((await g._openscad({**g._defs({**box, "stand": stand}), "part": "body"}))[0])
            for x, y, z, want in ((.1, -41.2, 12, False), (.1, -41.2, 5, True), (-38.1, -41.2, 12, True),   # front wall, down to the floor
                                  (.1, .03, 25, False), (.1, .03, 18, True), (-38.1, .03, 25, True),         # divider, half
                                  (.1, 41.2, 25, True)):
                self.assertEqual(self.solid_at(tris, vs, x, y, z), want, (stand, x, y, z))
            edges = {}
            for t in tris:
                for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    edges[a, b] = edges.get((a, b), 0) + 1
            self.assertTrue(all(edges.get((b, a)) == n for (a, b), n in edges.items()))  # watertight
        for height, long in ((3, 14), (12, 77), (33, 224)):  # one wedge as long as the groove, lying on the plate
            vs = g.parse_off((await g._openscad({"height": height, "part": "wedge"}))[0])[0]
            size = sorted(max(v[k] for v in vs) - min(v[k] for v in vs) for k in range(3))
            self.assertAlmostEqual(size[2], long, 3)
            self.assertAlmostEqual(max(v[2] for v in vs) - min(v[2] for v in vs), 6.7, 3)  # 2 * (3.5 - jw)

    async def test_open_and_holes(self):
        box = g.check({**OK, "nx": 2, "ny": 2, "rows": [[1, [1, 1]], [1, [1, 1]]], "open": [[0, 0, 0]]})
        vs, tris = g.parse_off((await g._openscad({**g._defs(box), "part": "body"}))[0])
        self.assertFalse(self.solid_at(tris, vs, -20.1, .03, 7))   # left part of the divider and its scoop are gone
        self.assertFalse(self.solid_at(tris, vs, -20.1, 1.53, 7))
        self.assertTrue(self.solid_at(tris, vs, 20.1, .03, 12))    # the right one stays
        self.assertTrue(self.solid_at(tris, vs, 20.1, 1.53, 7))
        # merged left side filled: the hole lies where the divider used to be; area from -40.05 + 1.5 in both axes
        hole = [["rect", 18.45, 38.55, 20, 10, 6, 0], ["circle", 18.45, 10.05, 12, 12, 50, 0]]
        box = g.check({**box, "rows": [[1, [1, 1], [hole, ""]], [1, [1, 1]]]})
        vs, tris = g.parse_off((await g._openscad({**g._defs(box), "part": "body"}))[0])
        for x, y, z, want in ((-20.1, .03, 15, False), (-20.1, .03, 13, True), (-20.1, 6.03, 15, True), (-20.1, 30.03, 15, True), (-29.1, 4.03, 15, False),
                              (-20.1, -28.53, 7, False), (-20.1, -28.53, 5, True), (-12.1, -28.53, 15, True), (20.1, -10.03, 15, False)):
            self.assertEqual(self.solid_at(tris, vs, x, y, z), want, (x, y, z))
        edges = {}
        for t in tris:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                edges[a, b] = edges.get((a, b), 0) + 1
        self.assertTrue(all(edges.get((b, a)) == n for (a, b), n in edges.items()))  # watertight
        for kind in g.SHAPES:  # every shape, partly outside, and joined sides
            await g._openscad(g._defs(g.check({**OK, "nx": 1, "ny": 1, "join": [True, False, True, False], "rows": [[1, [1], [[[kind, 1, 10, 12, 8, 5, 30]]]]]})))


if __name__ == "__main__":
    unittest.main()
