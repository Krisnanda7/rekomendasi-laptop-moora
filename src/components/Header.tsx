import { BarChart3, RotateCcw, Table2 } from 'lucide-react';
import { PRESETS, SCENARIO_KEYS } from '../data/defaults';
import type { ActiveScenario, PresetKey } from '../types/moora';

interface HeaderProps {
  activePreset: ActiveScenario;
  onSelectPreset: (preset: PresetKey) => void;
  onReset: () => void;
  onExportCsv: () => void;
  canExport: boolean;
}

export function Header({
  activePreset,
  onSelectPreset,
  onReset,
  onExportCsv,
  canExport,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <div className="flex items-center gap-gutter-sm">
            <BarChart3
              className="w-[22px] h-[22px] text-light-primary shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              SPK Pemilihan Laptop — Metode MOORA
            </h1>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Acuan data Desember 2026 · RAM ≥ 16 GB, SSD ≥ 512 GB, Harga ≤ Rp14,0 jt
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <div
            className="flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant"
            role="group"
            aria-label="Preset Bobot Sensitivitas"
          >
            {SCENARIO_KEYS.map((key) => {
              const isSelected = activePreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectPreset(key)}
                  aria-pressed={isSelected}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {PRESETS[key].label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap shrink-0 border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change cursor-pointer"
            >
              <RotateCcw
                className="w-4 h-4 text-light-on-surface-variant shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Reset Data</span>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={!canExport}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg whitespace-nowrap shrink-0 border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
            >
              <Table2
                className="w-4 h-4 text-light-on-surface-variant shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
