//! Orbit provides scalable icons for retro systems, game media, archives and supporting files.
//!
//! ```
//! use retro_media::{icon, Style, FALLBACK};
//! let cart = icon("nes").unwrap_or(FALLBACK);
//! let row = cart.svg(Style::Illustrated, 20);
//! assert!(row.starts_with("<svg"));
//! assert_ne!(row, cart.svg(Style::Illustrated, 128));
//! assert!(cart.svg(Style::Outline, 20).contains("currentColor"));
//! ```
//!
//! Sizes are logical pixels. Render each asset as a separate SVG document.
//! The caller supplies verified media keys, accessibility labels and theme colors.
#![no_std]
#![forbid(unsafe_code)]
#![deny(missing_docs)]

/// Visual treatment, independent of the physical medium.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Hash)]
pub enum Style {
    /// Full color with simplified artwork for compact rows.
    #[default]
    Illustrated,
    /// Single-color stroke using the SVG currentColor value.
    Outline,
}

/// A borrowed media descriptor. The assets are embedded in the binary.
#[derive(Clone, Copy)]
pub struct Icon {
    /// Stable, case-sensitive key shared with the asset manifest.
    pub key: &'static str,
    /// Short English display name for galleries and tools.
    pub name: &'static str,
    /// Artwork family from the manifest.
    pub group: &'static str,
    /// Full-detail illustrated SVG.
    pub illustrated: &'static str,
    /// Small-size illustrated SVG.
    pub compact: &'static str,
    /// Tintable outline SVG.
    pub outline: &'static str,
}

impl Icon {
    /// Selects the SVG for the requested style and logical size before DPI scaling.
    #[must_use]
    pub const fn svg(&self, style: Style, logical_px: u32) -> &'static str {
        match style {
            Style::Outline => self.outline,
            Style::Illustrated if logical_px <= 32 => self.compact,
            Style::Illustrated => self.illustrated,
        }
    }
}

macro_rules! media {
    ($key:literal, $name:literal, $group:literal) => {
        Icon {
            key: $key,
            name: $name,
            group: $group,
            illustrated: include_str!(concat!("../assets/illustrated/", $key, ".svg")),
            compact: include_str!(concat!("../assets/compact/", $key, ".svg")),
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
        .map(|index| &ICONS[index])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn full_catalog_is_sorted_and_reachable() {
        assert_eq!(ICONS.len(), 216);
        assert!(ICONS.windows(2).all(|w| w[0].key < w[1].key));
        for entry in ICONS {
            let item = icon(entry.key).unwrap();
            assert!(core::ptr::eq(item, entry));
            assert!(!item.name.is_empty());
            for svg in [item.compact, item.illustrated, item.outline] {
                assert!(svg.starts_with("<svg ") && svg.trim_end().ends_with("</svg>"));
                for token in ["<text", "<script", "<image", "href=", "<foreignObject"] {
                    assert!(!svg.contains(token), "{}", entry.key);
                }
            }
            assert!(item.outline.contains("currentColor"));
        }
    }

    #[test]
    fn style_uses_logical_pixels() {
        assert_eq!(Style::default(), Style::Illustrated);
        for i in ICONS {
            assert_eq!(i.svg(Style::default(), 32), i.compact);
            assert_eq!(i.svg(Style::default(), 33), i.illustrated);
            assert_eq!(i.svg(Style::Outline, 16), i.outline);
            assert_eq!(i.svg(Style::Outline, 128), i.outline);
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
            let item = icon(key).unwrap();
            let reference = icon(other).unwrap();
            assert_eq!(item.group, group);
            assert_ne!(item.illustrated, reference.illustrated);
            assert_ne!(item.compact, reference.compact);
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
        assert_eq!(icon("system-gamecube").unwrap().group, "system");
        assert_eq!(icon("gamecube").unwrap().group, "disc");
        assert_eq!(icon("file").unwrap().group, "file");
        assert_eq!(icon("system-platform").unwrap().group, "system");
    }

    #[test]
    fn leaves_identity_to_the_consumer() {
        for key in ["", "unknown", "NES", "file.zip", "custom:nes", "bin"] {
            assert!(icon(key).is_none());
        }
        assert_eq!(FALLBACK.key, "floppy");
        assert_eq!(icon("archive").unwrap().group, "archive");
        assert_eq!(icon("disc").unwrap().group, "disc");
    }
}
