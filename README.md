# Retro Media

**Orbit** brings 64 game media and archive icons to libraries, file browsers and launchers. Each pair below shows **Illustrated** on the left and **Outline** on the right. The cartridges share an original, unlettered planet sticker so their shapes do the talking.

[Download the artwork ZIP](https://github.com/zevarix/retro-media/releases/download/v0.2.0/retro-media-0.2.0.zip) · [Use it with Cargo](#use-it-with-cargo) · [Browse all keys](manifest.json)

## All 64 designs

[Home consoles](docs/classic.png) · [Handhelds and game cards](docs/cards.png) · [Early consoles and computers](docs/specialty.png) · [Specialty media and archives](docs/formats.png)

![Home consoles — NES, Famicom, SNES, Super Famicom, Nintendo 64, Virtual Boy, Neo Geo AES, Atari Jaguar, SG-1000, Master System, Genesis / Mega Drive, Sega 32X, Atari 2600, Atari 5200, Atari 7800, Atari XE](docs/classic.png)

![Handhelds and game cards — Game Boy, Game Boy Color, Game Boy Advance, Pokémon Mini, Nintendo DS, Nintendo 3DS, Switch, PS Vita, Game Gear, Atari Lynx, Neo Geo Pocket, Neo Geo Pocket Color, WonderSwan, WonderSwan Color, Game.com, Watara Supervision](docs/cards.png)

![Early consoles and computers — Channel F, Bally Astrocade, Intellivision, ColecoVision, Odyssey², Vectrex, Arcadia 2001, CreatiVision, APF-MP1000, Super Vision 8000, RCA Studio II, Telstar Arcade, Super A’Can, Casio PV-1000, Commodore 64GS, Bandai RX-78](docs/specialty.png)

![Specialty media and archives — Casio Loopy, Adventure Vision, Microvision, Mega Duck, Gamate, N-Gage MMC, HuCard, Sega My Card, Disc media, GameCube, PSP UMD, 3½″ floppy, ZIP, RAR, 7z, Other archive](docs/formats.png)

## Use it with Cargo

Add this line under `[dependencies]` in your application and commit your lockfile.

```toml
retro-media = { git = "https://github.com/zevarix/retro-media.git", tag = "v0.2.0" }
```

```rust
use retro_media::{icon, Style, FALLBACK};

let media = icon("game-boy").unwrap_or(FALLBACK);
let row_svg = media.svg(Style::Illustrated, 20);
let preview_svg = media.svg(Style::Illustrated, 128);
let stroke_svg = media.svg(Style::Outline, 20);
assert_eq!(row_svg, media.compact);
assert_eq!(preview_svg, media.illustrated);
assert_eq!(stroke_svg, media.outline);
```

The crate uses `no_std`, has no dependencies and embeds only the SVG artwork and descriptors. It returns borrowed strings. Your app handles rendering. Once built, no network connection or asset folder is needed. To enumerate all entries, use `retro_media::ICONS`. For a reproducible Git dependency, replace `tag` with `rev` and the full release commit.

## Choose the right asset

| Style | SVG directory | When to use it |
|---|---|---|
| Illustrated | `assets/compact` | Dense rows through 32 logical pixels, including high-DPI displays |
| Illustrated | `assets/illustrated` | Larger artwork and preview panes |
| Outline | `assets/outline` | Any size. Give `currentColor` a contrasting theme color |

Load each SVG as its own image. When inlining several in one DOM, scope gradient and clip IDs per instance. For a virtualized list, cache rendered output by key, style, logical size, scale and tint. Pair each icon with a meaningful name or mark it decorative if text already provides one.

The separate [Orbit download](https://github.com/zevarix/retro-media/releases/tag/v0.2.0) includes the SVGs, transparent illustrated PNGs from 16 to 1024 px, 1024 px lossless WebPs, a manifest, previews and SHA-256 checksums. Raster sizes through 48 px use the compact source. For exact control at high DPI use the vector source selected by logical size.

## Map physical media

The [manifest](manifest.json) contains 56 cartridge and card entries, three optical formats, a floppy and four container icons. The artwork is stylized. Each key describes a visual choice. The caller determines the actual medium and compatibility.

- Look up exact keys such as `nes`, `super-famicom` and `neo-geo-pocket-color`. Keep regional and color identities even when two outlines share a silhouette.
- Use `sg-1000` for a cartridge and `my-card` for a Sega card. Pick by recorded medium for compatible machines. HuCards use `hucard`. Reserve `telstar-arcade` for the triangular cartridge.
- Use `gamecube` for the smaller GameCube disc, `psp-umd` for the cased PSP disc and `disc` for standard optical media. The PS Vita game card uses `ps-vita`.
- Use `zip`, `rar`, `7z` or `archive` for a container. Select artwork for each member independently.
- Unknown keys return `None`. Use the `floppy` fallback when appropriate. Never infer the identity of a game from an icon or a generic file extension.

## Maintain the collection

The three SVG directories are editable masters. Keep the artwork original and free of lettering, logos and game art. Add each key to `manifest.json` in sorted order and supply all three SVGs. Regenerate the index with `node tools/catalog.mjs --write`, update the expected count in the tests and run the following checks.

```sh
node tools/catalog.mjs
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
