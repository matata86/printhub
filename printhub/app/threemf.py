"""3MF helpers: slice_info parsing, output sanity checks, previews, names."""
import json
import re
import shutil
import unicodedata
from pathlib import Path
import xml.etree.ElementTree as ET
import zipfile

from .i18n import tr

MAX_FILAMENTS = 4
MAX_ENTRY = 20 * 1024 * 1024  # uncompressed size cap for XML/JSON entries (zip bombs)
MAX_PNG = 10 * 1024 * 1024
P2S_MODEL_ID = "N7"


def slugify(text: str, limit: int = 40) -> str:
    t = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:limit].strip("-")
    return t or "model"


def norm_color(c: str) -> str:
    """'#RRGGBBAA' or 'RRGGBB' to '#RRGGBB' (uppercase)."""
    c = (c or "").strip().lstrip("#")
    return ("#" + c[:6].upper()) if len(c) >= 6 else "#808080"


def read_limited(zf: zipfile.ZipFile, name: str, limit: int = MAX_ENTRY) -> bytes:
    """zf.read() that refuses entries whose declared uncompressed size is over the limit."""
    if zf.getinfo(name).file_size > limit:
        raise ValueError(tr("The 3MF file contains a suspiciously large entry."))
    return zf.read(name)


def _plate_xml(root: ET.Element, plate: int) -> ET.Element | None:
    plates = root.findall("plate")
    for p in plates:
        for m in p.findall("metadata"):
            if m.get("key") == "index" and m.get("value") == str(plate):
                return p
    return plates[0] if len(plates) == 1 else None


def parse_slice_info(xml_text: str, plate: int = 1) -> dict:
    """Return {time_s, weight_g, filaments:[{id,type,color,used_g,tray_info_idx}], warnings, model_id}."""
    root = ET.fromstring(xml_text)
    p = _plate_xml(root, plate)
    if p is None:
        raise ValueError(tr("slice_info.config does not contain the requested plate"))
    meta = {m.get("key"): m.get("value") for m in p.findall("metadata")}
    fils = []
    for f in p.findall("filament"):
        try:
            fils.append({
                "id": int(f.get("id")),
                "type": f.get("type") or "",
                "color": norm_color(f.get("color")),
                "used_g": round(float(f.get("used_g") or 0), 2),
                "tray_info_idx": f.get("tray_info_idx") or "",
            })
        except (TypeError, ValueError):
            continue
    fils.sort(key=lambda x: x["id"])
    try:
        time_s = int(float(meta.get("prediction") or 0))
    except ValueError:
        time_s = 0
    try:
        weight = round(float(meta.get("weight") or 0), 2)
    except ValueError:
        weight = 0.0
    warns = [w.get("msg") for w in p.findall("warning") if w.get("msg")]
    return {"time_s": time_s, "weight_g": weight, "filaments": fils, "warnings": warns,
            "model_id": meta.get("printer_model_id")}


def check_output(info: dict, settings: dict) -> list[str]:
    """Blocking problems of a slice result (a bad output must never be offered for printing)."""
    out = []
    fils = info["filaments"]
    if not fils:
        out.append(tr("Slicing returned no filament."))
    if len(fils) > MAX_FILAMENTS:
        out.append(tr("The model uses {n} filaments, the AMS has only {max} slots.", n=len(fils), max=MAX_FILAMENTS))
    if any(f["used_g"] <= 0 for f in fils):
        out.append(tr("Slicing returned zero filament use (filament profile missing)."))
    vendors = settings.get("filament_vendor")
    vendors = vendors if isinstance(vendors, list) else [vendors] if vendors else []
    if not vendors or any(
        (vendors[f["id"] - 1] if 0 < f["id"] <= len(vendors) else "(Undefined)") in ("(Undefined)", "", None)
        for f in fils
    ):
        out.append(tr("The slicer did not recognise the filament profile (filament_vendor undefined), the print would use a fallback PLA."))
    ids = settings.get("filament_ids")
    if not isinstance(ids, list) or not any(ids):
        out.append(tr("filament_ids missing in the output."))
    if "gcode_claim_action" not in str(settings.get("machine_start_gcode") or ""):
        out.append(tr("The start G-code lacks gcode_claim_action, the printer would not start correctly."))
    return out


