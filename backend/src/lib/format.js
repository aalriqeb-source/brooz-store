import { randomUUID } from 'node:crypto';

/** PostgreSQL numeric -> JSON number. */
export const toNumber = (value) => (value === null || value === undefined ? 0 : Number(value));

/** PostgreSQL timestamptz -> ISO 8601 string. */
export const iso = (value) => {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
};

// Half-up rounding at 2 decimals (avoids binary float drift such as 8.825 -> 8.82).
export const round2 = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round((number + Math.sign(number) * 1e-9) * 100) / 100;
};

/** Build a URL-safe slug; falls back to a random suffix for non-Latin names. */
export function slugify(value) {
  const slug = String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `item-${randomUUID().slice(0, 8)}`;
}

export function parsePositiveInt(value, fallback = null) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
