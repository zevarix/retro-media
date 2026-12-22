//! Orbit provides scalable icons for retro systems, game media, archives and supporting files.
//!
//! ```
//! # #[cfg(all(feature = "illustrated", feature = "compact", feature = "outline"))]
//! # {
//! use retro_media::{icon, icons, Style, FALLBACK, FALLBACK_SYSTEM};
//! let cart = icon("nes").unwrap_or(FALLBACK);
//! let system = icon("unknown-console").unwrap_or(FALLBACK_SYSTEM);
//! let manual = icons::MANUAL;
//! let row = cart.svg(Style::Illustrated, 20);
//! assert!(row.starts_with("<svg"));
//! assert_ne!(row, cart.svg(Style::Illustrated, 128));
//! assert!(cart.svg(Style::Outline, 20).contains("currentColor"));
//! assert_eq!(system.key, "system-platform");
//! assert_eq!(manual.group, "file");
//! # }
//! ```
//!
//! Sizes are logical pixels. Render each asset as a separate SVG document.
//! The caller supplies verified media keys, accessibility labels and theme colors.
//!
//! # Cargo features
//!
//! All three artwork variants are enabled by default (`illustrated`, `compact`, `outline`).
//! Disable default features to embed only the variants your application renders (for example
//! `default-features = false, features = ["outline"]` embeds only the tintable outline set).
#![no_std]
#![forbid(unsafe_code)]
#![deny(missing_docs)]
#![cfg_attr(
    not(test),
    deny(
        clippy::unwrap_used,
        clippy::expect_used,
        clippy::panic,
        clippy::indexing_slicing,
    )
)]

/// Visual treatment, independent of the physical medium.
#[cfg(any(feature = "illustrated", feature = "compact", feature = "outline"))]
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Hash)]
pub enum Style {
    /// Full color with simplified artwork for compact rows.
    #[cfg(any(feature = "illustrated", feature = "compact"))]
    #[default]
    Illustrated,
    /// Single-color stroke using the SVG currentColor value.
    #[cfg(feature = "outline")]
    #[cfg_attr(not(any(feature = "illustrated", feature = "compact")), default)]
    Outline,
}

/// A borrowed media descriptor. Enabled SVG variants are embedded in the binary.
#[derive(Clone, Copy)]
pub struct Icon {
    /// Stable, case-sensitive key shared with the asset manifest.
    pub key: &'static str,
    /// Short English display name for galleries and tools.
    pub name: &'static str,
    /// Artwork family from the manifest.
    pub group: &'static str,
    /// Full-detail illustrated SVG.
    #[cfg(feature = "illustrated")]
    pub illustrated: &'static str,
    /// Small-size illustrated SVG.
    #[cfg(feature = "compact")]
    pub compact: &'static str,
    /// Tintable outline SVG.
    #[cfg(feature = "outline")]
    pub outline: &'static str,
}

#[cfg(any(feature = "illustrated", feature = "compact", feature = "outline"))]
impl Icon {
    /// Selects the SVG for the requested style and logical size before DPI scaling.
    #[must_use]
    pub const fn svg(&self, style: Style, logical_px: u32) -> &'static str {
        let _ = logical_px;
        match style {
            #[cfg(feature = "outline")]
            Style::Outline => self.outline,
            #[cfg(all(feature = "illustrated", feature = "compact"))]
            Style::Illustrated if logical_px <= 32 => self.compact,
            #[cfg(feature = "illustrated")]
            Style::Illustrated => self.illustrated,
            #[cfg(all(not(feature = "illustrated"), feature = "compact"))]
            Style::Illustrated => self.compact,
        }
    }
}

macro_rules! media {
    ($key:literal, $name:literal, $group:literal) => {
        Icon {
            key: $key,
            name: $name,
            group: $group,
            #[cfg(feature = "illustrated")]
            illustrated: include_str!(concat!("../assets/illustrated/", $key, ".svg")),
            #[cfg(feature = "compact")]
            compact: include_str!(concat!("../assets/compact/", $key, ".svg")),
            #[cfg(feature = "outline")]
            outline: include_str!(concat!("../assets/outline/", $key, ".svg")),
        }
    };
}

include!("catalog.rs");

