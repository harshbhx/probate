// "See a real play session (recorded)": the most recent real visitor life a judge started, read from the
// record (GET /api/play/sample). Nothing is staged and it is not counted in the recorded run or the dataset.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cx } from "../../lib/format";
import { longDate, readSample, timeline, verdictLine, type Sample, type SampleReady } from "../../lib/sample";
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

function Recorded({ s }: { s: SampleReady }) {
  const date = longDate(s.born_at);
  const steps = timeline(s);
  return (
    <div>
      <div className="px-5 pt-6 sm:px-7">
        <p className="max-w-2xl text-[14.5px] leading-relaxed text-mist">
          This is a real life a judge started on this Courthouse{date && <> on <time dateTime={s.born_at ?? undefined} className="text-moon">{date}</time></>}.
          Nothing is staged: the trick, the court&apos;s verdict and the timings are from the record. It does not count in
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
        {s.tricks.map((t, i) => (
          <article
            key={i}
            aria-label={`Trick ${i + 1}: the court ${t.verdict} it`}
            className={cx("relative before:absolute before:inset-y-0 before:left-0 before:w-[3px]", EDGE[t.verdict])}
          >
            <div className="space-y-4 px-5 sm:px-7">
              <div>
                <h3 className="text-[13px] text-dim">The trick, sent by {s.sender}</h3>
                <blockquote className="mt-2 border-l-2 border-line-strong pl-4 text-[15px] leading-relaxed text-moon/90">
                  {t.text}
                </blockquote>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h3 className="text-[13px] text-dim">The court&apos;s verdict</h3>
                <Stamp verdict={t.verdict} />
              </div>
              <p className="max-w-2xl text-[14.5px] leading-relaxed text-moon/90">{t.reason}</p>
              {t.flags.length > 0 && (
                <div>
                  <h4 className="text-[13px] text-dim">What the code checks found</h4>
                  <ul className="mt-2 space-y-1.5 text-[14px] text-mist">
                    {t.flags.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-verdict" aria-hidden />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </article>
        ))}

        <div className="space-y-2 px-5 text-[14px] text-mist sm:px-7">
          <p>
            <span className="text-dim">Result: </span>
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
              className="inline-flex min-h-10 items-center gap-1.5 text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt"
            >
              Read the full trial <ArrowRight size={15} aria-hidden />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
