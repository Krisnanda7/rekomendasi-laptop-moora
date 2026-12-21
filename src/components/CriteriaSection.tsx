import { useEffect, useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2 } from 'lucide-react';
import type { Criterion } from '../types/moora';

interface CriteriaSectionProps {
  criteria: Criterion[];
  weightSum: number;
  isWeightsValid: boolean;
  canCalculate: boolean;
  onWeightChange: (index: number, value: number) => void;
  onCalculate: () => void;
}

export function CriteriaSection({
  criteria,
  weightSum,
  isWeightsValid,
  canCalculate,
  onWeightChange,
  onCalculate,
}: CriteriaSectionProps) {
  const [drafts, setDrafts] = useState<string[]>(() =>
    criteria.map((c) => (Number.isFinite(c.weight) ? c.weight.toFixed(2) : ''))
  );
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  useEffect(() => {
    setDrafts((prev) =>
      criteria.map((c, idx) => {
        if (idx === focusedIndex) return prev[idx];
        return Number.isFinite(c.weight) ? c.weight.toFixed(2) : '';
      })
    );
  }, [criteria, focusedIndex]);

  const handleInputChange = (idx: number, raw: string) => {
    setDrafts((prev) => {
      const next = [...prev];
      next[idx] = raw;
      return next;
    });
    const parsed = raw.trim() === '' ? NaN : parseFloat(raw);
    onWeightChange(idx, parsed);
  };

  const handleBlur = (idx: number) => {
    setFocusedIndex(null);
    const val = criteria[idx].weight;
    setDrafts((prev) => {
      const next = [...prev];
      next[idx] = Number.isFinite(val) ? val.toFixed(2) : '';
      return next;
    });
  };

  return (
    <section
      aria-labelledby="sec-kriteria-title"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
        <div>
          <h2
            id="sec-kriteria-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            1. Kriteria &amp; Bobot
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Atur bobot kepentingan (Σw = 1.00) untuk 6 kriteria penilaian mahasiswa Informatika.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <span
            role="status"
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-label text-label-sm whitespace-nowrap shrink-0 ${
              isWeightsValid
                ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary/30'
                : 'bg-light-error-container text-light-on-error-container border-light-error/30'
            }`}
          >
            {isWeightsValid ? (
              <CheckCircle2 className="w-[15px] h-[15px] shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : (
              <AlertCircle className="w-[15px] h-[15px] shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span className="tabular-nums">
              Total Bobot: {weightSum.toFixed(2)} / {isWeightsValid ? 'Valid' : 'Tidak Valid'}
            </span>
          </span>

          <button
            type="button"
            onClick={onCalculate}
            disabled={!canCalculate}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 border border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
          >
            <Calculator className="w-[17px] h-[17px] shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Hitung MOORA</span>
          </button>
        </div>
      </div>

      <div className="mt-gutter-lg overflow-x-auto rounded border border-light-outline-variant">
        <table className="w-full border-collapse text-left min-w-[600px]">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant w-20"
              >
                Kode
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant"
              >
                Nama Kriteria
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant w-28"
              >
                Satuan
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant w-28"
              >
                Sifat
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right w-40"
              >
                Bobot (w)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {criteria.map((c, idx) => {
              const isBad = !Number.isFinite(c.weight) || c.weight <= 0;
              const badgeClass =
                c.type === 'Benefit'
                  ? 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                  : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant';

              return (
                <tr
                  key={c.code}
                  className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">
                    {c.code}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md font-medium text-light-on-surface">
                    {c.name}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                    {c.unit}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm border font-label text-label-sm ${badgeClass}`}
                    >
                      {c.type}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-sm text-right">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={drafts[idx] ?? ''}
                      onFocus={() => setFocusedIndex(idx)}
                      onBlur={() => handleBlur(idx)}
                      onChange={(e) => handleInputChange(idx, e.target.value)}
                      aria-label={`Bobot ${c.name}`}
                      aria-invalid={isBad}
                      className={`w-24 text-right font-mono text-mono-md tabular-nums rounded-sm px-gutter-sm py-gutter-xs border focus:outline-none focus:ring-1 focus:ring-light-primary ${
                        isBad
                          ? 'border-light-error bg-light-error-container/30 text-light-error'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                      }`}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!isWeightsValid && (
        <p className="mt-gutter-sm font-body text-body-sm text-light-error" role="alert">
          Total bobot harus sama dengan 1.00 dan setiap bobot harus lebih besar dari 0 untuk
          menghitung peringkat MOORA.
        </p>
      )}
    </section>
  );
}
