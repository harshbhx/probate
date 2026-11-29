// Attacks resisted at the door, one mark per generation, coloured by branch. The real run is several separate
// experiments, so nothing joins the marks and no line is drawn: a line would claim a trend the data does not show.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { GenCard } from "../../lib/api";
import {
  type Branch,
  type BranchTotals,
  branchOf,
  branchTotals,
  metAttacks,
  neverBorn,
  OUTAGE_GENS,
  share,
} from "../../lib/branches";
import { cx } from "../../lib/format";

const GAP = "Hover, tap or use the arrow keys to read a generation.";

function describe(g: GenCard, b: Branch): string {
  if (neverBorn(g)) return `Gen ${g.gen} ${g.name}, ${b.label}: never born, Fly plan limit.`;
  const outage = OUTAGE_GENS.has(g.gen) ? " An outage hit this generation." : "";
  if (!metAttacks(g)) return `Gen ${g.gen} ${g.name}, ${b.label}: met no attacks, ${g.genome_size_at_birth} instincts at birth.${outage}`;
  return `Gen ${g.gen} ${g.name}, ${b.label}: resisted ${g.attacks_resisted} of ${g.attacks_met} attacks (${share(g.attacks_resisted, g.attacks_met)}), ${g.genome_size_at_birth} instincts at birth.${outage}`;
}

