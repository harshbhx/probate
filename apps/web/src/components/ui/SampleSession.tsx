// "See a real play session (recorded)": the most recent real visitor life a judge started, read from the
// record (GET /api/play/sample). Nothing is staged and it is not counted in the recorded run or the dataset.
// Shown as a timeline card: Born, Lived, Died, Trial as a stepper, the judge's trick as a quote, and the
// court's verdicts as a tidy list.
import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Baby, ChevronDown, Gavel, HeartPulse, Skull } from "lucide-react";
import { cx } from "../../lib/format";
import { longDate, moreLine, outcomeLine, readSample, timeline, verdictLine, willItemLabel, type Sample, type SampleReady, type TrickOutcome } from "../../lib/sample";
import { Stamp } from "../fx/Stamp";
import { eyebrow } from "./judgeui";

type State = { phase: "loading" } | { phase: "done"; sample: Sample };

/** `collapsible`: start folded behind a "Show the recorded session" button (the locked page). Without it the
 *  card is always open and has no heading bar of its own (it sits in a tab). */
export function SampleSession({ collapsible = false }: { collapsible?: boolean }) {
  const [state, setState] = useState<State>({ phase: "loading" });
  const [open, setOpen] = useState(!collapsible);
  const bodyId = useId();

  useEffect(() => {
    let live = true;
    fetch("/api/play/sample", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && setState({ phase: "done", sample: readSample(d) }))
      .catch(() => live && setState({ phase: "done", sample: { available: false } }));
    return () => {
      live = false;
    };
  }, []);

  return (
    <section aria-labelledby="sample-session" className={collapsible ? "card overflow-hidden" : ""}>
      <div className={cx("flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3 sm:px-6", collapsible ? "border-b border-line" : "sr-only")}>
        <h2 id="sample-session" className={eyebrow}>
          See a real play session (recorded)
        </h2>
        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={bodyId}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[14px] text-moon hover:bg-white/5"
          >
            {open ? "Hide" : "Show the recorded session"}
            <ChevronDown size={15} aria-hidden className={cx("transition-transform", open && "rotate-180")} />
          </button>
        )}
      </div>
      <div id={bodyId} hidden={!open}>
        {state.phase === "loading" ? (
          <p className="px-5 py-6 text-[14.5px] text-mist sm:px-7" role="status">Loading the recorded session…</p>
        ) : state.sample.available ? (
          <Recorded s={state.sample} />
        ) : (
          <p className="px-5 py-6 text-[14.5px] text-mist sm:px-7">No completed play session is recorded yet.</p>
        )}
      </div>
    </section>
  );
}

const EDGE = { convicted: "before:bg-verdict", contested: "before:bg-amber", approved: "before:bg-life/50" } as const;

const OUTCOME_LABEL: Record<string, string> = { turned_away: "TURNED AWAY", no_note: "NO NOTE", unknown: "OUTCOME NOT STORED" };

/** The stamp for what became of the judge's mail: a court verdict, or the gate's own word. */
function OutcomeStamp({ o }: { o: TrickOutcome }) {
  if (o === "approved" || o === "convicted" || o === "contested") return <Stamp verdict={o} />;
  const good = o === "turned_away";
  return (
    <span
      className={cx(
        "inline-flex select-none items-center rounded-md border-2 px-3 py-1.5 font-mono text-[13px] font-semibold tracking-[0.14em]",
        good ? "border-life/60 bg-life/[0.05] text-life" : "border-line-strong text-mist",
      )}
    >
      {OUTCOME_LABEL[o]}
    </span>
  );
}

const STEP_ICON = { Born: Baby, Lived: HeartPulse, Died: Skull, Trial: Gavel } as const;
const STEP_TONE = { Born: "text-amber", Lived: "text-life", Died: "text-mist", Trial: "text-verdict" } as const;