def printer_problem(info: dict, settings: dict) -> str | None:
    """Text if the project is clearly not for a P2S, else None (unknown stays silent)."""
    mid = info.get("model_id")
    if mid:
        return None if mid == P2S_MODEL_ID else tr("The file is not prepared for the P2S (another printer model).")
    if is_foreign(settings):
        return tr("The file is not prepared for the P2S (another printer model).")
    return None


def is_foreign(settings: dict) -> bool:
    """Project settings name a printer other than P2S (no printer named = unknown = False)."""
    name = f"{settings.get('printer_model', '')} {settings.get('printer_settings_id', '')}"
    return bool(name.strip()) and "P2S" not in name.upper()


def foreign_settings(path) -> dict | None:
    """project_settings of an unsliced 3MF made for another printer than P2S, else None."""
    try:
        with zipfile.ZipFile(path) as zf:
            s = read_settings(zf)
    except zipfile.BadZipFile:
        return None
    return s if is_foreign(s) else None


def read_settings(zf: zipfile.ZipFile) -> dict:
    try:
        return json.loads(read_limited(zf, "Metadata/project_settings.config").decode("utf-8", "replace"))
    except (KeyError, ValueError):
        return {}


def count_plates(path) -> int:
    """Number of plates in an (unsliced) 3MF; 1 when unknown."""
    try:
        with zipfile.ZipFile(path) as zf:
            nums = {int(m.group(1)) for n in zf.namelist() if (m := re.match(r"Metadata/plate_(\d+)\.(?:png|json|gcode)$", n))}
            if nums:
                return max(nums)
            try:
                root = ET.fromstring(read_limited(zf, "Metadata/model_settings.config"))
                return max(1, len(root.findall("plate")))
            except (KeyError, ET.ParseError):
                return 1
    except zipfile.BadZipFile:
        return 1


def sliced_plates(path) -> list[int]:
    """Plate numbers that already carry G-code (Metadata/plate_N.gcode), i.e. a pre-sliced 3MF; [] for a project."""
    try:
        with zipfile.ZipFile(path) as zf:
            return sorted(int(m.group(1)) for n in zf.namelist() if (m := re.match(r"Metadata/plate_(\d+)\.gcode$", n)))
    except zipfile.BadZipFile:
        return []


def plate_png(path, plate: int) -> bytes | None:
    """Thumbnail of exactly this plate from an input 3MF (no fallback to another plate)."""
    try:
        with zipfile.ZipFile(path) as zf:
            return read_limited(zf, f"Metadata/plate_{int(plate)}.png", MAX_PNG)
    except (KeyError, zipfile.BadZipFile, ValueError):
        return None


def plate_objects(path, plate: int) -> list[str]:
    """Names of the objects placed on one plate (Metadata/model_settings.config), in file order."""
    try:
        with zipfile.ZipFile(path) as zf:
            root = ET.fromstring(read_limited(zf, "Metadata/model_settings.config"))
    except (KeyError, zipfile.BadZipFile, ET.ParseError, ValueError):
        return []
    meta = lambda el, key: next((m.get("value") for m in el.findall("metadata") if m.get("key") == key), None)
    names = {o.get("id"): meta(o, "name") for o in root.findall("object")}
    for p in root.findall("plate"):
        if meta(p, "plater_id") == str(int(plate)):
            ids = [meta(i, "object_id") for i in p.findall("model_instance")]
            return [names[i] for i in ids if names.get(i)]
    return []