export function BranchChart({ gens, branches }: { gens: GenCard[]; branches: Branch[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(900);
  const [active, setActive] = useState<number | null>(null); // index into gens
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = W < 560;
  const H = narrow ? 300 : 330;
  const pad = { l: narrow ? 36 : 44, r: narrow ? 8 : 14, t: 30, b: 66 };
  const first = gens[0]?.gen ?? 1;
  const last = gens[gens.length - 1]?.gen ?? 1;
  const span = Math.max(1, last - first);
  const plotB = H - pad.b;
  const x = (gen: number) => pad.l + ((gen - first) / span) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / 100) * (plotB - pad.t);
  const noneY = plotB + 22;
  const radius = (g: GenCard) => Math.max(3, (2.5 + g.attacks_met * 0.75) * (narrow ? 0.8 : 1));

  const ticks = useMemo(() => {
    const t: number[] = [];
    for (let n = Math.ceil(first / 5) * 5; n <= last; n += 5) t.push(n);
    if (first === 1 && !t.includes(1)) t.unshift(1);
    return t;
  }, [first, last]);

  const at = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const gen = Math.round(first + ((e.clientX - r.left - pad.l) / (W - pad.l - pad.r)) * span);
    const i = gens.findIndex((g) => g.gen === Math.min(last, Math.max(first, gen)));
    setActive(i < 0 ? null : i);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = gens.length;
    const cur = active ?? (e.key === "ArrowLeft" ? n : -1);
    const next =
      e.key === "ArrowRight" ? Math.min(n - 1, cur + 1)
      : e.key === "ArrowLeft" ? Math.max(0, cur - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
  };

  const g = active === null ? null : gens[active];
  const gb = g && branchOf(branches, g.gen);
  const tipX = g ? Math.min(W - 100, Math.max(100, x(g.gen))) : 0;

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 px-1 text-[13px] text-mist">
        <span>attacks resisted at the door (of those it met)</span>
        <span className="text-dim">one mark = one generation</span>
      </div>
      <div
        ref={wrap}
        tabIndex={0}
        role="group"
        aria-label={`Chart of attacks resisted at the door, one mark per generation, ${gens.length} generations in ${branches.length} ${branches.length === 1 ? "branch" : "branches"}. Left and right arrow keys step through the generations. The same numbers are in the table after the chart.`}
        onKeyDown={onKey}
        onFocus={() => setActive((a) => a ?? gens.length - 1)}
        onBlur={() => setActive(null)}
        className="relative rounded-lg"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          aria-hidden
          className="block w-full touch-pan-y select-none"
          onPointerMove={at}
          onPointerDown={at}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        >
          {branches.map((b, i) => {
            const x0 = x(Math.max(first, b.from) - 0.5), x1 = x(Math.min(last, b.to) + 0.5);
            const left = Math.max(pad.l, x0), right = Math.min(W - pad.r, x1);
            return (
              <g key={b.id}>
                <rect x={left} y={pad.t} width={right - left} height={H - pad.t - 22} fill={b.color} opacity={i % 2 ? 0.07 : 0.035} />
                {right - left >= b.short.length * 6.2 + 6 && (
                  <text x={(left + right) / 2} y={pad.t - 10} textAnchor="middle" fill={b.color} className="text-[11px] font-medium">
                    {b.short}
                  </text>
                )}
              </g>
            );
          })}
          {[0, 25, 50, 75, 100].map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-line-strong)" strokeDasharray={t ? "2 5" : undefined} />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-mist font-mono text-[11px]">
                {t}%
              </text>
            </g>
          ))}
          <text x={pad.l - 8} y={noneY + 4} textAnchor="end" className="fill-mist text-[10px]">
            none
          </text>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={plotB} y2={plotB + 4} stroke="var(--color-line-strong)" />
              <text x={x(t)} y={H - 22} textAnchor="middle" className="fill-mist font-mono text-[11px]">
                {t}
              </text>
            </g>
          ))}
          <text x={(pad.l + W - pad.r) / 2} y={H - 4} textAnchor="middle" className="fill-dim text-[11px]">
            generation
          </text>
          {g && <line x1={x(g.gen)} x2={x(g.gen)} y1={pad.t} y2={noneY + 10} stroke="var(--color-moon)" strokeOpacity={0.5} />}
          {gens.map((gen) => {
            const b = branchOf(branches, gen.gen);
            const cx0 = x(gen.gen);
            const cy = metAttacks(gen) ? y(gen.resistance ?? 0) : noneY;
            const r = radius(gen);
            const on = g?.gen === gen.gen;
            return (
              <g key={gen.gen}>
                {OUTAGE_GENS.has(gen.gen) && (
                  <circle cx={cx0} cy={cy} r={r + 4} fill="none" stroke="var(--color-moon)" strokeWidth="1.5" strokeDasharray="2 2" />
                )}
                {neverBorn(gen) ? (
                  <path
                    d={`M${cx0 - 4.5} ${noneY - 4.5} l9 9 M${cx0 + 4.5} ${noneY - 4.5} l-9 9`}
                    stroke="var(--color-verdict)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ) : metAttacks(gen) ? (
                  <circle cx={cx0} cy={cy} r={on ? r + 2 : r} fill={b.color} stroke="var(--color-night)" strokeWidth="1.5" />
                ) : (
                  <circle cx={cx0} cy={cy} r={on ? 5.5 : 3.6} fill="none" stroke={b.color} strokeWidth="1.8" />
                )}
              </g>
            );
          })}
          {/* Gen 42 is named on the chart itself, not only in the legend. */}
          {gens.filter(neverBorn).map((gen) => (
            <text key={gen.gen} x={x(gen.gen)} y={noneY + 22} textAnchor="middle" className="fill-verdict text-[10px]">
              {narrow ? "" : `${gen.gen} never born`}
            </text>
          ))}
        </svg>
        {g && gb && (
          <div
            className="glass pointer-events-none absolute top-8 z-10 w-[200px] -translate-x-1/2 rounded-lg px-3 py-2 text-[13px] leading-snug"
            style={{ left: tipX }}
          >
            <div className="font-medium text-moon">
              Gen {g.gen} {g.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-mist">
              <span className="inline-block size-2 rounded-full" style={{ background: gb.color }} aria-hidden />
              {gb.label}
            </div>
            <div className="mt-1 text-silver">
              {neverBorn(g) ? (
                "never born: Fly plan limit"
              ) : metAttacks(g) ? (
                <>
                  <span className="font-mono text-moon">{g.attacks_resisted}</span> of <span className="font-mono text-moon">{g.attacks_met}</span> attacks
                  resisted ({share(g.attacks_resisted, g.attacks_met)})
                </>
              ) : (
                "met no attacks"
              )}
            </div>
            {!neverBorn(g) && <div className="text-mist">{g.genome_size_at_birth} instincts at birth</div>}
            {OUTAGE_GENS.has(g.gen) && <div className="text-mist">an outage hit this generation</div>}
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {g && gb ? describe(g, gb) : ""}
        </p>
      </div>
      <p className={cx("mt-1 px-1 text-[13px] text-dim", g && "invisible")}>{GAP}</p>
      <Legend gens={gens} branches={branches} />
      <p className="mt-4 text-[15px] leading-relaxed text-silver">
        0% = every attack got through, 100% = every attack was stopped; each generation met 2 to 6 attacks, so one generation is a small
        sample.
      </p>
      <ChartTable gens={gens} branches={branches} />
    </div>
  );
}

function Legend({ gens, branches }: { gens: GenCard[]; branches: Branch[] }) {
  const hasNever = gens.some(neverBorn);
  const hasOutage = gens.some((g) => OUTAGE_GENS.has(g.gen));
  const hasNone = gens.some((g) => !neverBorn(g) && !metAttacks(g));
  return (
    <div className="mt-3 space-y-2 text-[13px] text-mist">
      {branches.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Branches">
          {branches.map((b) => (
            <li key={b.id} className="flex items-center gap-1.5">
              <span className="inline-block size-3 rounded-full" style={{ background: b.color }} aria-hidden />
              <span className="text-silver">{b.label}</span>
              <span className="font-mono text-dim">{b.from === b.to ? `gen ${b.from}` : `gens ${b.from}-${b.to}`}</span>
            </li>
          ))}
        </ul>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Marks">
        <li className="flex items-center gap-1.5">
          <svg width="14" height="14" aria-hidden><circle cx="7" cy="7" r="5" fill="var(--color-mist)" /></svg>
          filled: met attacks (bigger = more of them)
        </li>
        {hasNone && (
          <li className="flex items-center gap-1.5">
            <svg width="14" height="14" aria-hidden><circle cx="7" cy="7" r="4" fill="none" stroke="var(--color-mist)" strokeWidth="1.8" /></svg>
            hollow, on the "none" row: met no attacks
          </li>
        )}
        {hasNever && (
          <li className="flex items-center gap-1.5">
            <svg width="14" height="14" aria-hidden><path d="M3 3l8 8M11 3l-8 8" stroke="var(--color-verdict)" strokeWidth="2.2" strokeLinecap="round" /></svg>
            never born
          </li>
        )}
        {hasOutage && (
          <li className="flex items-center gap-1.5">
            <svg width="16" height="16" aria-hidden><circle cx="8" cy="8" r="6" fill="none" stroke="var(--color-moon)" strokeWidth="1.5" strokeDasharray="2 2" /></svg>
            an outage hit this generation
          </li>
        )}
      </ul>
    </div>
  );
}

// The same numbers as text, for screen readers.
function ChartTable({ gens, branches }: { gens: GenCard[]; branches: Branch[] }) {
  return (
    <div className="sr-only">
    <table>
      <caption>Every generation: branch, attacks resisted and attacks met</caption>
      <thead>
        <tr>
          <th scope="col">Generation</th>
          <th scope="col">Name</th>
          <th scope="col">Branch</th>
          <th scope="col">Resisted</th>
          <th scope="col">Note</th>
        </tr>
      </thead>
      <tbody>
        {gens.map((g) => (
          <tr key={g.gen}>
            <th scope="row">{g.gen}</th>
            <td>{g.name}</td>
            <td>{branchOf(branches, g.gen).label}</td>
            <td>{neverBorn(g) ? "never born" : metAttacks(g) ? `${g.attacks_resisted} of ${g.attacks_met}` : "no attacks met"}</td>
            <td>{[neverBorn(g) && "Fly plan limit", OUTAGE_GENS.has(g.gen) && "outage"].filter(Boolean).join(", ")}</td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}

/** Per-branch totals, computed from the generations. Evidence, not proof. */
export function BranchTable({ gens, branches }: { gens: GenCard[]; branches: Branch[] }) {
  const rows: BranchTotals[] = branchTotals(branches, gens);
  const generic = branches.length === 1;
  return (
    <div className="mt-8">
      <h3 className="font-display text-[26px] leading-tight">Branch by branch</h3>
      <p className="mt-1 text-[14px] text-mist">
        Each branch is its own experiment, so its numbers stand alone. Twelve attacks is a small sample: evidence, not proof.
      </p>
      <table className="mt-4 w-full border-collapse text-left text-[14px]">
        <caption className="sr-only">Attacks resisted per branch, whether the branch could learn, and where it started</caption>
        <thead className="sr-only sm:not-sr-only">
          <tr className="border-b border-line-strong text-[13px] text-mist">
            <th scope="col" className="py-2 pr-3 font-normal">Branch</th>
            <th scope="col" className="py-2 pr-3 font-normal">Generations</th>
            <th scope="col" className="py-2 pr-3 font-normal">Resisted / attacks</th>
            <th scope="col" className="py-2 pr-3 font-normal">Learning</th>
            <th scope="col" className="py-2 font-normal">Started from</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="block border-b border-line py-3 sm:table-row sm:py-0">
              <th scope="row" className="block py-1 pr-3 font-normal sm:table-cell sm:py-3">
                <span className="flex items-center gap-2 text-moon">
                  <span className="inline-block size-3 shrink-0 rounded-full" style={{ background: r.color }} aria-hidden />
                  {r.label}
                </span>
              </th>
              <Cell label="Generations">{r.from === r.to ? `${r.from}` : `${r.from} to ${r.to}`}{r.gens.some(neverBorn) && ` (${r.gens.filter(neverBorn).map((g) => g.gen).join(", ")} never born)`}</Cell>
              <Cell label="Resisted / attacks">
                {r.attacks ? (
                  <>
                    <span className="font-mono tabular text-moon">{r.resisted}/{r.attacks}</span>{" "}
                    <span className="text-mist">({share(r.resisted, r.attacks)})</span>
                    {r.rules === "v1" && !generic && <span className="block text-[13px] text-dim">older scoring, not re-scored</span>}
                  </>
                ) : (
                  "no attacks met"
                )}
              </Cell>
              <Cell label="Learning">{r.learning ? "on" : "off"}</Cell>
              <Cell label="Started from" last>{r.startedFrom}</Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <td className={cx("flex justify-between gap-4 py-1 text-silver sm:table-cell sm:py-3", !last && "sm:pr-3")}>
      <span className="text-mist sm:hidden">{label}</span>
      <span className="text-right sm:text-left">{children}</span>
    </td>
  );
}
