import { useMemo, useRef, useState } from 'react';
import { PRESETS, SCENARIO_KEYS } from '../data/defaults';
import type {
  ActiveScenario,
  Alternative,
  Criterion,
  MooraResult,
  PresetKey,
} from '../types/moora';
import { computeMoora } from '../utils/moora';

type AuditTabId = 'penyebut' | 'normalisasi' | 'terbobot';

const AUDIT_TABS: { id: AuditTabId; label: string }[] = [
  { id: 'penyebut', label: 'Penyebut √(Σx²)' },
  { id: 'normalisasi', label: 'Matriks Normalisasi (R)' },
  { id: 'terbobot', label: 'Matriks Terbobot' },
];

const BAR_PALETTE = ['#006C4E', '#0F172A', '#475569', '#64748B', '#94A3B8', '#334155'];

interface HoveredBar {
  scenario: PresetKey;
  code: string;
  name: string;
  yi: number;
  x: number;
  y: number;
}

interface AuditSectionProps {
  criteria: Criterion[];
  alternatives: Alternative[];
  result: MooraResult | null;
  activePreset: ActiveScenario;
  onSelectPreset: (preset: PresetKey) => void;
}

export function AuditSection({
  criteria,
  alternatives,
  result,
  activePreset,
  onSelectPreset,
}: AuditSectionProps) {
  const [activeTab, setActiveTab] = useState<AuditTabId>('penyebut');
  const [hoveredBar, setHoveredBar] = useState<HoveredBar | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const scenarioResults = useMemo(() => {
    return SCENARIO_KEYS.map((key) => ({
      key,
      res: computeMoora(alternatives, criteria, PRESETS[key].weights),
    }));
  }, [alternatives, criteria]);

  const { altColors, yMin, yMax } = useMemo(() => {
    const s0TopId = scenarioResults[0]?.res.ranked[0]?.id;
    const colors: Record<string, string> = {};
    let slateIdx = 1;

    for (const alt of alternatives) {
      if (alt.id === s0TopId) {
        colors[alt.id] = '#006C4E';
      } else {
        colors[alt.id] = BAR_PALETTE[slateIdx % BAR_PALETTE.length];
        slateIdx++;
      }
    }

    let maxYi = 0.25;
    let minYi = 0;
    for (const sr of scenarioResults) {
      for (const s of sr.res.scores) {
        if (s.yi > maxYi) maxYi = s.yi;
        if (s.yi < minYi) minYi = s.yi;
      }
    }

    return {
      altColors: colors,
      yMin: minYi < 0 ? Math.floor(minYi * 20) / 20 : 0,
      yMax: Math.ceil(maxYi * 20) / 20,
    };
  }, [alternatives, scenarioResults]);

  const W = 440;
  const H = 220;
  const padL = 42;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const range = Math.max(yMax - yMin, 0.05);
  const zeroY = padT + plotH - ((0 - yMin) / range) * plotH;

  const groupW = plotW / SCENARIO_KEYS.length;
  const barCount = Math.max(alternatives.length, 1);
  const barGap = barCount > 6 ? 1 : 2;
  const barW = Math.min(14, Math.max(4, (groupW - 16 - barGap * (barCount - 1)) / barCount));
  const totalBarsW = barW * barCount + (barCount - 1) * barGap;

  const ticks = 4;
  const tickValues = Array.from({ length: ticks + 1 }, (_, t) => yMin + (range / ticks) * t);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (idx + 1) % AUDIT_TABS.length;
      setActiveTab(AUDIT_TABS[next].id);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (idx - 1 + AUDIT_TABS.length) % AUDIT_TABS.length;
      setActiveTab(AUDIT_TABS[prev].id);
      tabRefs.current[prev]?.focus();
    }
  };

  return (
    <section
      aria-labelledby="sec-audit-title"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl"
    >
      <div className="pb-gutter-lg border-b border-light-outline-variant">
        <h2
          id="sec-audit-title"
          className="font-headline text-headline-md text-light-on-surface"
        >
          4. Audit Perhitungan &amp; Sensitivitas
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
          Transparansi langkah matematis MOORA dan perbandingan stabilitas peringkat terhadap 5
          skenario bobot (S0–S4).
        </p>
      </div>

      <div className="mt-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md min-w-0">
          <div>
            <div
              role="tablist"
              aria-label="Audit Perhitungan MOORA"
              className="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant"
            >
              {AUDIT_TABS.map((tab, idx) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    role="tab"
                    type="button"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 border transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                      isSelected
                        ? 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                        : 'bg-transparent text-light-on-surface-variant border-transparent hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {!result ? (
              <div className="mt-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-center">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Audit perhitungan akan diperbarui setelah semua bobot dan nilai matriks valid.
                </p>
              </div>
            ) : (
              <>
                {activeTab === 'penyebut' && (
                  <div
                    role="tabpanel"
                    id="panel-penyebut"
                    aria-labelledby="tab-penyebut"
                    tabIndex={0}
                    className="mt-gutter-md overflow-x-auto rounded border border-light-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <table className="w-full border-collapse text-left min-w-[460px]">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th
                            scope="col"
                            className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant"
                          >
                            Kriteria
                          </th>
                          <th
                            scope="col"
                            className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                          >
                            Σ(xᵢⱼ²)
                          </th>
                          <th
                            scope="col"
                            className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                          >
                            Penyebut √(Σx²)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {criteria.map((c, j) => (
                          <tr key={c.code} className="hover:bg-light-surface-container-low/60">
                            <td className="px-gutter-md py-gutter-sm font-body text-body-sm font-medium text-light-on-surface">
                              {c.code} · {c.name}
                            </td>
                            <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                              {result.sumSq[j].toLocaleString('en-US', {
                                maximumFractionDigits: 2,
                              })}
                            </td>
                            <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-sm tabular-nums font-semibold text-light-on-surface">
                              {result.denom[j].toFixed(4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'normalisasi' && (
                  <div
                    role="tabpanel"
                    id="panel-normalisasi"
                    aria-labelledby="tab-normalisasi"
                    tabIndex={0}
                    className="mt-gutter-md overflow-x-auto rounded border border-light-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <table className="w-full border-collapse text-left min-w-[460px]">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th
                            scope="col"
                            className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant"
                          >
                            Alt
                          </th>
                          {criteria.map((c) => (
                            <th
                              key={c.code}
                              scope="col"
                              className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                            >
                              {c.code}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {result.scores.map((s) => (
                          <tr key={s.id} className="hover:bg-light-surface-container-low/60">
                            <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm font-semibold text-light-on-surface">
                              {s.code}
                            </td>
                            {s.normRow.map((val, cIdx) => (
                              <td
                                key={`${s.id}-n-${cIdx}`}
                                className="px-gutter-sm py-gutter-sm text-right font-mono text-mono-sm tabular-nums text-light-on-surface"
                              >
                                {val.toFixed(4)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'terbobot' && (
                  <div
                    role="tabpanel"
                    id="panel-terbobot"
                    aria-labelledby="tab-terbobot"
                    tabIndex={0}
                    className="mt-gutter-md overflow-x-auto rounded border border-light-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <table className="w-full border-collapse text-left min-w-[480px]">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th
                            scope="col"
                            className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant"
                          >
                            Alt
                          </th>
                          {criteria.map((c) => (
                            <th
                              key={c.code}
                              scope="col"
                              className="px-gutter-sm py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                            >
                              {c.code} ({c.type === 'Benefit' ? '+' : '−'})
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {result.scores.map((s) => (
                          <tr key={s.id} className="hover:bg-light-surface-container-low/60">
                            <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm font-semibold text-light-on-surface">
                              {s.code}
                            </td>
                            {s.weightedRow.map((val, cIdx) => (
                              <td
                                key={`${s.id}-w-${cIdx}`}
                                className="px-gutter-sm py-gutter-sm text-right font-mono text-mono-sm tabular-nums text-light-on-surface"
                              >
                                {val.toFixed(4)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h3 className="font-title text-title-md text-light-on-surface">
              Grafik Sensitivitas yᵢ (S0–S4)
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Perbandingan skor yᵢ lintas skenario bobot
            </p>
          </div>

          <div className="relative w-full bg-light-surface-container-lowest rounded border border-light-outline-variant p-gutter-md">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto block"
              role="img"
              aria-label="Grafik sensitivitas nilai yi lintas skenario S0 hingga S4"
              onMouseLeave={() => setHoveredBar(null)}
            >
              {tickValues.map((val) => {
                const y = padT + plotH - ((val - yMin) / range) * plotH;
                const isZero = Math.abs(val) < 0.0001;
                return (
                  <g key={val.toFixed(4)}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke={isZero ? '#CBD5E1' : '#E2E8F0'}
                      strokeWidth={isZero ? 1.2 : 1}
                    />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      fontFamily="Source Code Pro, monospace"
                      fontSize="10"
                      fill="#64748B"
                    >
                      {val.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {scenarioResults.map((sr, sIdx) => {
                const gx = padL + sIdx * groupW + (groupW - totalBarsW) / 2;
                const lx = padL + sIdx * groupW + groupW / 2;
                const isActive = sr.key === activePreset;

                return (
                  <g key={sr.key}>
                    {isActive && (
                      <rect
                        x={padL + sIdx * groupW + 3}
                        y={padT - 4}
                        width={groupW - 6}
                        height={plotH + 8}
                        rx="4"
                        fill="#F1F5F9"
                        opacity="0.7"
                      />
                    )}
                    {sr.res.scores.map((sc, aIdx) => {
                      const val = Number.isFinite(sc.yi) ? sc.yi : 0;
                      const barY = padT + plotH - ((val - yMin) / range) * plotH;
                      const bx = gx + aIdx * (barW + barGap);
                      const by = Math.min(barY, zeroY);
                      const bh = Math.max(Math.abs(zeroY - barY), 1.5);
                      const isHovered =
                        hoveredBar?.scenario === sr.key && hoveredBar?.code === sc.code;

                      return (
                        <rect
                          key={`${sr.key}-${sc.id}`}
                          x={bx}
                          y={by}
                          width={barW}
                          height={bh}
                          rx="2"
                          fill={altColors[sc.id] ?? '#475569'}
                          opacity={hoveredBar && !isHovered ? 0.45 : 1}
                          className="cursor-pointer transition-opacity duration-state-change"
                          onMouseEnter={() =>
                            setHoveredBar({
                              scenario: sr.key,
                              code: sc.code,
                              name: sc.name,
                              yi: val,
                              x: ((bx + barW / 2) / W) * 100,
                              y: (by / H) * 100,
                            })
                          }
                          onClick={() => onSelectPreset(sr.key)}
                        >
                          <title>
                            {sr.key} · {sc.name}: {val.toFixed(4)}
                          </title>
                        </rect>
                      );
                    })}

                    <text
                      x={lx}
                      y={H - 8}
                      textAnchor="middle"
                      fontFamily="Inter, sans-serif"
                      fontSize="11"
                      fontWeight="600"
                      fill={isActive ? '#0F172A' : '#64748B'}
                      className="cursor-pointer select-none"
                      onClick={() => onSelectPreset(sr.key)}
                    >
                      {sr.key}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredBar && (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded border border-light-outline-variant bg-light-primary px-gutter-sm py-gutter-xs text-light-on-primary whitespace-nowrap"
                style={{
                  left: `${Math.min(82, Math.max(18, hoveredBar.x))}%`,
                  top: `${Math.max(16, hoveredBar.y)}%`,
                }}
              >
                <div className="font-mono text-[11px] leading-tight">
                  {hoveredBar.scenario} · {hoveredBar.code} ({hoveredBar.yi.toFixed(4)})
                </div>
                <div className="font-body text-[11px] text-light-surface-dim leading-tight">
                  {hoveredBar.name}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-xs pt-gutter-xs">
            {alternatives.map((a) => (
              <div key={a.id} className="inline-flex items-center gap-gutter-xs">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                  style={{ backgroundColor: altColors[a.id] ?? '#475569' }}
                />
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {a.code}
                </span>
                <span className="font-body text-body-sm text-light-on-surface">
                  {a.name.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
