import unittest

from retro_media import (
    FALLBACK,
    FALLBACK_ARCHIVE,
    FALLBACK_DISC,
    FALLBACK_FILE,
    FALLBACK_SYSTEM,
    ICONS,
    Style,
    icon,
    icons,
    scope_svg_ids,
)


class RetroMediaTests(unittest.TestCase):
    def test_catalog_and_fallbacks(self) -> None:
        self.assertEqual(len(ICONS), 216)
        self.assertEqual(FALLBACK.key, "floppy")
        self.assertEqual(FALLBACK_SYSTEM.key, "system-platform")
        self.assertEqual(FALLBACK_FILE.key, "file")
        self.assertEqual(FALLBACK_ARCHIVE.key, "archive")
        self.assertEqual(FALLBACK_DISC.key, "disc")
        self.assertIs(icon("nes"), icons.NES)
        self.assertIs(icon("32x"), icons.ICON_32X)
        self.assertIs(icon("3ds"), icons.ICON_3DS)
        self.assertIs(icon("7z"), icons.ICON_7Z)
        self.assertIs(icon("manual"), icons.MANUAL)
        self.assertIsNone(icon("unknown-key"))

    def test_svg_selection(self) -> None:
        nes = icons.NES
        self.assertTrue(nes.illustrated.startswith("<svg "))
        self.assertTrue(nes.compact.startswith("<svg "))
        self.assertIn("currentColor", nes.outline)
        self.assertEqual(nes.svg(Style.ILLUSTRATED, 20), nes.compact)
        self.assertEqual(nes.svg(Style.ILLUSTRATED, 32), nes.compact)
        self.assertEqual(nes.svg(Style.ILLUSTRATED, 33), nes.illustrated)
        self.assertEqual(nes.svg(Style.OUTLINE, 20), nes.outline)
        self.assertEqual(nes.svg("compact", 128), nes.compact)

    def test_scope_svg_ids(self) -> None:
        scoped = scope_svg_ids(icons.NES.illustrated, "slot-a")
        self.assertIn('id="slot-a-r0"', scoped)
        self.assertIn("url(#slot-a-r0)", scoped)
        self.assertNotIn('id="r0"', scoped)
        self.assertNotIn("url(#r0)", scoped)


if __name__ == "__main__":
    unittest.main()
