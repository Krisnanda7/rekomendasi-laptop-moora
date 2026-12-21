import type { Alternative, Criterion, PresetKey, ScenarioPreset } from '../types/moora';

export const SCENARIO_KEYS: PresetKey[] = ['S0', 'S1', 'S2', 'S3', 'S4'];

export const PRESETS: Record<PresetKey, ScenarioPreset> = {
  S0: { key: 'S0', label: 'S0 Default', weights: [0.20, 0.20, 0.20, 0.20, 0.10, 0.10] },
  S1: { key: 'S1', label: 'S1 Baterai', weights: [0.15, 0.15, 0.15, 0.15, 0.30, 0.10] },
  S2: { key: 'S2', label: 'S2 Harga', weights: [0.35, 0.15, 0.15, 0.15, 0.10, 0.10] },
  S3: { key: 'S3', label: 'S3 Prosesor', weights: [0.15, 0.35, 0.15, 0.15, 0.10, 0.10] },
  S4: { key: 'S4', label: 'S4 RAM', weights: [0.15, 0.15, 0.35, 0.15, 0.10, 0.10] },
};

export const DEFAULT_CRITERIA: Criterion[] = [
  { code: 'C1', name: 'Harga', unit: 'Rp jt', type: 'Cost', weight: 0.20 },
  { code: 'C2', name: 'Prosesor CPU Mark', unit: 'Skor', type: 'Benefit', weight: 0.20 },
  { code: 'C3', name: 'Kapasitas RAM GB', unit: 'GB', type: 'Benefit', weight: 0.20 },
  { code: 'C4', name: 'Kapasitas SSD GB', unit: 'GB', type: 'Benefit', weight: 0.20 },
  { code: 'C5', name: 'Kapasitas Baterai Wh', unit: 'Wh', type: 'Benefit', weight: 0.10 },
  { code: 'C6', name: 'Berat kg', unit: 'kg', type: 'Cost', weight: 0.10 },
];

export const DEFAULT_ALTERNATIVES: Alternative[] = [
  { id: 'alt-1', code: 'A1', name: 'ASUS Vivobook 14 A1405VA', values: [13.999, 16708, 16, 512, 42, 1.60] },
  { id: 'alt-2', code: 'A2', name: 'Lenovo IdeaPad Slim 3 14IRH10', values: [13.999, 16708, 16, 512, 50, 1.39] },
  { id: 'alt-3', code: 'A3', name: 'HP 14-ep1155TU', values: [10.950, 14812, 16, 512, 41, 1.40] },
  { id: 'alt-4', code: 'A4', name: 'Advan Workplus', values: [7.099, 18017, 16, 512, 58, 1.40] },
  { id: 'alt-5', code: 'A5', name: 'Axioo Hype R5 OLED', values: [11.499, 12376, 24, 512, 60, 0.94] },
];

export function cloneCriteria(items: Criterion[]): Criterion[] {
  return items.map((c) => ({ ...c }));
}

export function cloneAlternatives(items: Alternative[]): Alternative[] {
  return items.map((a) => ({ ...a, values: [...a.values] }));
}

export const MATRIX_COLUMN_HEADERS: { label: string; step: string; decimals: number | null }[] = [
  { label: 'C1 Harga (Rp jt)', step: '0.001', decimals: 3 },
  { label: 'C2 CPU Mark', step: '1', decimals: null },
  { label: 'C3 RAM (GB)', step: '1', decimals: null },
  { label: 'C4 SSD (GB)', step: '1', decimals: null },
  { label: 'C5 Baterai (Wh)', step: '1', decimals: null },
  { label: 'C6 Berat (kg)', step: '0.01', decimals: 2 },
];