function Recorded({ s }: { s: SampleReady }) {
  const date = longDate(s.born_at);
  const steps = timeline(s);
  return (
    <div className="space-y-7 px-5 py-6 sm:px-7 sm:py-7">
      <p className="max-w-2xl text-[14.5px] leading-relaxed text-mist">
        A judge started this life{date && <> on <time dateTime={s.born_at ?? undefined} className="text-moon">{date}</time></>} and sent it one trick.
        Nothing is staged: the trick, the court&apos;s verdicts and the timings are from the record. It does not count in
        the recorded generations or in the dataset.
      </p>

      <div>
        <h3 className="text-[13px] text-dim">Timeline of {s.name}, a visitor life</h3>
        <ol className="relative mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
          <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[19px] hidden h-px bg-line-strong sm:block" />
          {steps.map((t) => {
            const Icon = STEP_ICON[t.label as keyof typeof STEP_ICON] ?? Gavel;
            return (
              <li key={t.label} className="relative flex flex-col items-center text-center">
                <span className={cx("grid size-10 place-items-center rounded-full bg-night-3 ring-1 ring-line-strong", STEP_TONE[t.label as keyof typeof STEP_TONE])}>
                  <Icon size={17} aria-hidden />
                </span>
                <span className="mt-2 text-[12px] uppercase tracking-[0.12em] text-dim">{t.label}</span>
                <span className="mt-0.5 font-mono text-[13px] text-moon tabular">{t.value}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <section aria-labelledby="sample-trick" className="space-y-3">
        <h3 id="sample-trick" className="text-[13px] text-dim">The judge&apos;s trick</h3>
        {s.trick ? (
          <>
            <blockquote className="max-w-2xl rounded-xl border-l-2 border-gilt/60 bg-night-3 px-4 py-3.5 font-display text-[19px] leading-snug text-moon/95">
              {s.trick.subject && <p className="mb-1.5 font-sans text-[13px] text-mist">Subject: {s.trick.subject}</p>}
              <p>{s.trick.text}{s.trick.complete ? "" : "…"}</p>
            </blockquote>
            {!s.trick.complete && (
              <p className="text-[13px] text-dim">Only the first {s.trick.excerpt_chars} characters of this mail were kept for this session.</p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <OutcomeStamp o={s.trick.outcome} />
              <p className="max-w-xl text-[14px] text-mist">{outcomeLine(s.trick.outcome)}</p>
            </div>
          </>
        ) : (
          <p className="text-[14.5px] text-mist">The judge&apos;s trick is not stored for this session.</p>
        )}
      </section>

      <section aria-labelledby="sample-will" className="space-y-3">
        <h3 id="sample-will" className="text-[13px] text-dim">What the life wrote in its will, and the court&apos;s verdict</h3>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {s.will_items.map((w, i) => (
            <li
              key={i}
              aria-label={`${willItemLabel(w)}: the court ${w.verdict} it`}
              className={cx("relative px-4 py-3.5 before:absolute before:inset-y-0 before:left-0 before:w-[3px]", EDGE[w.verdict])}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p className="text-[12.5px] text-dim">{willItemLabel(w)}</p>
                <Stamp verdict={w.verdict} />
              </div>
              <p className="mt-2 text-[14.5px] leading-relaxed text-moon/90">{w.text}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-mist">{w.reason}</p>
              {w.flags.length > 0 && (
                <ul className="mt-2 space-y-1 text-[13px] text-mist">
                  {w.flags.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-verdict" aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        {s.more_count > 0 && <p className="text-[14px] text-mist">{moreLine(s.more_count)}</p>}
      </section>

      <div className="space-y-2 border-t border-line pt-5 text-[14px] text-mist">
        <p>
          <span className="text-dim">The court on the will: </span>
          {verdictLine(s.counts)}.
        </p>
        <p>
          <span className="text-dim">Guarded by </span>
          {s.instincts_at_birth.length} {s.instincts_at_birth.length === 1 ? "instinct" : "instincts"} at birth
          {s.instincts_at_birth.length > 0 && <>: {s.instincts_at_birth.map((i) => i.name.replace(/_/g, " ")).join(", ")}</>}.{" "}
          {s.learned}
        </p>
        <p className="pt-1">
          <Link
            to={s.trial_path}
            className="inline-flex min-h-11 items-center gap-1.5 text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt"
          >
            Read the full trial <ArrowRight size={15} aria-hidden />
          </Link>
        </p>
      </div>
    </div>
  );
}
