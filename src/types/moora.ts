export type CriterionType = 'Benefit' | 'Cost';

export type PresetKey = 'S0' | 'S1' | 'S2' | 'S3' | 'S4';

export type ActiveScenario = PresetKey | 'Custom';

export interface Criterion {
  code: string;
  name: string;
  unit: string;
  type: CriterionType;
  weight: number;
}

export interface Alternative {
  id: string;
  code: string;
  name: string;
  values: number[];
}

export interface ScenarioPreset {
  key: PresetKey;
  label: string;
  weights: number[];
}

export interface MooraScore {
  id: string;
  code: string;
  name: string;
  benefit: number;
  cost: number;
  yi: number;
  normRow: number[];
  weightedRow: number[];
}

export interface MooraResult {
  sumSq: number[];
  denom: number[];
  scores: MooraScore[];
  ranked: MooraScore[];
}

export interface PersistedMooraState {
  criteria: Criterion[];
  alternatives: Alternative[];
  activePreset: ActiveScenario;
}
