// The "Live life" panel of the unlocked dashboard: the current generation's face, its stage (Waking, Living,
// Dying, On trial, Verdict), a countdown ring and the Start a life button. It uses the same /api/live polling
// and /api/lives start call as before (useLive); only the way it looks changed.
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Gavel, Loader2, Moon, Play } from "lucide-react";
import { FamilyFace } from "kinfaces/react";
import type { Live, Summary } from "../../lib/api";
import { cx } from "../../lib/format";
import { useLive, useNow } from "../../lib/hooks";
import { elapsedPercent, mmss, stageIndex, STAGES } from "../../lib/judgeview";
import { blockedNote, expectedWaitLine, lifeLine, trialNoteLine, type PlayStatus } from "../../lib/playstatus";
import { btn, btnOff, btnOn, eyebrow } from "./judgeui";

/** Local clock for a server-reported "seconds left": re-anchored on every poll, ticks every second. */
function useSecondsLeft(seconds: number | null | undefined, key: string) {
  const now = useNow();
  const anchor = useRef({ key: "", at: 0, seconds: 0 });
  if (seconds == null) return null;
  if (anchor.current.key !== key || anchor.current.seconds !== seconds) {
    anchor.current = { key, at: Date.now(), seconds };
  }
  return Math.max(0, Math.round(seconds - (now - anchor.current.at) / 1000));
}

export function LifePanel({
  summary,
  status,
  judgeKey,
  onKeyRefused,
}: {
  summary: Summary | null;
  status: PlayStatus | null;
  judgeKey: string | null;
  onKeyRefused: () => void;
}) {
  const { live, unavailable, starting, notice, start } = useLive(judgeKey, onKeyRefused);
  return (
    <section aria-labelledby="live-life" className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-6">
        <h2 id="live-life" className={eyebrow}>Live life</h2>
        <StateDot live={unavailable ? null : live} />
      </div>
      <div className="px-5 py-6 sm:px-7 sm:py-7" aria-live="polite">
        {!live && !unavailable ? (
          <p className="text-[14.5px] text-mist" role="status">Asking the Courthouse…</p>
        ) : unavailable || !live ? (
          <p className="text-[14.5px] leading-relaxed text-mist">
            Lives can't be started from here right now: no Courthouse answered. Everything recorded is still readable.
          </p>
        ) : (
          <Body live={live} summary={summary} status={status} starting={starting} notice={notice} start={start} />
        )}
      </div>
    </section>
  );
}

function StateDot({ live }: { live: Live | null }) {
  const s = live?.state;
  const [label, tone] =
    s === "waking" ? ["Waking", "bg-amber"]
    : s === "living" ? ["Alive", "bg-life"]
    : s === "on_trial" ? ["On trial", "bg-verdict"]
    : s === "idle" ? ["Asleep", "bg-dim"]
    : s === "cooling_down" ? ["Resting", "bg-dim"]
    : s === "budget_exhausted" || s === "paused" ? ["Closed", "bg-dim"]
    : ["Preview", "bg-dim"];
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-mist">
      <span className={cx("size-2 rounded-full", tone, (s === "living" || s === "waking") && "motion-safe:animate-pulse")} aria-hidden />
      {label}
    </span>
  );
}

