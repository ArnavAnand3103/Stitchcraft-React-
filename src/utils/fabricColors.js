export const PRESET_FABRIC_COLORS = [
  { name: "Pure White", hex: "#FAFAFA" },
  { name: "Ivory", hex: "#F5F0E6" },
  { name: "Cream", hex: "#F3E5AB" },
  { name: "Beige", hex: "#D6C5A9" },
  { name: "Champagne Gold", hex: "#B89A68" },
  { name: "Mustard", hex: "#C8962E" },
  { name: "Crimson Red", hex: "#B22222" },
  { name: "Maroon", hex: "#6E1D2A" },
  { name: "Burgundy", hex: "#5C1625" },
  { name: "Dusty Rose", hex: "#C48A8A" },
  { name: "Sky Blue", hex: "#6CA6CD" },
  { name: "Royal Blue", hex: "#234B9A" },
  { name: "Midnight Blue", hex: "#1B2A4A" },
  { name: "Navy Blue", hex: "#1B263B" },
  { name: "Emerald", hex: "#1D6F42" },
  { name: "Olive Green", hex: "#5B6D3B" },
  { name: "Charcoal", hex: "#363638" },
  { name: "Silver", hex: "#B8BDC2" },
  { name: "Jet Black", hex: "#1C1917" },
  { name: "Black", hex: "#1C1917" },
];

const COLOR_HEX_MAP = Object.fromEntries(
  PRESET_FABRIC_COLORS.map((c) => [c.name.toLowerCase(), c.hex])
);

const EXTRA_COLOR_MAP = {
  white: "#FAFAFA",
  red: "#C62828",
  blue: "#2563EB",
  green: "#2E7D32",
  gold: "#C8A45D",
  yellow: "#EAB308",
  pink: "#EC4899",
  purple: "#7E22CE",
  brown: "#6D4C41",
  grey: "#71717A",
  gray: "#71717A",
  orange: "#EA580C",
  teal: "#0F766E",
  indigo: "#3730A3",
  peach: "#FDBA74",
  lavender: "#C4B5FD",
  wine: "#722F37",
  khaki: "#C3B091",
};

/**
 * Resolves a color name or hex code to a safe CSS hex/color string for swatches.
 */
export function getColorSwatchHex(colorName) {
  if (!colorName) return "#B89A68";
  const cleaned = String(colorName).trim();
  const hexMatch = cleaned.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
  if (hexMatch) return hexMatch[0];

  const lower = cleaned.toLowerCase();
  if (COLOR_HEX_MAP[lower]) return COLOR_HEX_MAP[lower];
  if (EXTRA_COLOR_MAP[lower]) return EXTRA_COLOR_MAP[lower];

  for (const [key, hex] of Object.entries({ ...COLOR_HEX_MAP, ...EXTRA_COLOR_MAP })) {
    if (lower.includes(key)) return hex;
  }
  return "#B89A68";
}

/**
 * Returns the list of chosen color names for a FabricSelection document.
 */
export function getSelectionColors(selection, fabric) {
  if (Array.isArray(selection?.selectedColors) && selection.selectedColors.length > 0) {
    return selection.selectedColors.filter(Boolean);
  }
  if (selection?.selectedColor) {
    return String(selection.selectedColor)
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  if (fabric?.color) {
    return [fabric.color];
  }
  return ["Standard"];
}
