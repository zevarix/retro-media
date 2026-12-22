# Retro Media

**Orbit** is a set of 216 icons for game libraries, launchers and file browsers. Each pair shows **Illustrated** on the left and **Outline** on the right. Cartridges share an unlettered planet sticker so the shell, grip and contacts stand out.

[Interactive gallery](https://zevarix.github.io/retro-media/) · [Download the v0.4.0 artwork ZIP](https://github.com/zevarix/retro-media/releases/download/v0.4.0/retro-media-0.4.0.zip) · [Use it with Cargo](#use-it-with-cargo) · [Other ecosystems](#other-ecosystems) · [Browse all keys](manifest.json)

## All 216 designs

[142 systems and categories](#systems-and-categories) · [10 supporting files](#supporting-files) · [64 media and archives](#media-and-archives)

### Systems and categories

Use these icons for platform lists and filters. For example, `system-gamecube` shows the console and `gamecube` shows its mini-disc. Some designs represent a family of computers or a software category.

![Classic consoles and handhelds — NES, SNES, Genesis / Mega Drive, Nintendo 64, GameCube, PlayStation, Game Boy, Game Boy Advance, Nintendo DS, Switch](docs/systems-12.png)

![Nintendo — Famicom, Famicom Disk System, Super Famicom, Satellaview, Sufami Turbo, Nintendo 64DD, Virtual Boy, Wii, Wii U, Game Boy Color, Pokémon Mini, e-Reader](docs/systems-01.png)

![Sega and arcade boards — SG-1000, Mark III, Master System, Game Gear, 32X, Mega-CD / Sega CD, Saturn, Dreamcast, Pico, Advanced Beena, NAOMI, NAOMI 2](docs/systems-02.png)

![Disc consoles and handhelds — PlayStation 2, PlayStation 3, PSP, PS Vita, Xbox, Xbox 360, Nintendo DSi, Nintendo 3DS, New Nintendo 3DS, Philips CD-i, 3DO, Zeebo](docs/systems-03.png)

![Atari and early home consoles — Atari 2600, Atari 5200, Atari 7800, Atari 8-bit · 800, Atari XEGS, Atari ST, Jaguar, Jaguar CD, Atari Lynx, Channel F, Odyssey², Intellivision](docs/systems-04.png)

![Early and specialty hardware — ColecoVision, Telstar, Telstar Arcade, Bally Astrocade, Vectrex, APF MP1000, Arcadia 2001, Adventure Vision, Microvision, RCA Studio II, Videopac+, CreatiVision](docs/systems-05.png)

![NEC, SNK and Japanese consoles — PC Engine, TurboGrafx-16, TurboExpress, PC Engine CD, SuperGrafx, PC-FX, Neo Geo AES, Neo Geo CD, Casio Loopy, Casio PV-1000, Super A’Can, Super Vision 8000](docs/systems-06.png)

![Handhelds — WonderSwan, WonderSwan Color, Neo Geo Pocket, Neo Geo Pocket Color, Pocket Challenge V2, Gamate, Game.com, Mega Duck, Supervision, GP32, Game Master, N-Gage](docs/systems-07.png)

![Specialty and learning systems — Cassette Vision, Super Cassette Vision, Interton VC 4000, Dina 2-in-One, Amstrad GX4000, Commodore 64GS, LeapPad, Leapster, V.Smile, Konami Picno, Uzebox, Arduboy](docs/systems-08.png)

![Home computers and CD systems — Commodore 64, VIC-20, Commodore Plus/4, Amiga 500, Amiga CD32, Commodore CDTV, Commodore PET, Apple II, Amstrad CPC 464, ZX81, ZX Spectrum, ZX Spectrum +3](docs/systems-09.png)

![Desktop and keyboard computers — NEC PC-88, NEC PC-98, FM Towns, Sharp X1, Sharp X68000, MSX, MSX2, Spectravideo SVI-318, Thomson MO5, Videoton TV Computer, Enterprise 128, Bandai RX-78](docs/systems-10.png)

![Arcade, mobile and software — Arcade, Atomiswave, LCD handheld, DOS, J2ME, Palm OS, Symbian, Fantasy console, Game or port, Game engine, Virtual machine, Other system](docs/systems-11.png)

### Supporting files

Choose `save`, `bios`, `patch`, `dat`, `manual`, `playlist`, `artwork`, `video`, `text` or `file`. Use `file` for an unknown file. A patch gets its own icon while a patched game keeps its media icon.

![Supporting files — Save, BIOS, Patch, DAT catalog, Manual, Playlist, Artwork, Video, Text file, Unknown file](docs/supporting-files.png)

### Media and archives

These designs cover 56 cartridges and cards, three optical formats, a floppy disk and four archive types.

![Home consoles — NES, Famicom, SNES, Super Famicom, Nintendo 64, Virtual Boy, Neo Geo AES, Atari Jaguar, SG-1000, Master System, Genesis / Mega Drive, Sega 32X, Atari 2600, Atari 5200, Atari 7800, Atari XE](docs/classic.png)

![Handhelds and game cards — Game Boy, Game Boy Color, Game Boy Advance, Pokémon Mini, Nintendo DS, Nintendo 3DS, Switch, PS Vita, Game Gear, Atari Lynx, Neo Geo Pocket, Neo Geo Pocket Color, WonderSwan, WonderSwan Color, Game.com, Watara Supervision](docs/cards.png)

![Early consoles and computers — Channel F, Bally Astrocade, Intellivision, ColecoVision, Odyssey², Vectrex, Arcadia 2001, CreatiVision, APF-MP1000, Super Vision 8000, RCA Studio II, Telstar Arcade, Super A’Can, Casio PV-1000, Commodore 64GS, Bandai RX-78](docs/specialty.png)

![Specialty media and archives — Casio Loopy, Adventure Vision, Microvision, Mega Duck, Gamate, N-Gage MMC, HuCard, Sega My Card, Disc media, GameCube, PSP UMD, 3½″ floppy, ZIP, RAR, 7z, Other archive](docs/formats.png)

## Use it with Cargo

Add this line under `[dependencies]` in your application and commit your lockfile.

```toml
retro-media = { git = "https://github.com/zevarix/retro-media.git", tag = "v0.4.0" }
```

```rust
use retro_media::{icon, icons, Style, FALLBACK, FALLBACK_FILE, FALLBACK_SYSTEM};

// Use compile-time handles for known icons (no runtime lookup or unwrap):
let system = icons::SYSTEM_GAME_BOY;
let document = icons::MANUAL;

// Use `icon(key)` with a family fallback for dynamic keys:
let media = icon("game-boy").unwrap_or(FALLBACK);
let unknown_system = icon("unknown-console").unwrap_or(FALLBACK_SYSTEM);
let unknown_file = icon("unknown-kind").unwrap_or(FALLBACK_FILE);

assert_eq!(system.group, "system");
assert_eq!(document.group, "file");
assert_eq!(unknown_system.key, "system-platform");
assert_eq!(unknown_file.key, "file");

let row_svg = media.svg(Style::Illustrated, 20);
let preview_svg = media.svg(Style::Illustrated, 128);
let stroke_svg = media.svg(Style::Outline, 20);
assert_eq!(row_svg, media.compact);
assert_eq!(preview_svg, media.illustrated);
assert_eq!(stroke_svg, media.outline);
```

The crate uses `no_std`, has no dependencies and embeds only the SVG artwork and descriptors. It returns borrowed strings. Your app handles rendering. Once built, no network connection or asset folder is needed. Use `retro_media::icons::*` for compile-time handles to known keys (keys starting with a digit are prefixed with `ICON_`, such as `ICON_32X`, `ICON_3DS`, `ICON_7Z`), `retro_media::icon(key)` with `FALLBACK*` statics for dynamic keys, or `retro_media::ICONS` to enumerate all entries. For a reproducible Git dependency, replace `tag` with `rev` and the full release commit.

All three artwork variants (`illustrated`, `compact`, `outline`) are enabled by default. To shrink binary size when you only render one style, disable default features:

```toml
retro-media = { version = "0.4.0", default-features = false, features = ["outline"] }
```

## Other ecosystems

- **JavaScript / TypeScript (npm):** Tree-shakeable ESM (`js/index.js`, `js/icons.js`) with literal `IconKey` types and `scopeSvgIds()` for safe inline DOM rendering.
  ```js
  import { icon, FALLBACK_SYSTEM, scopeSvgIds } from "retro-media";
  import { MANUAL } from "retro-media/icons";

  const manualSvg = scopeSvgIds(MANUAL.svg("illustrated", 48), "row-1");
  const systemSvg = (icon("unknown") ?? FALLBACK_SYSTEM).svg("outline", 20);
  ```
- **Iconify JSON:** Pre-built Iconify collections in `iconify/outline.json` (`retro-media-outline`), `iconify/illustrated.json` (`retro-media`), and `iconify/compact.json` (`retro-media-compact`), with scoped IDs for inline rendering across React, Vue, Svelte, Astro, Tailwind/UnoCSS, and Figma.
- **Python (PyPI):** Zero-dependency typed package (`pyproject.toml`, `python/retro_media`) using `importlib.resources` with `Literal` keys, `icons.*` handles, `FALLBACK*` constants, and `scope_svg_ids()`.
  ```python
  from retro_media import FALLBACK_SYSTEM, Style, icon, icons

  manual_svg = icons.MANUAL.svg(Style.ILLUSTRATED, 48)
  system_svg = (icon("unknown") or FALLBACK_SYSTEM).svg(Style.OUTLINE, 20)
  ```
- **C / C++ & Qt:** Root `CMakeLists.txt` exposes `retro_media::assets` (`RETRO_MEDIA_ASSETS_DIR`, `RETRO_MEDIA_MANIFEST`, `RETRO_MEDIA_QT_RESOURCE`), and `qt/retro_media.qrc` mounts all SVGs under `:/retro-media/{illustrated,compact,outline}/<key>.svg`.

## Choose the right asset

| Style | SVG directory | When to use it |
|---|---|---|
| Illustrated | `assets/compact` | Dense rows through 32 logical pixels, including high-DPI displays |
| Illustrated | `assets/illustrated` | Larger artwork and preview panes |
| Outline | `assets/outline` | Any size. Give `currentColor` a contrasting theme color |

Load each SVG as its own image. When inlining several in one DOM, scope gradient and clip IDs per instance. For a virtualized list, cache rendered output by key, style, logical size, scale and tint. Pair each icon with a meaningful name or mark it decorative if text already provides one.

The separate [Orbit download](https://github.com/zevarix/retro-media/releases/tag/v0.4.0) includes the SVGs, transparent illustrated PNGs from 16 to 1024 px, 1024 px lossless WebPs, a manifest, previews and SHA-256 checksums. Raster sizes through 48 px use the compact source. For exact control at high DPI use the vector source selected by logical size.

## Map physical media

The caller supplies the system and medium. The [manifest](manifest.json) lists the exact keys, display names and artwork paths. The crate leaves identity and compatibility decisions to the caller.

- Look up exact keys such as `nes`, `super-famicom` and `neo-geo-pocket-color`. Keep regional and color identities even when two outlines share a silhouette.
- Use `sg-1000` for a cartridge and `my-card` for a Sega card. Pick by recorded medium for compatible machines. HuCards use `hucard`. Reserve `telstar-arcade` for the triangular cartridge.
- Use `gamecube` for the smaller GameCube disc, `psp-umd` for the cased PSP disc and `disc` for standard optical media. The PS Vita game card uses `ps-vita`.
- Use `zip`, `rar`, `7z` or `archive` for a container. Select artwork for each member independently.
- Unknown keys return `None`. Pair `icon(key)` with `FALLBACK` (`floppy`) for unidentified game media, `FALLBACK_SYSTEM` (`system-platform`) for an unknown platform, `FALLBACK_FILE` (`file`) for an unknown supporting file, `FALLBACK_ARCHIVE` (`archive`) for an unknown container, or `FALLBACK_DISC` (`disc`) for generic optical media. Never infer the identity of a game from an icon or a generic file extension.

## Maintain the collection

The three SVG directories are editable masters. Keep the artwork original and free of lettering, logos and game art. Add each key to `manifest.json` in sorted order and supply all three SVGs. Place the key on one sheet in `tools/sheets.json` and update its README image and alternative text. Regenerate all derived indexes (`npm run generate`), update the expected count in the tests and run the following checks.

```sh
npm run check
npm test
PYTHONPATH=python python -m unittest discover -s python/tests
cargo fmt --check
cargo test --offline
cargo clippy --offline --all-targets -- -D warnings
```

System and format names identify the media depicted. This collection is independent of the respective manufacturers.

## Build the optional raster pack

The Rust crate needs no build scripts or Node dependencies. To reproduce the downloadable set using Node.js and Sharp, run the following from a fresh checkout. The exporter writes to a new directory under `target/` and refuses to overwrite an existing pack. The preview sheets use Inter or DejaVu Sans. Compress the contents of that directory for distribution.

```sh
npm install --prefix tools --no-save --package-lock=false sharp@0.35.6
node tools/gallery.mjs
node tools/export.mjs
```

## License

The Rust crate, SVG originals, previews and raster exports are available under the [Apache License 2.0](LICENSE). Include the license and applicable [notices](NOTICE) when redistributing the collection. Mark modified files.