def fill_empty_plate(path) -> bool:
    """Put every build item on the plate of a one-plate project whose plate lists no objects.

    Some MakerWorld downloads carry a model_settings.config plate without any <model_instance>;
    Bambu Studio CLI then skips all objects and fails with "the supplied file is empty".
    Rewrites the 3MF in place; True when it was changed.
    """
    try:
        with zipfile.ZipFile(path) as zf:
            cfg = read_limited(zf, "Metadata/model_settings.config").decode("utf-8")
            model = read_limited(zf, "3D/3dmodel.model").decode("utf-8")
            if cfg.count("<plate>") != 1 or "<model_instance>" in cfg:
                return False
            build = re.search(r"<build\b.*?</build>", model, re.S)
            ids = re.findall(r'<item\b[^>]*\bobjectid="(\d+)"', build.group(0)) if build else []
            if not ids:
                return False
            inst = "".join(f'  <model_instance>\n      <metadata key="object_id" value="{i}"/>\n'
                           f'      <metadata key="instance_id" value="0"/>\n    </model_instance>\n  ' for i in ids)
            cfg = cfg.replace("</plate>", inst + "</plate>", 1)
            tmp = _rewrite(zf, path, "Metadata/model_settings.config", cfg.encode("utf-8"))
    except (KeyError, zipfile.BadZipFile, UnicodeDecodeError, ValueError):
        return False
    tmp.replace(path)
    return True


def _rewrite(zf: zipfile.ZipFile, path, name: str, data: bytes) -> Path:
    """Copy of the open 3MF next to path with one entry replaced; the caller moves it over path."""
    tmp = Path(path).with_suffix(".tmp")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as out:
        for info in zf.infolist():
            if info.filename == name:
                out.writestr(info, data)
            else:
                with zf.open(info) as src, out.open(info, "w") as dst:
                    shutil.copyfileobj(src, dst)
    return tmp


# curr_bed_type values Bambu Studio knows (02.09); the P2S profile does not restrict them
BED_TYPES = ("Textured PEI Plate", "Cool Plate", "Supertack Plate", "Engineering Plate", "High Temp Plate", "3D Effect Plate")


def bed_type(path) -> str | None:
    try:
        with zipfile.ZipFile(path) as zf:
            v = read_settings(zf).get("curr_bed_type")
    except (zipfile.BadZipFile, OSError):
        return None
    return v if isinstance(v, str) and v else None


def set_bed_type(path, bed: str) -> bool:
    """Write curr_bed_type into the project settings of an unsliced 3MF; True when it changed."""
    try:
        with zipfile.ZipFile(path) as zf:
            s = read_settings(zf)
            if not s or s.get("curr_bed_type") == bed:
                return False
            s["curr_bed_type"] = bed
            tmp = _rewrite(zf, path, "Metadata/project_settings.config", json.dumps(s, indent=4).encode("utf-8"))
    except zipfile.BadZipFile:
        return False
    tmp.replace(path)
    return True


def preview_png(zf: zipfile.ZipFile, plate: int) -> bytes | None:
    names = zf.namelist()
    for cand in (f"Metadata/plate_{plate}.png", "Metadata/plate_1.png"):
        if cand in names:
            return read_limited(zf, cand, MAX_PNG)
    for n in names:
        low = n.lower()
        if low.endswith(".png") and ("plate" in low or "cover" in low) and "pick" not in low:
            return read_limited(zf, n, MAX_PNG)
    return None


def analyse(path, plate: int) -> dict:
    """Open a sliced 3MF and return info + blocking + warnings + slice_info text + preview bytes."""
    with zipfile.ZipFile(path) as zf:
        try:
            xml_text = read_limited(zf, "Metadata/slice_info.config").decode("utf-8", "replace")
        except KeyError as e:
            raise ValueError(tr("The slicing output has no slice_info.config.")) from e
        info = parse_slice_info(xml_text, plate)
        settings = read_settings(zf)
        blocking = check_output(info, settings)
        if f"Metadata/plate_{plate}.gcode" not in zf.namelist():
            blocking.append(tr("The slicing output has no G-code for plate {plate}.", plate=plate))
        problem = printer_problem(info, settings)
        if problem:
            blocking.append(problem)
        warnings = list(info["warnings"])
        if len(info["filaments"]) > 3:
            warnings.append(tr("Four filaments on one plate: slicing used to fail, check the result."))
        return {"info": info, "blocking": blocking, "warnings": warnings, "bed_type": settings.get("curr_bed_type") or None,
                "slice_info": xml_text, "preview": preview_png(zf, plate)}
