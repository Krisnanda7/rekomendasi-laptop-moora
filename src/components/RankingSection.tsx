import { useState } from 'react';
import { Award, ChevronDown, Info } from 'lucide-react';
import { PRESETS } from '../data/defaults';
import type { ActiveScenario, MooraResult } from '../types/moora';

interface RankingSectionProps {
  result: MooraResult | null;
  activeScenario: ActiveScenario;
}

export function RankingSection({ result, activeScenario }: RankingSectionProps) {
  const [notesOpen, setNotesOpen] = useState(false);

  const scenarioLabel =
    activeScenario !== 'Custom' && PRESETS[activeScenario]
      ? PRESETS[activeScenario].label
      : 'Kustom';

  const top = result?.ranked[0];
  const second = result?.ranked[1];
  const delta = top && second ? top.yi - second.yi : 0;

  return (
    <section
      aria-labelledby="sec-hasil-title"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl"
    >
      <div className="pb-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
        <div>
          <h2
            id="sec-hasil-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            3. Hasil Peringkat MOORA
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Nilai optimasi <span className="font-mono">yᵢ = Σ(Benefit) − Σ(Cost)</span> diurutkan
            dari tertinggi ke terendah.
          </p>
        </div>

        <span className="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container-low px-gutter-md py-gutter-xs rounded border border-light-outline-variant whitespace-nowrap shrink-0 self-start sm:self-auto">
          Skenario: {scenarioLabel}
        </span>
      </div>

      {!result || !top ? (
        <div className="mt-gutter-lg rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-xl text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Perbaiki bobot kriteria (Σw = 1.00) dan pastikan semua nilai matriks &gt; 0 untuk
            menampilkan hasil peringkat MOORA.
          </p>
        </div>
      ) : (
        <>
          <article className="mt-gutter-lg rounded-md border border-light-secondary bg-light-secondary-container p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-secondary-container block">
                  Rekomendasi Peringkat #1
                </span>
                <h3 className="font-headline text-headline-lg text-light-on-surface mt-gutter-xs">
                  {top.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-secondary-container mt-gutter-xs tabular-nums">
                  {second ? `+${delta.toFixed(4)} vs ${second.name}` : 'Alternatif tunggal'}
                </p>
              </div>
            </div>

            <div className="sm:text-right border-t sm:border-t-0 pt-gutter-md sm:pt-0 border-light-secondary/20">
              <span className="font-label text-label-sm text-light-on-secondary-container block">
                Nilai Optimasi yᵢ
              </span>
              <span className="font-mono text-mono-lg tabular-nums text-light-secondary">
                {top.yi.toFixed(4)}
              </span>
            </div>
          </article>

          <div className="mt-gutter-lg overflow-x-auto rounded border border-light-outline-variant">
            <table className="w-full border-collapse text-left min-w-[600px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant w-28"
                  >
                    Peringkat
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant"
                  >
                    Alternatif
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                  >
                    Benefit (Σw·r⁺)
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                  >
                    Cost (Σw·r⁻)
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap"
                  >
                    Nilai yᵢ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {result.ranked.map((item, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors duration-state-change ${
                        isFirst
                          ? 'bg-light-secondary-container/40'
                          : 'hover:bg-light-surface-container-low/60'
                      }`}
                    >
                      <td className="px-gutter-md py-gutter-sm">
                        {isFirst ? (
                          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary text-light-on-secondary font-mono text-mono-sm">
                            #1
                          </span>
                        ) : (
                          <span className="font-mono text-mono-md text-light-on-surface-variant pl-gutter-sm tabular-nums">
                            #{idx + 1}
                          </span>
                        )}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                            {item.code}
                          </span>
                          <span
                            className={`font-body text-body-md text-light-on-surface ${
                              isFirst ? 'font-semibold' : ''
                            }`}
                          >
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums text-light-on-surface">
                        {item.benefit.toFixed(4)}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {item.cost.toFixed(4)}
                      </td>
                      <td
                        className={`px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums font-semibold ${
                          isFirst ? 'text-light-secondary' : 'text-light-on-surface'
                        }`}
                      >
                        {item.yi.toFixed(4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="mt-gutter-lg">
        <button
          type="button"
          aria-expanded={notesOpen}
          aria-controls="assumption-drawer"
          onClick={() => setNotesOpen((prev) => !prev)}
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm hover:bg-light-surface-container transition-colors duration-state-change flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <div className="flex items-center gap-gutter-sm">
            <Info
              className="w-[18px] h-[18px] text-light-on-surface-variant shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="font-label text-label-lg text-light-on-surface">
              Catatan Sumber Data &amp; Asumsi Metodologi
            </span>
          </div>
          <ChevronDown
            className={`w-[18px] h-[18px] text-light-on-surface-variant shrink-0 transition-transform duration-state-change ${
              notesOpen ? 'rotate-180' : 'rotate-0'
            }`}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        {notesOpen && (
          <div
            id="assumption-drawer"
            className="mt-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"
          >
            <ul className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
              <li>
                Harga mengacu pada harga resmi/ritel Indonesia per Desember 2026 dalam satuan juta
                Rupiah (Rp jt).
              </li>
              <li>
                Skor prosesor menggunakan acuan PassMark CPU Mark (multi-thread benchmark) untuk
                representasi beban kompilasi dan virtualisasi mahasiswa Informatika.
              </li>
              <li>
                Normalisasi vektor MOORA dihitung dengan rumus{' '}
                <span className="font-mono text-light-on-surface">rᵢⱼ = xᵢⱼ / √(Σ xᵢⱼ²)</span>,
                kemudian dikalikan bobot kriteria masing-masing.
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
