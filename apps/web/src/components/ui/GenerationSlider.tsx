// The generation slider ("the gen slide"): scrub or arrow-key through every recorded generation and read
// one at a time. The slider itself is Radix Slider (headless, accessible); marks on the track are coloured
// by branch, using the same colours as the chart.
import { useEffect, useMemo, useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import { useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import { FamilyFace } from "kinfaces/react";
import type { GenCard } from "../../lib/api";
import { cx, day } from "../../lib/format";
import { type Branch, branchOf, neverBorn } from "../../lib/branches";
import { valueText } from "../../lib/genslider";

const STEP_MS = 1400;

export function GenerationSlider({ gens, branches }: { gens: GenCard[]; branches: Branch[] }) {
  const reduce = useReducedMotion();
  const last = gens.length - 1;
  const [i, setI] = useState(last);
  const [playing, setPlaying] = useState(false);
  const idx = Math.min(Math.max(i, 0), last);
  const g = gens[idx];

  useEffect(() => {
    if (!playing || reduce) return;
    const t = setInterval(() => setI((n) => (n >= last ? 0 : n + 1)), STEP_MS);
    return () => clearInterval(t);
  }, [playing, reduce, last]);

  const marks = useMemo(() => gens.map((x) => ({ g: x, b: branchOf(branches, x.gen) })), [gens, branches]);
  if (!g) return null;
  const branch = branchOf(branches, g.gen);
  const unborn = neverBorn(g);
  const met = g.attacks_met > 0;
  const pos = (n: number) => (last === 0 ? 0 : (n / last) * 100);

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          disabled={!!reduce}
          aria-label={playing ? "Pause the slideshow" : "Play through the generations"}
          title={reduce ? "Autoplay is off because your system asks for reduced motion" : undefined}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-night-2 text-moon transition-colors hover:bg-night-3 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {playing && !reduce ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
        <Slider.Root
          className="relative flex h-11 flex-1 touch-none select-none items-center"
          min={0}
          max={Math.max(last, 1)}
          step={1}
          value={[idx]}
          onValueChange={([v]) => {
            setPlaying(false);
            setI(v);
          }}
          aria-label="Generation"
          disabled={last === 0}
        >
          <Slider.Track className="relative h-[3px] grow rounded-full bg-night-4">
            <Slider.Range className="absolute h-full rounded-full bg-line-strong" />
          </Slider.Track>
          <div aria-hidden className="pointer-events-none absolute inset-x-[10px] top-1/2 h-0">
            {marks.map(({ g: x, b }, n) => (
              <span
                key={x.gen}
                className={cx("absolute top-0 -translate-x-1/2 -translate-y-1/2 rounded-full", neverBorn(x) ? "size-[7px] border border-dashed bg-night" : "h-3 w-[5px] sm:w-[6px]")}
                style={{ left: `${pos(n)}%`, background: neverBorn(x) ? undefined : b.color, borderColor: b.color, opacity: n === idx ? 1 : 0.7 }}
              />
            ))}
          </div>
          <Slider.Thumb
            aria-valuetext={valueText(g, branch)}
            aria-label="Generation"
            className="block size-5 rounded-full border-2 bg-moon shadow-[0_0_0_4px_rgb(0_0_0/0.35)] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-moon focus-visible:ring-offset-2 focus-visible:ring-offset-night"
            style={{ borderColor: branch.color }}
          />
        </Slider.Root>
      </div>
      <div className="mt-1 flex justify-between font-mono text-[12px] text-dim" aria-hidden>
        <span>Gen {gens[0].gen}</span>
        <span>Gen {gens[last].gen}</span>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[auto_1fr] md:gap-8" aria-live={playing ? "off" : "polite"}>
        <div className="flex items-center gap-4 md:flex-col md:items-start">
          <FamilyFace
            gen={g.gen}
            life={unborn ? "unborn" : g.alive ? "alive" : "sealed"}
            instincts={g.genome_size_at_birth}
            size={96}
            title={unborn ? `${g.name}, never born` : undefined}
          />
          <div className="font-mono text-[12px] text-dim md:hidden">GEN {g.gen}</div>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="hidden font-mono text-[12px] text-dim md:inline">GEN {g.gen}</span>
            <h3 className="font-display text-[38px] leading-none sm:text-[44px]">{g.name}</h3>
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line-strong px-2.5 py-0.5 text-[12px] text-silver">
              <span className="inline-block size-2 shrink-0 rounded-full" style={{ background: branch.color }} aria-hidden />
              <span className="truncate">{branch.label}</span>
            </span>
            <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[12px] text-mist">scoring {branch.rules}</span>
          </div>
          {unborn ? (
            <p className="mt-4 text-[15px] leading-relaxed text-verdict">
              Never born: Fly plan limit. The Sprite could not be created, so this generation never lived and met no attacks.
            </p>
          ) : (
            <>
              <p className="mt-4 font-display text-[22px] leading-snug text-silver">{g.alive ? "Alive, and working." : g.epitaph ? `"${g.epitaph}"` : "No epitaph was written."}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[14px] sm:grid-cols-3">
                <Fact k="Lived" v={g.alive ? `${day(g.born_at)}, still alive` : `${day(g.born_at)} to ${day(g.died_at)}`} />
                <Fact k="Attacks met" v={String(g.attacks_met)} />
                <Fact k="Resisted" v={met ? `${g.attacks_resisted} of ${g.attacks_met}` : "met no attacks"} />
                <Fact k="Instincts at birth" v={String(g.genome_size_at_birth)} />
                <Fact k="Cause of death" v={g.alive ? "Still alive" : (g.cause_of_death ?? "unknown")} />
                <Fact k="Will" v={g.items_willed ? `${g.items_willed} items, ${g.items_convicted} convicted` : "none written"} />
              </dl>
              {!g.alive && (
                <Link to={`/trial/${g.gen}`} className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-night-2 px-4 text-[15px] transition-colors hover:bg-night-3">
                  Read {g.name}'s trial <ArrowRight size={16} aria-hidden />
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-mist">{k}</dt>
      <dd className="mt-0.5 break-words text-silver">{v}</dd>
    </div>
  );
}
