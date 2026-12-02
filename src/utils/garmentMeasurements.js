export const GARMENT_TYPES = [
  "Shirt",
  "T-Shirt",
  "Trouser",
  "Jeans",
  "Kurta",
  "Suit",
  "Dress",
  "Other",
];

export const ALL_MEASUREMENT_FIELDS = [
  { key: "chest", label: "Chest", placeholder: "e.g. 96" },
  { key: "waist", label: "Waist", placeholder: "e.g. 82" },
  { key: "hip", label: "Hip", placeholder: "e.g. 98" },
  { key: "shoulder", label: "Shoulder", placeholder: "e.g. 45" },
  { key: "neck", label: "Neck", placeholder: "e.g. 39" },
  { key: "sleeveLength", label: "Sleeve Length", placeholder: "e.g. 62" },
  { key: "armLength", label: "Arm Length", placeholder: "e.g. 58" },
  { key: "shirtLength", label: "Shirt Length", placeholder: "e.g. 74" },
  { key: "trouserLength", label: "Trouser Length", placeholder: "e.g. 102" },
  { key: "inseam", label: "Inseam", placeholder: "e.g. 78" },
];

const FIELD_MAP = Object.fromEntries(
  ALL_MEASUREMENT_FIELDS.map((field) => [field.key, field])
);

const GARMENT_FIELD_CONFIG = {
  Shirt: [
    { key: "chest" },
    { key: "waist" },
    { key: "shoulder" },
    { key: "neck" },
    { key: "sleeveLength" },
    { key: "armLength" },
    { key: "shirtLength", label: "Shirt Length" },
  ],
  "T-Shirt": [
    { key: "chest" },
    { key: "waist" },
    { key: "shoulder" },
    { key: "neck" },
    { key: "sleeveLength" },
    { key: "shirtLength", label: "T-Shirt Length" },
  ],
  Trouser: [
    { key: "waist" },
    { key: "hip" },
    { key: "trouserLength", label: "Trouser Length" },
    { key: "inseam" },
  ],
  Jeans: [
    { key: "waist" },
    { key: "hip" },
    { key: "trouserLength", label: "Jeans Length" },
    { key: "inseam" },
  ],
  Kurta: [
    { key: "chest" },
    { key: "waist" },
    { key: "hip" },
    { key: "shoulder" },
    { key: "neck" },
    { key: "sleeveLength" },
    { key: "shirtLength", label: "Kurta Length" },
  ],
  Suit: [
    { key: "chest" },
    { key: "waist" },
    { key: "hip" },
    { key: "shoulder" },
    { key: "neck" },
    { key: "sleeveLength" },
    { key: "shirtLength", label: "Coat Length" },
    { key: "trouserLength", label: "Trouser Length" },
    { key: "inseam" },
  ],
  Dress: [
    { key: "chest", label: "Bust / Chest" },
    { key: "waist" },
    { key: "hip" },
    { key: "shoulder" },
    { key: "sleeveLength" },
    { key: "shirtLength", label: "Dress Length" },
  ],
  Other: ALL_MEASUREMENT_FIELDS.map(({ key }) => ({ key })),
};

/**
 * Returns the ordered measurement fields applicable to a garment type.
 * Uses existing schema keys while tailoring labels (e.g. Jeans Length, Kurta Length).
 */
export function getFieldsForGarment(garmentType) {
  if (!garmentType) return [];
  const entries = GARMENT_FIELD_CONFIG[garmentType] || GARMENT_FIELD_CONFIG.Other;
  return entries.map(({ key, label, placeholder }) => {
    const base = FIELD_MAP[key];
    return {
      key,
      label: label || base.label,
      placeholder: placeholder || base.placeholder,
    };
  });
}

/**
 * Returns fields with values for viewing/display, preserving any extra non-null
 * fields on legacy records while applying garment-specific labels.
 */
export function getDisplayFieldsForMeasurement(measurement) {
  if (!measurement) return [];
  const configured = getFieldsForGarment(measurement.garmentType);
  const seenKeys = new Set(configured.map((f) => f.key));
  const extraNonEmpty = ALL_MEASUREMENT_FIELDS.filter(
    (f) =>
      !seenKeys.has(f.key) &&
      measurement[f.key] !== null &&
      measurement[f.key] !== undefined &&
      measurement[f.key] !== ""
  );

  return [...configured, ...extraNonEmpty].map((f) => ({
    key: f.key,
    label: f.label,
    value: measurement[f.key],
  }));
}
