// Type-level smoke test for js/index.d.ts and js/icons.d.ts.
import {
  FALLBACK,
  FALLBACK_ARCHIVE,
  FALLBACK_DISC,
  FALLBACK_FILE,
  FALLBACK_SYSTEM,
  ICONS,
  icon,
  icons,
  scopeSvgIds,
  svg,
  type Icon,
  type IconGroup,
  type IconKey,
  type Style,
} from "../js/index.js";
import { ICON_32X, ICON_3DS, ICON_7Z, MANUAL, NES, SYSTEM_GAME_BOY } from "../js/icons.js";

const key: IconKey = "nes";
const group: IconGroup = NES.group;
const style: Style = "illustrated";
const staticIcon: Icon = icons.SYSTEM_GAME_BOY;
const resolved: Icon = icon(key) ?? FALLBACK;
const rowSvg: string = resolved.svg(style, 20);
const scoped: string = scopeSvgIds(rowSvg, "row-1");
const directSvg: string = svg(SYSTEM_GAME_BOY, "outline", 24, FALLBACK_SYSTEM);
const total: number = ICONS.length;

void [
  group,
  staticIcon,
  scoped,
  directSvg,
  total,
  ICON_32X,
  ICON_3DS,
  ICON_7Z,
  MANUAL,
  FALLBACK_ARCHIVE,
  FALLBACK_DISC,
  FALLBACK_FILE,
];
