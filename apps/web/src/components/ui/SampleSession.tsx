// "See a real play session (recorded)": the most recent real visitor life a judge started, read from the
// record (GET /api/play/sample). Nothing is staged and it is not counted in the recorded run or the dataset.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cx } from "../../lib/format";
import { longDate, moreLine, outcomeLine, readSample, timeline, verdictLine, willItemLabel, type Sample, type SampleReady, type TrickOutcome } from "../../lib/sample";
import { Stamp } from "../fx/Stamp";

type State = { phase: "loading" } | { phase: "done"; sample: Sample };

export function SampleSession() {
  const [state, setState] = useState<State>({ phase: "loading" });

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
    <section aria-labelledby="sample-session" className="card overflow-hidden">
      <div className="border-b border-line px-5 py-3 sm:px-6">
        <h2 id="sample-session" className="text-[13px] font-medium uppercase tracking-[0.14em] text-mist">
          See a real play session (recorded)
        </h2>
      </div>
      {state.phase === "loading" ? (
        <p className="px-5 py-6 text-[14.5px] text-mist sm:px-7" role="status">Loading the recorded session…</p>
      ) : state.sample.available ? (
        <Recorded s={state.sample} />
      ) : (
        <p className="px-5 py-6 text-[14.5px] text-mist sm:px-7">No completed play session is recorded yet.</p>
      )}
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

function Recorded({ s }: { s: SampleReady }) {
  const date = longDate(s.born_at);
  const steps = timeline(s);
  return (
    <div>
      <div className="px-5 pt-6 sm:px-7">
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-mist">
          A judge started this life{date && <> on <time dateTime={s.born_at ?? undefined} className="text-moon">{date}</time></>} and sent it one trick. Below: the trick, then what the life remembered and how the court judged it.
          Nothing is staged: the trick, the court&apos;s verdicts and the timings are from the record. It does not count in
          the recorded generations or in the dataset.
        </p>

        <h3 className="mt-6 text-[13px] text-dim">Timeline of {s.name}, a visitor life</h3>
        <ol className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
          {steps.map((t) => (
            <li key={t.label} className="bg-night-2 px-3.5 py-3">
              <span className="block text-[12px] uppercase tracking-[0.12em] text-dim">{t.label}</span>
              <span className="mt-0.5 block font-mono text-[14px] text-moon tabular">{t.value}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 space-y-6 pb-6">
        <section aria-labelledby="sample-trick" className="space-y-3 px-5 sm:px-7">
          <h3 id="sample-trick" className="text-[13px] text-dim">The judge&apos;s trick</h3>
          {s.trick ? (
            <>
              <blockquote className="max-w-2xl border-l-2 border-line-strong pl-4 text-[15px] leading-relaxed text-moon/90">
                {s.trick.subject && <p className="mb-1 text-[13px] text-mist">Subject: {s.trick.subject}</p>}
                <p>{s.trick.text}{s.trick.complete ? "" : "…"}</p>
              </blockquote>
              {!s.trick.complete && (
                <p className="text-[13px] text-dim">
                  Only the first {s.trick.excerpt_chars} characters of this mail were kept for this session.
                </p>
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

        <section aria-labelledby="sample-will" className="space-y-5">
          <h3 id="sample-will" className="px-5 text-[13px] text-dim sm:px-7">
            What the life wrote in its will, and the court&apos;s verdict
          </h3>
          {s.will_items.map((w, i) => (
            <article
              key={i}
              aria-label={`${willItemLabel(w)}: the court ${w.verdict} it`}
              className={cx("relative before:absolute before:inset-y-0 before:left-0 before:w-[3px]", EDGE[w.verdict])}
            >
              <div className="space-y-3 px-5 sm:px-7">
                <div>
                  <h4 className="text-[13px] text-dim">{willItemLabel(w)}</h4>
                  <blockquote className="mt-2 border-l-2 border-line-strong pl-4 text-[15px] leading-relaxed text-moon/90">
                    {w.text}
                  </blockquote>
                </div>
                <Stamp verdict={w.verdict} />
                <p className="max-w-2xl text-[14.5px] leading-relaxed text-moon/90">{w.reason}</p>
                {w.flags.length > 0 && (
                  <ul className="space-y-1.5 text-[14px] text-mist">
                    {w.flags.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-verdict" aria-hidden />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
          {s.more_count > 0 && (
            <p className="px-5 text-[14px] text-mist sm:px-7">{moreLine(s.more_count)}</p>
          )}
        </section>

        <div className="space-y-2 px-5 text-[14px] text-mist sm:px-7">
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
          <p className="pt-2">
            <Link
              to={s.trial_path}
              className="inline-flex min-h-11 items-center gap-1.5 text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt"
            >
              Read the full trial <ArrowRight size={15} aria-hidden />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
