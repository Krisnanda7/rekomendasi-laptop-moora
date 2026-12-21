import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { MATRIX_COLUMN_HEADERS } from '../data/defaults';
import type { Alternative, Criterion } from '../types/moora';
import { formatMatrixValue } from '../utils/moora';

interface MatrixSectionProps {
  criteria: Criterion[];
  alternatives: Alternative[];
  isMatrixValid: boolean;
  onAddAlternative: () => void;
  onDeleteAlternative: (id: string) => void;
  onNameChange: (id: string, name: string) => void;
  onValueChange: (id: string, colIdx: number, value: number) => void;
}

export function MatrixSection({
  criteria,
  alternatives,
  isMatrixValid,
  onAddAlternative,
  onDeleteAlternative,
  onNameChange,
  onValueChange,
}: MatrixSectionProps) {
  const [focusedCell, setFocusedCell] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setDrafts((prev) => {
      const next: Record<string, string> = {};
      for (const alt of alternatives) {
        alt.values.forEach((v, cIdx) => {
          const cellKey = `${alt.id}:${cIdx}`;
          if (cellKey === focusedCell && cellKey in prev) {
            next[cellKey] = prev[cellKey];
          } else {
            next[cellKey] = formatMatrixValue(v, cIdx);
          }
        });
      }
      return next;
    });
  }, [alternatives, focusedCell]);

  const handleCellChange = (altId: string, cIdx: number, raw: string) => {
    const cellKey = `${altId}:${cIdx}`;
    setDrafts((prev) => ({ ...prev, [cellKey]: raw }));
    const parsed = raw.trim() === '' ? NaN : parseFloat(raw);
    onValueChange(altId, cIdx, parsed);
  };

  const handleCellBlur = (alt: Alternative, cIdx: number) => {
    const cellKey = `${alt.id}:${cIdx}`;
    setFocusedCell(null);
    setDrafts((prev) => ({
      ...prev,
      [cellKey]: formatMatrixValue(alt.values[cIdx], cIdx),
    }));
  };

  return (
    <section
      aria-labelledby="sec-matriks-title"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
        <div>
          <h2
            id="sec-matriks-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            2. Matriks Keputusan Alternatif
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Nilai mentah Xᵢⱼ per kandidat laptop. Nilai nol atau negatif akan ditandai tidak valid.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddAlternative}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap shrink-0 border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change cursor-pointer"
        >
          <Plus
            className="w-[17px] h-[17px] text-light-on-surface-variant shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Tambah Alternatif</span>
        </button>
      </div>

      <div className="mt-gutter-lg overflow-x-auto rounded border border-light-outline-variant">
        <table className="w-full border-collapse text-left min-w-[820px]">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant w-16"
              >
                Kode
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant min-w-[220px]"
              >
                Alternatif Laptop
              </th>
              {MATRIX_COLUMN_HEADERS.map((col) => (
                <th
                  key={col.label}
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
              <th
                scope="col"
                className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-center w-12"
              >
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {alternatives.map((alt) => (
              <tr
                key={alt.id}
                className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
              >
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant">
                  {alt.code}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <input
                    type="text"
                    value={alt.name}
                    onChange={(e) => onNameChange(alt.id, e.target.value)}
                    onBlur={(e) => {
                      if (!e.target.value.trim()) {
                        onNameChange(alt.id, `Alternatif ${alt.code}`);
                      }
                    }}
                    aria-label={`Nama alternatif ${alt.code}`}
                    className="w-full font-body text-body-md font-medium rounded-sm px-gutter-sm py-gutter-xs border border-transparent hover:border-light-outline-variant focus:border-light-primary bg-transparent focus:bg-light-surface-container-lowest text-light-on-surface focus:outline-none"
                  />
                </td>
                {alt.values.map((v, cIdx) => {
                  const cellKey = `${alt.id}:${cIdx}`;
                  const isBad = !Number.isFinite(v) || v <= 0;
                  const meta = MATRIX_COLUMN_HEADERS[cIdx];
                  return (
                    <td key={cellKey} className="px-gutter-sm py-gutter-sm text-right align-top">
                      <div className="flex flex-col items-end">
                        <input
                          type="number"
                          step={meta?.step ?? '1'}
                          value={drafts[cellKey] ?? formatMatrixValue(v, cIdx)}
                          onFocus={() => setFocusedCell(cellKey)}
                          onBlur={() => handleCellBlur(alt, cIdx)}
                          onChange={(e) => handleCellChange(alt.id, cIdx, e.target.value)}
                          aria-label={`${alt.name} ${criteria[cIdx]?.name ?? ''}`}
                          aria-invalid={isBad}
                          className={`w-24 text-right font-mono text-mono-md tabular-nums rounded-sm px-gutter-sm py-gutter-xs border focus:outline-none focus:ring-1 focus:ring-light-primary ${
                            isBad
                              ? 'border-light-error bg-light-error-container/30 text-light-error'
                              : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                          }`}
                        />
                        {isBad && (
                          <span className="font-body text-body-sm text-light-error mt-gutter-xs whitespace-nowrap">
                            Nilai &gt; 0
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
                <td className="px-gutter-sm py-gutter-sm text-center">
                  <button
                    type="button"
                    onClick={() => onDeleteAlternative(alt.id)}
                    disabled={alternatives.length <= 2}
                    aria-label={`Hapus ${alt.name}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
                  >
                    <Trash2 className="w-[17px] h-[17px]" strokeWidth={2} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isMatrixValid && (
        <p className="mt-gutter-sm font-body text-body-sm text-light-error" role="alert">
          Terdapat sel dengan nilai ≤ 0 atau kosong. Perbaiki nilai matriks sebelum menghitung ulang.
        </p>
      )}
    </section>
  );
}