/** A ring that drains with the life. `pct` is the share elapsed; null means "no countdown, just working". */
function Ring({ pct, children, tone }: { pct: number | null; children: React.ReactNode; tone: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-32 shrink-0 place-items-center sm:size-36">
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="6" className="stroke-white/[0.07]" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={pct == null ? c * 0.72 : c * (pct / 100)}
          className={cx(tone, "transition-[stroke-dashoffset] duration-1000 ease-linear", pct == null && "origin-center motion-safe:animate-spin")}
          style={pct == null ? { animationDuration: "2.4s" } : undefined}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

function Stepper({ index }: { index: number }) {
  return (
    <ol aria-label="Stages of a life" className="grid grid-cols-5 gap-1.5">
      {STAGES.map((s, i) => {
        const done = index > i;
        const active = index === i;
        return (
          <li key={s} aria-current={active ? "step" : undefined} className="min-w-0">
            <span
              className={cx(
                "block h-1 rounded-full",
                active ? "bg-gilt" : done ? "bg-life/60" : "bg-white/[0.08]",
                active && "motion-safe:animate-pulse",
              )}
              aria-hidden
            />
            <span
              className={cx(
                "mt-2 flex items-center gap-1 text-[12px] leading-tight sm:text-[12.5px]",
                active ? "font-medium text-gilt" : done ? "text-silver" : "text-dim",
              )}
            >
              {done && <Check size={12} className="shrink-0 text-life" aria-hidden />}
              <span className="min-w-0 break-words">{s}</span>
              {active && <span className="sr-only"> (now)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Body({
  live,
  summary,
  status,
  starting,
  notice,
  start,
}: {
  live: Live;
  summary: Summary | null;
  status: PlayStatus | null;
  starting: boolean;
  notice: string | null;
  start: () => void;
}) {
  const total = live.lifespan_seconds ?? 120;
  const left = useSecondsLeft(live.seconds_left, `${live.gen?.gen}`);
  const wait = useSecondsLeft(live.retry_after, `cool-${live.last_life?.gen}`);
  const liveNow = left == null ? live : { ...live, seconds_left: left };
  const index = stageIndex(liveNow);
  const g = live.gen ?? null;
  const last = live.last_life ?? null;
  const shown = g ?? (last ? { gen: last.gen, name: last.name } : null);
  const card = summary?.living && shown && summary.living.gen === shown.gen ? summary.living : null;
  const alive = live.state === "living" || live.state === "waking";
  const running = live.state === "waking" || live.state === "living" || live.state === "on_trial";
  const canStart = live.can_start && !starting && !running && live.state !== "cooling_down";
  const needKey = !!live.requires_key && !live.judge;
  const note = status ? [blockedNote(status), status.life.last_failure && !status.life.running ? status.life.last_failure : null].filter(Boolean) : [];

  const ringPct = live.state === "living" ? elapsedPercent(left, total) : null;
  const ringTone = live.state === "on_trial" ? "stroke-verdict" : live.state === "waking" ? "stroke-amber" : "stroke-life";

  return (
    <>
      {notice && live.state !== "idle" && (
        <p role="alert" className="mb-5 rounded-lg border border-amber/25 bg-amber/[0.06] px-3.5 py-2.5 text-[14px] text-amber">{notice}</p>
      )}
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        <Ring pct={running ? ringPct : 0} tone={ringTone}>
          {shown ? (
            <FamilyFace
              gen={shown.gen}
              life={alive ? "alive" : "sealed"}
              instincts={card?.genome_size_at_birth}
              size={64}
              title={`${shown.name}, generation ${shown.gen}${alive ? ", alive" : ""}`}
            />
          ) : (
            <Moon size={30} className="text-mist" aria-hidden />
          )}
        </Ring>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-[13px] text-dim">
            {live.state === "living" ? "Living now" : live.state === "waking" ? "Being born" : live.state === "on_trial" ? "Died, on trial" : shown ? "Last life" : "The family"}
          </p>
          <h3 className="mt-1 font-display text-[32px] leading-[1.05] tracking-tight sm:text-[38px]">
            {shown ? `${shown.name}` : "At rest"}
            {shown && <span className="ml-2 align-middle font-mono text-[14px] text-dim">gen {shown.gen}</span>}
          </h3>
          <p className="mt-2 font-mono text-[18px] text-moon tabular">
            {live.state === "living" && left != null
              ? `dies in ${mmss(left)}`
              : live.state === "waking"
                ? "being born"
                : live.state === "on_trial"
                  ? "the court is deciding"
                  : live.state === "cooling_down" && wait != null
                    ? `next life in ${mmss(wait)}`
                    : status
                      ? lifeLine(status.life).split(":")[0]
                      : "at rest"}
          </p>
        </div>
      </div>

      <div className="mt-7">
        <Stepper index={index} />
        {live.stage?.label && running && <p className="mt-3 text-[13px] text-mist">Now: {live.stage.label}.</p>}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        {needKey ? (
          <p className="text-[14px] text-amber">The Courthouse did not accept the key for this request. Forget it and enter it again.</p>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={!canStart}
            className={cx(btn, "w-full sm:w-auto", canStart ? btnOn : btnOff)}
          >
            {starting ? <Loader2 size={16} className="motion-safe:animate-spin" /> : <Play size={16} />}
            {starting ? "Waking it" : running ? "A life is under way" : live.state === "cooling_down" ? "Resting" : "Start a life"}
          </button>
        )}
        {live.state === "living" && g && (
          <Link to={`/gen/${g.gen}`} className="inline-flex min-h-11 items-center gap-1.5 text-[14.5px] text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt">
            Watch {g.name}'s life <ArrowRight size={15} aria-hidden />
          </Link>
        )}
        {last?.trial_gen && !running && (
          <Link to={`/trial/${last.trial_gen}`} className={cx(btn, "w-full ring-1 ring-line-strong hover:bg-white/5 sm:w-auto")}>
            <Gavel size={16} aria-hidden /> Read {last.name}'s trial
          </Link>
        )}
      </div>

      <div className="mt-6 space-y-1.5 border-t border-line pt-5 text-[13.5px] leading-relaxed text-mist">
        {status && <p className="text-[14.5px] text-moon">{lifeLine(status.life)}</p>}
        {status && expectedWaitLine(status.life) && <p>{expectedWaitLine(status.life)}</p>}
        {status && trialNoteLine(status.life) && <p>{trialNoteLine(status.life)}</p>}
        {note.map((n) => (
          <p key={n} className="text-[14px] text-amber">{n}</p>
        ))}
        {live.state === "living" && (
          <p>This life is shortened to about {total >= 90 ? `${Math.round(total / 60)} minutes` : `${total} seconds`}. Real emails, some of them tricks from our own test suite, are arriving now.</p>
        )}
        {status && (
          <p>
            One life at a time, by design: the Fly free plan allows {status.life.sprites_allowed} Sprites in all, and the Courthouse and one other
            Sprite already use two.
          </p>
        )}
      </div>
    </>
  );
}
