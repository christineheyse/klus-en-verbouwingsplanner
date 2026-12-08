import type { Material } from '../types';

export const UNITS = ['m²', 'm', 'liters', 'kg', 'stuks', 'rollen', 'emmers', 'kits', 'stellen'];

const WHOLE_UNITS = ['stuks', 'rollen', 'emmers', 'kits', 'stellen'];

export interface Measurements {
  length: number;
  width: number;
  height: number;
}

export const num = (v: number | ''): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;

export function floorArea(m: Measurements): number {
  return m.length * m.width;
}

export function wallArea(m: Measurements): number {
  return m.height > 0 ? 2 * (m.length + m.width) * m.height : 0;
}

export function roomPerimeter(m: Measurements): number {
  return 2 * (m.length + m.width);
}

export function computeQty(mat: Material, m: Measurements): number {
  if (mat.perM2 === null) return mat.fixedQty;
  const area = mat.useWall ? wallArea(m) : floorArea(m);
  return mat.perM2 * area;
}

export function formatQty(qty: number, unit: string): string {
  if (qty <= 0) return '0';
  if (WHOLE_UNITS.includes(unit)) return String(Math.ceil(qty));
  return String(Math.round(qty * 100) / 100);
}