/// Finds an exact media key. Unknown keys are returned to the caller as `None`.
#[must_use]
pub fn icon(key: &str) -> Option<&'static Icon> {
    ICONS
        .binary_search_by_key(&key, |item| item.key)
        .ok()
        .and_then(|index| ICONS.get(index))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn full_catalog_is_sorted_and_reachable() {
        assert_eq!(ICONS.len(), 216);
        assert!(ICONS.windows(2).all(|w| w[0].key < w[1].key));
        for entry in ICONS {
            let item = icon(entry.key).expect("every catalog entry must be reachable by key");
            assert!(core::ptr::eq(item, entry));
            assert!(!item.name.is_empty());

            #[cfg(feature = "illustrated")]
            {
                assert!(
                    item.illustrated.starts_with("<svg ")
                        && item.illustrated.trim_end().ends_with("</svg>")
                );
                for token in ["<text", "<script", "<image", "href=", "<foreignObject"] {
                    assert!(!item.illustrated.contains(token), "{}", entry.key);
                }
            }
            #[cfg(feature = "compact")]
            {
                assert!(
                    item.compact.starts_with("<svg ")
                        && item.compact.trim_end().ends_with("</svg>")
                );
                for token in ["<text", "<script", "<image", "href=", "<foreignObject"] {
                    assert!(!item.compact.contains(token), "{}", entry.key);
                }
            }
            #[cfg(feature = "outline")]
            {
                assert!(
                    item.outline.starts_with("<svg ")
                        && item.outline.trim_end().ends_with("</svg>")
                );
                for token in ["<text", "<script", "<image", "href=", "<foreignObject"] {
                    assert!(!item.outline.contains(token), "{}", entry.key);
                }
                assert!(item.outline.contains("currentColor"));
            }
        }
    }

    #[cfg(any(feature = "illustrated", feature = "compact", feature = "outline"))]
    #[test]
    fn style_uses_logical_pixels() {
        #[cfg(any(feature = "illustrated", feature = "compact"))]
        assert_eq!(Style::default(), Style::Illustrated);
        #[cfg(all(
            not(feature = "illustrated"),
            not(feature = "compact"),
            feature = "outline"
        ))]
        assert_eq!(Style::default(), Style::Outline);

        for i in ICONS {
            #[cfg(all(feature = "illustrated", feature = "compact"))]
            {
                assert_eq!(i.svg(Style::Illustrated, 32), i.compact);
                assert_eq!(i.svg(Style::Illustrated, 33), i.illustrated);
            }
            #[cfg(all(feature = "illustrated", not(feature = "compact")))]
            {
                assert_eq!(i.svg(Style::Illustrated, 20), i.illustrated);
                assert_eq!(i.svg(Style::Illustrated, 128), i.illustrated);
            }
            #[cfg(all(not(feature = "illustrated"), feature = "compact"))]
            {
                assert_eq!(i.svg(Style::Illustrated, 20), i.compact);
                assert_eq!(i.svg(Style::Illustrated, 128), i.compact);
            }
            #[cfg(feature = "outline")]
            {
                assert_eq!(i.svg(Style::Outline, 16), i.outline);
                assert_eq!(i.svg(Style::Outline, 128), i.outline);
            }
        }
    }

    #[test]
    fn specialist_media_have_distinct_artwork() {
        for (key, group, other) in [
            ("gamecube", "disc", "disc"),
            ("psp-umd", "disc", "disc"),
            ("psp-umd", "disc", "gamecube"),
            ("ps-vita", "cartridge", "switch"),
        ] {
            let item = icon(key).expect("specialist media key should exist");
            let reference = icon(other).expect("reference media key should exist");
            assert!(!core::ptr::eq(item, reference));
            assert_eq!(item.group, group);
            #[cfg(feature = "illustrated")]
            assert_ne!(item.illustrated, reference.illustrated);
            #[cfg(feature = "compact")]
            assert_ne!(item.compact, reference.compact);
            #[cfg(feature = "outline")]
            assert_ne!(item.outline, reference.outline);
        }
    }

    #[test]
    fn system_media_and_supporting_files_have_separate_keys() {
        let count = |group: &str| ICONS.iter().filter(|icon| icon.group == group).count();
        assert_eq!(count("system"), 142);
        assert_eq!(count("file"), 10);
        for entry in ICONS {
            assert_eq!(entry.key.starts_with("system-"), entry.group == "system");
        }
        assert_eq!(icon("system-gamecube").map(|i| i.group), Some("system"));
        assert_eq!(icon("gamecube").map(|i| i.group), Some("disc"));
        assert_eq!(icon("file").map(|i| i.group), Some("file"));
        assert_eq!(icon("system-platform").map(|i| i.group), Some("system"));
    }

    #[test]
    fn leaves_identity_to_the_consumer() {
        for key in ["", "unknown", "NES", "file.zip", "custom:nes", "bin"] {
            assert!(icon(key).is_none());
        }
        assert_eq!(FALLBACK.key, "floppy");
        assert_eq!(FALLBACK_SYSTEM.key, "system-platform");
        assert_eq!(FALLBACK_FILE.key, "file");
        assert_eq!(FALLBACK_ARCHIVE.key, "archive");
        assert_eq!(FALLBACK_DISC.key, "disc");
        assert_eq!(icon("archive").map(|i| i.group), Some("archive"));
        assert_eq!(icon("disc").map(|i| i.group), Some("disc"));
    }

    #[test]
    fn compile_time_icon_handles_match_catalog_entries() {
        for (handle, key) in [
            (icons::ICON_32X, "32x"),
            (icons::ICON_3DS, "3ds"),
            (icons::ICON_7Z, "7z"),
            (icons::MANUAL, "manual"),
            (icons::SYSTEM_GAME_BOY, "system-game-boy"),
            (FALLBACK, "floppy"),
            (FALLBACK_SYSTEM, "system-platform"),
            (FALLBACK_FILE, "file"),
            (FALLBACK_ARCHIVE, "archive"),
            (FALLBACK_DISC, "disc"),
        ] {
            let looked_up = icon(key).expect("compile-time handle key should exist in catalog");
            assert!(core::ptr::eq(handle, looked_up));
        }
    }
}
