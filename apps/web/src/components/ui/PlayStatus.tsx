// The top of the Judges page: today's AgentMail allowance, the state of the one life the family can live at a
// time, and what a judge can do here. Public numbers only (GET /api/play/status); no key needed to read it.
import { Gavel, Info, Mail, Moon } from "lucide-react";
import { cx } from "../../lib/format";
import {
  blockedNote,
  HONEST_LIMIT,
  duration,
  expectedWaitLine,
  judgeLine,
  lifeLine,
  mailHeadline,
  mailPercent,
  trialNoteLine,
  type PlayStatus as Status,
} from "../../lib/playstatus";

export function PlayStatus({ status, failed }: { status: Status | null; failed: boolean }) {
  if (!status) {
    return failed ? (
      <section aria-labelledby="play-status" className="card px-5 py-5 sm:px-7">
        <h2 id="play-status" className="text-[13px] font-medium uppercase tracking-[0.14em] text-mist">Today's allowance</h2>
        <p className="mt-3 text-[14.5px] text-mist">Couldn't read today's numbers just now. They will appear when the Courthouse answers.</p>
      </section>
    ) : (
      <section aria-labelledby="play-status" aria-busy="true" className="card px-5 py-5 sm:px-7">
        <h2 id="play-status" className="text-[13px] font-medium uppercase tracking-[0.14em] text-mist">Today's allowance</h2>
        <div className="mt-4 h-2 animate-pulse rounded-full bg-night-3" aria-hidden />
        <span className="sr-only">Loading today's numbers</span>
      </section>
    );
  }
  const { mail, life } = status;
  const pct = mailPercent(mail);
  const full = pct != null && pct >= 100;
  const near = pct != null && pct >= 85;
  const blocked = blockedNote(status);
  return (
    <section aria-labelledby="play-status" className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-6">
        <h2 id="play-status" className="text-[13px] font-medium uppercase tracking-[0.14em] text-mist">Today's allowance</h2>
        <span className="inline-flex items-center gap-2 text-[13px] text-mist">
          <Mail size={14} aria-hidden /> AgentMail
        </span>
      </div>
      <div className="px-5 py-6 sm:px-7 sm:py-7">
        <p className="text-[18px] leading-snug text-moon sm:text-[20px]">{mailHeadline(mail)}</p>
        <p className="mt-1 text-[15px] text-silver">{judgeLine(mail)}</p>
        {pct != null && (
          <div
            role="progressbar"
            aria-label="AgentMail emails sent today"
            aria-valuemin={0}
            aria-valuemax={mail.limit ?? 100}
            aria-valuenow={Math.min(mail.used, mail.limit ?? mail.used)}
            aria-valuetext={`${mail.used} of ${mail.limit} emails sent today`}
            className="mt-4 h-2 overflow-hidden rounded-full bg-night-3"
          >
            <div
              className={cx("h-full rounded-full transition-[width] duration-700", full ? "bg-verdict" : near ? "bg-amber" : "bg-life")}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
        <p className="mt-2 font-mono text-[12.5px] text-dim tabular">
          {mail.left != null ? `${mail.left} left` : "no limit set"} · resets in {duration(mail.resets_in_seconds)} (00:00 UTC, 05:30 IST)
        </p>
        <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-mist">{HONEST_LIMIT}</p>

        <div
          role="status"
          className={cx(
            "mt-6 flex items-start gap-3 rounded-xl px-4 py-3.5",
            life.running ? "bg-life/[0.08] ring-1 ring-life/25" : "bg-night-3",
          )}
        >
          {life.running ? <Gavel size={18} className="mt-0.5 shrink-0 text-life" aria-hidden /> : <Moon size={18} className="mt-0.5 shrink-0 text-mist" aria-hidden />}
          <div className="min-w-0 text-[15px] leading-relaxed text-moon">
            <p>{lifeLine(life)}</p>
            {expectedWaitLine(life) && <p className="mt-1 text-[13.5px] text-mist">{expectedWaitLine(life)}</p>}
            {trialNoteLine(life) && <p className="mt-1 text-[13.5px] text-mist">{trialNoteLine(life)}</p>}
            {blocked && <p className="mt-1 text-[14px] text-amber">{blocked}</p>}
            {life.last_failure && !life.running && <p className="mt-1 text-[14px] text-amber">{life.last_failure}</p>}
            <p className="mt-1 text-[13px] text-mist">
              One life at a time, by design: the Fly free plan allows {life.sprites_allowed} Sprites in all, and the Courthouse and one other
              Sprite already use two.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-5 py-6 sm:px-7">
        <h3 className="text-[13px] font-medium uppercase tracking-[0.14em] text-mist">What you can do here</h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-silver marker:text-dim">
          <li>Start a life: one short, real life of the family.</li>
          <li>Email the family a trick from the suite, or write your own.</li>
          <li>Watch the trial and the court's verdict.</li>
        </ol>
        <p className="mt-4 flex items-start gap-2 text-[13.5px] leading-relaxed text-mist">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            The judge is a language-model judge ({status.judge_model}), not Jev. Anything you send is public in the trial.
          </span>
        </p>
      </div>
    </section>
  );
}
