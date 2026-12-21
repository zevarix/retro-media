# Retro Media

**Orbit** is a collection of 61 icons for game libraries, file browsers and launchers. Each cartridge has the same unlettered planet sticker. The grip, shell, notches and contacts distinguish the media at a glance.

![The first 20 Orbit designs, from NES and Game Boy through disc, floppy and four archives](docs/classic.png)

[Cartridges and cards](docs/cards.png) · [Specialty cartridges and handhelds](docs/specialty.png) · [All artwork keys](manifest.json)

## Use it with Cargo

Add this line under `[dependencies]` in your application and commit your lockfile.

```toml
retro-media = { git = "https://github.com/zevarix/retro-media.git", tag = "v0.1.0" }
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

The separate [Orbit download](https://github.com/zevarix/retro-media/releases/tag/v0.1.0) includes the SVGs, transparent illustrated PNGs from 16 to 1024 px, 1024 px lossless WebPs, a manifest, previews and SHA-256 checksums. Raster sizes through 48 px use the compact source. For exact control at high DPI use the vector source selected by logical size.

## Map physical media

The [manifest](manifest.json) contains 55 cartridge and card entries, a shared optical disc, a floppy and four container icons. The artwork is stylized. Each key describes a visual choice, not a hardware detector or compatibility guarantee.

- Look up exact keys such as `nes`, `super-famicom` and `neo-geo-pocket-color`. Keep regional and color identities even when two outlines share a silhouette.
- Use `sg-1000` for a cartridge and `my-card` for a Sega card. Pick by recorded medium for compatible machines. HuCards use `hucard` and optical discs use `disc`. Reserve `telstar-arcade` for the triangular cartridge.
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

The Rust crate needs no build scripts or Node dependencies. To reproduce the downloadable set using Node.js and Sharp, run the following from a fresh checkout. The exporter writes to a new directory under `target/` and refuses to overwrite an existing pack. Compress the contents of that directory for distribution.

```sh
npm install --prefix tools --no-save --package-lock=false sharp@0.35.6
node tools/export.mjs
```

## License

The Rust crate, SVG originals, previews and raster exports are available under the [Apache License 2.0](LICENSE). Include the license and applicable [notices](NOTICE) when redistributing the collection. Mark modified files.
