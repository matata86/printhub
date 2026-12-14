"""MakerWorld link parsing, P2S instance selection and the CDN host whitelist."""
import re
from urllib.parse import urlparse

from ..i18n import tr

LINK_RE = re.compile(r"https?://(?:[\w-]+\.)?makerworld\.com(?:/[^\s<>\"']*)?", re.I)
_MODEL_RE = re.compile(r"/models/(\d+)")
_PROFILE_RE = re.compile(r"profileId[-=](\d+)")
P2S_MODEL = "N7"


def find_makerworld_url(*texts) -> str | None:
    """First MakerWorld URL found in any of the given strings (share text may carry a title around it)."""
    for t in texts:
        for m in LINK_RE.finditer(str(t or "")):
            url = m.group(0).rstrip(".,;)")
            if _MODEL_RE.search(url):
                return url
    return None


def parse_link(url: str) -> tuple[int, int | None]:
    """Return (design_id, profile_id|None) from a MakerWorld model link, else ValueError."""
    p = urlparse((url or "").strip())
    host = (p.hostname or "").lower()
    if p.scheme not in ("http", "https") or not (host == "makerworld.com" or host.endswith(".makerworld.com")):
        raise ValueError(tr("The link does not lead to MakerWorld."))
    m = _MODEL_RE.search(p.path)
    if not m:
        raise ValueError(tr("The link has no model number."))
    pm = _PROFILE_RE.search(p.fragment) or _PROFILE_RE.search(p.query)
    return int(m.group(1)), (int(pm.group(1)) if pm else None)


_S3_HOST = re.compile(r"^(?:[a-z0-9][a-z0-9.-]*\.)?s3(?:[.-][a-z0-9-]+)*\.amazonaws\.com$")


def host_allowed(url: str) -> bool:
    """HTTPS only; *.bblmw.com and S3 presigned hosts only (not other AWS services); no credentials, default port."""
    try:
        p = urlparse(url)
        host = (p.hostname or "").lower()
        port = p.port
    except ValueError:
        return False
    if p.scheme != "https" or p.username or p.password or port not in (None, 443):
        return False
    return host == "bblmw.com" or host.endswith(".bblmw.com") or bool(_S3_HOST.match(host))


def _compat_entries(compat) -> list[dict]:
    """compatibility may be an object, a list of objects or a list of strings."""
    if not compat:
        return []
    if isinstance(compat, (dict, str)):
        compat = [compat]
    out = []
    for c in compat:
        if isinstance(c, str):
            out.append({"devModelName": c, "devProductName": c})
        elif isinstance(c, dict):
            out.append(c)
    return out


def _is_p2s_entry(e: dict) -> bool:
    model = str(e.get("devModelName") or "").upper()
    product = str(e.get("devProductName") or "").upper()
    return model == P2S_MODEL or product == "P2S" or "P2S" in model or "P2S" in product


def split_compat(inst: dict, design: dict) -> tuple[list[dict], list[dict]]:
    """(primary, other) compatibility entries: what the profile is made for vs. merely compatible with."""
    info = (inst.get("extention") or inst.get("extension") or {}).get("modelInfo") or {}
    primary = _compat_entries(info.get("compatibility")) + _compat_entries(inst.get("compatibility"))
    other = _compat_entries(info.get("otherCompatibility"))
    if primary or other:
        return primary, other
    dinfo = (design.get("extention") or design.get("extension") or {}).get("modelInfo") or {}
    return _compat_entries(dinfo.get("compatibility")), _compat_entries(dinfo.get("otherCompatibility"))


def instance_compat(inst: dict, design: dict) -> list[dict]:
    primary, other = split_compat(inst, design)
    return primary + other


def is_p2s_instance(inst: dict, design: dict) -> bool:
    """Profile made for P2S (title or primary compatibility)."""
    if "P2S" in str(inst.get("title") or inst.get("name") or "").upper():
        return True
    return any(_is_p2s_entry(e) for e in split_compat(inst, design)[0])


def is_p2s_other(inst: dict, design: dict) -> bool:
    """Profile made for another printer that only lists P2S as compatible."""
    return any(_is_p2s_entry(e) for e in split_compat(inst, design)[1])


def by_designer(inst: dict, design: dict) -> bool:
    """Profile published by the model's own author."""
    uid = (design.get("designCreator") or {}).get("uid")
    return uid is not None and (inst.get("instanceCreator") or {}).get("uid") == uid


def _score(inst: dict) -> float:
    s = inst.get("score")
    return float(s) if isinstance(s, (int, float)) else 0.0


def pick_p2s_instance(design: dict) -> dict | None:
    """Default profile: the author's own first, then made for P2S, then merely P2S-compatible, then best rated.

    A P2S profile by another user (often a single plate of a bigger set) must not win over the author's profile.
    Anything but a primary P2S instance gets re-sliced for P2S by the job pipeline.
    """
    insts = design.get("instances") or []
    if not insts:
        return None
    return max(insts, key=lambda i: (by_designer(i, design),
                                     2 if is_p2s_instance(i, design) else 1 if is_p2s_other(i, design) else 0,
                                     _score(i)))
