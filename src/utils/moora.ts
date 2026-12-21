import {
  DEFAULT_ALTERNATIVES,
  DEFAULT_CRITERIA,
  MATRIX_COLUMN_HEADERS,
  cloneAlternatives,
  cloneCriteria,
} from '../data/defaults';
import type {
  ActiveScenario,
  Alternative,
  Criterion,
  MooraResult,
  MooraScore,
  PersistedMooraState,
} from '../types/moora';

const STORAGE_KEY = 'spk_moora_laptop_state_v1';

export function computeMoora(
  alts: Alternative[],
  crit: Criterion[],
  weightsOverride?: number[]
): MooraResult {
  const weights = weightsOverride ?? crit.map((c) => c.weight);
  const m = alts.length;
  const n = crit.length;

  const sumSq = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < m; i++) {
      const v = alts[i].values[j];
      const safe = Number.isFinite(v) ? v : 0;
      sumSq[j] += safe * safe;
    }
  }

  const denom = sumSq.map((s) => Math.sqrt(s));

  const norm = alts.map((a) =>
    a.values.map((v, j) => (denom[j] > 0 && Number.isFinite(v) ? v / denom[j] : 0))
  );

  const weighted = norm.map((row) =>
    row.map((r, j) => r * (Number.isFinite(weights[j]) ? weights[j] : 0))
  );

  const scores: MooraScore[] = alts.map((a, i) => {
    let benefit = 0;
    let cost = 0;
    for (let j = 0; j < n; j++) {
      if (crit[j].type === 'Benefit') {
        benefit += weighted[i][j];
      } else {
        cost += weighted[i][j];
      }
    }
    return {
      id: a.id,
      code: a.code,
      name: a.name,
      benefit,
      cost,
      yi: benefit - cost,
      normRow: norm[i],
      weightedRow: weighted[i],
    };
  });

  const ranked = [...scores].sort((a, b) => b.yi - a.yi);

  return { sumSq, denom, scores, ranked };
}

export function validateWeights(criteria: Criterion[]): {
  sum: number;
  hasInvalid: boolean;
  isValid: boolean;
} {
  let sum = 0;
  let hasInvalid = false;

  for (const c of criteria) {
    if (!Number.isFinite(c.weight) || c.weight <= 0) {
      hasInvalid = true;
    } else {
      sum += c.weight;
    }
  }

  const isSumValid = Math.abs(sum - 1.0) < 0.001;
  return {
    sum,
    hasInvalid,
    isValid: isSumValid && !hasInvalid,
  };
}

export function validateMatrix(alternatives: Alternative[]): boolean {
  if (alternatives.length < 2) return false;
  for (const a of alternatives) {
    for (const v of a.values) {
      if (!Number.isFinite(v) || v <= 0) {
        return false;
      }
    }
  }
  return true;
}

export function formatMatrixValue(value: number, colIdx: number): string {
  if (!Number.isFinite(value)) return '';
  const decimals = MATRIX_COLUMN_HEADERS[colIdx]?.decimals;
  if (decimals !== null && decimals !== undefined) {
    return value.toFixed(decimals);
  }
  return String(value);
}

export function getNextAlternativeCode(alternatives: Alternative[]): string {
  let maxNum = 0;
  for (const a of alternatives) {
    const match = /^A(\d+)$/i.exec(a.code.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `A${maxNum + 1}`;
}

export function buildRankingCsv(result: MooraResult): string {
  const header = 'Peringkat,Kode,Alternatif,Benefit,Cost,Nilai_yi';
  const rows = result.ranked.map((r, i) => {
    const escapedName = r.name.replace(/"/g, '""');
    return `${i + 1},${r.code},"${escapedName}",${r.benefit.toFixed(4)},${r.cost.toFixed(4)},${r.yi.toFixed(4)}`;
  });
  return [header, ...rows].join('\n');
}

export function loadPersistedState(): PersistedMooraState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        criteria: cloneCriteria(DEFAULT_CRITERIA),
        alternatives: cloneAlternatives(DEFAULT_ALTERNATIVES),
        activePreset: 'S0',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedMooraState>;
    if (
      !Array.isArray(parsed.criteria) ||
      parsed.criteria.length !== DEFAULT_CRITERIA.length ||
      !Array.isArray(parsed.alternatives) ||
      parsed.alternatives.length < 2
    ) {
      throw new Error('Invalid persisted shape');
    }

    const validPresets: ActiveScenario[] = ['S0', 'S1', 'S2', 'S3', 'S4', 'Custom'];
    const activePreset: ActiveScenario =
      parsed.activePreset && validPresets.includes(parsed.activePreset)
        ? parsed.activePreset
        : 'S0';

    const criteria: Criterion[] = parsed.criteria.map((c, idx) => ({
      code: DEFAULT_CRITERIA[idx].code,
      name: typeof c.name === 'string' && c.name.trim() ? c.name : DEFAULT_CRITERIA[idx].name,
      unit: DEFAULT_CRITERIA[idx].unit,
      type: c.type === 'Benefit' || c.type === 'Cost' ? c.type : DEFAULT_CRITERIA[idx].type,
      weight: typeof c.weight === 'number' ? c.weight : DEFAULT_CRITERIA[idx].weight,
    }));

    const alternatives: Alternative[] = parsed.alternatives.map((a, idx) => ({
      id: typeof a.id === 'string' && a.id ? a.id : `alt-loaded-${idx + 1}`,
      code: typeof a.code === 'string' && a.code.trim() ? a.code : `A${idx + 1}`,
      name: typeof a.name === 'string' ? a.name : `Laptop Kandidat ${idx + 1}`,
      values:
        Array.isArray(a.values) && a.values.length === DEFAULT_CRITERIA.length
          ? a.values.map((v) => (typeof v === 'number' ? v : NaN))
          : [...DEFAULT_ALTERNATIVES[0].values],
    }));

    return { criteria, alternatives, activePreset };
  } catch {
    return {
      criteria: cloneCriteria(DEFAULT_CRITERIA),
      alternatives: cloneAlternatives(DEFAULT_ALTERNATIVES),
      activePreset: 'S0',
    };
  }
}

export function savePersistedState(state: PersistedMooraState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors silently
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
}
