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
        for ch in ({"nx": 7}, {"nx": "6"}, {"nx": True}, {"height": 1}, {"narrow": True, "join": [False, True, False, False]},
                   {"join": [1, 0, 0, 0]}, {"join": None}, {"rows": []}, {"rows": [[1, ["1];cube(9"]]]}, {"rows": [[1, [0, 1]]]},
                   {"rows": [[1, [1] * 24]], "nx": 1}, {"rows": [[float("nan"), [1]]]}, {"rows": [[1, [1], ["AA", "AA"]]]},
                   {"rows": [[1, [1], ['"];cube(9']]]}, {"rows": [[1, [1], [["AA"]]]]}):
            with self.assertRaises(g.GridError, msg=str(ch)):
                g.check({**OK, **ch})
        with self.assertRaises(g.GridError):
            g.check(None)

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
                self.assertIn('objectid="3" transform="1 0 0 0 1 0 0 0 1 309.0000 1.8000 0.0000"', z.read("3D/3dmodel.model").decode())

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
                self.assertEqual(conf["different_settings_to_system"], ["brim_type;enable_prime_tower;sparse_infill_density;sparse_infill_pattern;wall_loops", "", "", ""])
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


if __name__ == "__main__":
    unittest.main()
