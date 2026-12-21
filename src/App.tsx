import { useEffect, useMemo, useRef, useState } from 'react';
import { AuditSection } from './components/AuditSection';
import { CriteriaSection } from './components/CriteriaSection';
import { CsvModal } from './components/CsvModal';
import { Header } from './components/Header';
import { MatrixSection } from './components/MatrixSection';
import { RankingSection } from './components/RankingSection';
import {
  DEFAULT_ALTERNATIVES,
  DEFAULT_CRITERIA,
  PRESETS,
  cloneAlternatives,
  cloneCriteria,
} from './data/defaults';
import type { ActiveScenario, Alternative, Criterion, MooraResult, PresetKey } from './types/moora';
import {
  buildRankingCsv,
  clearPersistedState,
  computeMoora,
  getNextAlternativeCode,
  loadPersistedState,
  savePersistedState,
  validateMatrix,
  validateWeights,
} from './utils/moora';

export default function App() {
  const initialStateRef = useRef<ReturnType<typeof loadPersistedState> | null>(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = loadPersistedState();
  }

  const [criteria, setCriteria] = useState<Criterion[]>(() => initialStateRef.current!.criteria);
  const [alternatives, setAlternatives] = useState<Alternative[]>(
    () => initialStateRef.current!.alternatives
  );
  const [activePreset, setActivePreset] = useState<ActiveScenario>(
    () => initialStateRef.current!.activePreset
  );

  const [lastResult, setLastResult] = useState<MooraResult | null>(() => {
    const init = initialStateRef.current!;
    const wValid = validateWeights(init.criteria).isValid;
    const mValid = validateMatrix(init.alternatives);
    return wValid && mValid ? computeMoora(init.alternatives, init.criteria) : null;
  });

  const [csvModalOpen, setCsvModalOpen] = useState(false);

  const weightStatus = useMemo(() => validateWeights(criteria), [criteria]);
  const isMatrixValid = useMemo(() => validateMatrix(alternatives), [alternatives]);
  const canCalculate = weightStatus.isValid && isMatrixValid;

  useEffect(() => {
    savePersistedState({ criteria, alternatives, activePreset });
  }, [criteria, alternatives, activePreset]);

  const handleSelectPreset = (key: PresetKey) => {
    const nextCriteria = criteria.map((c, idx) => ({
      ...c,
      weight: PRESETS[key].weights[idx],
    }));
    setCriteria(nextCriteria);
    setActivePreset(key);

    if (validateWeights(nextCriteria).isValid && validateMatrix(alternatives)) {
      setLastResult(computeMoora(alternatives, nextCriteria));
    }
  };

  const handleWeightChange = (index: number, value: number) => {
    setCriteria((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, weight: value } : c))
    );
    setActivePreset('Custom');
  };

  const handleCalculate = () => {
    if (!canCalculate) return;
    setLastResult(computeMoora(alternatives, criteria));
  };

  const handleAddAlternative = () => {
    const nextCode = getNextAlternativeCode(alternatives);
    const nextNum = nextCode.slice(1);
    const newAlt: Alternative = {
      id: `alt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: nextCode,
      name: `Laptop Kandidat ${nextNum}`,
      values: [11.500, 15000, 16, 512, 50, 1.40],
    };
    const nextAlts = [...alternatives, newAlt];
    setAlternatives(nextAlts);

    if (weightStatus.isValid && validateMatrix(nextAlts)) {
      setLastResult(computeMoora(nextAlts, criteria));
    }
  };

  const handleDeleteAlternative = (id: string) => {
    if (alternatives.length <= 2) return;
    const nextAlts = alternatives.filter((a) => a.id !== id);
    setAlternatives(nextAlts);

    if (weightStatus.isValid && validateMatrix(nextAlts)) {
      setLastResult(computeMoora(nextAlts, criteria));
    }
  };

  const handleNameChange = (id: string, name: string) => {
    setAlternatives((prev) => prev.map((a) => (a.id === id ? { ...a, name } : a)));
    setLastResult((prev) => {
      if (!prev) return prev;
      const resolved = name || 'Alternatif';
      return {
        ...prev,
        scores: prev.scores.map((s) => (s.id === id ? { ...s, name: resolved } : s)),
        ranked: prev.ranked.map((s) => (s.id === id ? { ...s, name: resolved } : s)),
      };
    });
  };

  const handleValueChange = (id: string, colIdx: number, value: number) => {
    setAlternatives((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextValues = [...a.values];
        nextValues[colIdx] = value;
        return { ...a, values: nextValues };
      })
    );
  };

  const handleReset = () => {
    clearPersistedState();
    const freshCriteria = cloneCriteria(DEFAULT_CRITERIA);
    const freshAlternatives = cloneAlternatives(DEFAULT_ALTERNATIVES);
    setCriteria(freshCriteria);
    setAlternatives(freshAlternatives);
    setActivePreset('S0');
    setLastResult(computeMoora(freshAlternatives, freshCriteria));
  };

  const csvText = useMemo(() => {
    return lastResult ? buildRankingCsv(lastResult) : '';
  }, [lastResult]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
        onExportCsv={() => {
          if (lastResult) setCsvModalOpen(true);
        }}
        canExport={Boolean(lastResult)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        <CriteriaSection
          criteria={criteria}
          weightSum={weightStatus.sum}
          isWeightsValid={weightStatus.isValid}
          canCalculate={canCalculate}
          onWeightChange={handleWeightChange}
          onCalculate={handleCalculate}
        />

        <MatrixSection
          criteria={criteria}
          alternatives={alternatives}
          isMatrixValid={isMatrixValid}
          onAddAlternative={handleAddAlternative}
          onDeleteAlternative={handleDeleteAlternative}
          onNameChange={handleNameChange}
          onValueChange={handleValueChange}
        />

        <RankingSection result={lastResult} activeScenario={activePreset} />

        <AuditSection
          criteria={criteria}
          alternatives={alternatives}
          result={lastResult}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
        />
      </main>

      <CsvModal
        open={csvModalOpen}
        csvText={csvText}
        onClose={() => setCsvModalOpen(false)}
      />
    </div>
  );
}
