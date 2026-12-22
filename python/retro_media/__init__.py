"""Offline SVG icons for retro systems, game media, archives and supporting files."""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from functools import lru_cache
from importlib import resources
from pathlib import Path
import re

from ._catalog import ENTRIES, IconGroup, IconKey, icons as _icon_refs

__all__ = [
    "FALLBACK",
    "FALLBACK_ARCHIVE",
    "FALLBACK_DISC",
    "FALLBACK_FILE",
    "FALLBACK_SYSTEM",
    "ICONS",
    "Icon",
    "IconGroup",
    "IconKey",
    "Style",
    "icon",
    "icons",
    "scope_svg_ids",
]


class Style(str, Enum):
    """Visual treatment, independent of the physical medium."""

    ILLUSTRATED = "illustrated"
    COMPACT = "compact"
    OUTLINE = "outline"


def _asset_root() -> Path:
    packaged = Path(str(resources.files("retro_media").joinpath("assets")))
    if packaged.is_dir():
        return packaged
    repo_root = Path(__file__).resolve().parents[2] / "assets"
    if repo_root.is_dir():
        return repo_root
    raise FileNotFoundError("Could not locate retro-media SVG assets directory")


@lru_cache(maxsize=None)
def _read_svg(variant: str, key: str) -> str:
    return (_asset_root() / variant / f"{key}.svg").read_text(encoding="utf-8")


@dataclass(frozen=True)
class Icon:
    """Descriptor for a built-in Orbit icon."""

    key: IconKey
    name: str
    group: IconGroup

    @property
    def illustrated(self) -> str:
        """Full-detail illustrated SVG."""
        return _read_svg("illustrated", self.key)

    @property
    def compact(self) -> str:
        """Small-size illustrated SVG."""
        return _read_svg("compact", self.key)

    @property
    def outline(self) -> str:
        """Tintable outline SVG using currentColor."""
        return _read_svg("outline", self.key)

    def svg(self, style: Style | str = Style.ILLUSTRATED, logical_px: int = 48) -> str:
        """Selects the SVG for the requested style and logical size before DPI scaling."""
        resolved = style.value if isinstance(style, Style) else style
        if resolved == "outline":
            return self.outline
        if resolved == "compact" or logical_px <= 32:
            return self.compact
        if resolved == "illustrated":
            return self.illustrated
        raise ValueError(f"Unsupported style: {style!r}")


ICONS: tuple[Icon, ...] = tuple(Icon(key=k, name=n, group=g) for k, n, g in ENTRIES)
_BY_KEY: dict[str, Icon] = {entry.key: entry for entry in ICONS}


class _IconsNamespace:
    """Attribute namespace exposing typed handles for every built-in icon."""


icons = _IconsNamespace()
for _ident, _idx in _icon_refs.items():
    setattr(icons, _ident, ICONS[_idx])

FALLBACK: Icon = _BY_KEY["floppy"]
FALLBACK_SYSTEM: Icon = _BY_KEY["system-platform"]
FALLBACK_FILE: Icon = _BY_KEY["file"]
FALLBACK_ARCHIVE: Icon = _BY_KEY["archive"]
FALLBACK_DISC: Icon = _BY_KEY["disc"]


def icon(key: str) -> Icon | None:
    """Finds an exact media key. Unknown keys return None."""
    return _BY_KEY.get(key)


_ID_RE = re.compile(r'\bid="([^"]+)"')


def scope_svg_ids(svg_markup: str, prefix: str) -> str:
    """Prefixes SVG id and url(#...) references so multiple inline SVGs do not collide."""
    ids = set(_ID_RE.findall(svg_markup))
    if not ids:
        return svg_markup
    scoped = svg_markup
    for raw_id in ids:
        escaped = re.escape(raw_id)
        replacement = f"{prefix}-{raw_id}"
        scoped = re.sub(rf'\bid="{escaped}"', f'id="{replacement}"', scoped)
        scoped = re.sub(rf"url\(#{escaped}\)", f"url(#{replacement})", scoped)
        scoped = re.sub(
            rf'(xlink:)?href="#{escaped}"',
            rf'\1href="#{replacement}"',
            scoped,
        )
    return scoped
