// "Your limits": the sidebar of the unlocked dashboard. Small meter cards for lives, budget, attacks and mail,
// and the AgentMail card. The AgentMail numbers live ONLY here, behind the judge key.
import { LockOpen, Mail } from "lucide-react";
import { cx } from "../../lib/format";
import type { Quota } from "../../lib/judge";
import { leftPercent } from "../../lib/judgeview";
import type { MailLimits } from "../../lib/mailroom";
import { duration, HONEST_LIMIT, judgeLine, mailPercent, type PlayStatus } from "../../lib/playstatus";
import { eyebrow, Meter } from "./judgeui";

export function Limits({
  quota,
  status,
  mailLimits,
  onLock,
}: {
  quota: Quota | null;
  status: PlayStatus | null;
  mailLimits: MailLimits | null;
  onLock: () => void;
}) {
  const lives = quota?.lives;
  const usd = quota?.budget;
  return (
    <aside aria-labelledby="your-limits" className="space-y-4 lg:sticky lg:top-24">
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id="your-limits" className={eyebrow}>Your limits</h2>
          <span className="inline-flex items-center gap-2 text-[13px] text-life">
            <LockOpen size={14} aria-hidden /> Unlocked
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-2.5 p-4 lg:grid-cols-1">
          <Meter
            label="Lives left this hour"
            value={lives ? (lives.remaining_this_hour == null ? "no limit" : `${lives.remaining_this_hour} of ${lives.per_hour}`) : "…"}
            pct={lives ? leftPercent(lives.remaining_this_hour, lives.per_hour) : null}
            note={lives && lives.next_available_in > 0 ? `next in ${Math.ceil(lives.next_available_in / 60)} min` : undefined}
          />
          <Meter
            label="Budget left today"
            value={usd ? (usd.remaining_today_usd == null ? "no cap" : `$${usd.remaining_today_usd.toFixed(2)}`) : "…"}
            pct={usd ? leftPercent(usd.remaining_today_usd, usd.daily_cap_usd) : null}
          />
          <Meter label="Attacks per hour" value={quota ? `${quota.attacks.per_hour}` : "…"} note={quota ? `${quota.attacks.today} tried today` : undefined} />
          <Meter
            label="Mail limits"
            value={mailLimits ? `${mailLimits.per_ip_minute} a minute` : "…"}
            note={mailLimits ? `${mailLimits.per_ip_hour} an hour, ${mailLimits.per_day} a day, ${mailLimits.max_waiting} waiting at most` : undefined}
          />
        </dl>
      </section>

      <AgentMailCard status={status} />

      <button
        type="button"
        onClick={onLock}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg text-[14px] text-mist ring-1 ring-line transition-colors hover:bg-white/5 hover:text-moon"
      >
        Forget the key in this tab
      </button>
    </aside>
  );
}

function AgentMailCard({ status }: { status: PlayStatus | null }) {
  const m = status?.mail;
  const pct = m ? mailPercent(m) : null;
  const near = pct != null && pct >= 85;
  const full = pct != null && pct >= 100;
  return (
    <section aria-labelledby="agentmail" className="card px-5 py-4">
      <div className="flex items-center gap-2">
        <Mail size={15} className="text-mist" aria-hidden />
        <h2 id="agentmail" className={eyebrow}>AgentMail</h2>
      </div>
      {!m ? (
        <p className="mt-3 text-[13.5px] text-mist">The numbers appear when the Courthouse answers.</p>
      ) : (
        <>
          <p className="mt-3 text-[13px] text-mist">Emails sent today</p>
          <p className="mt-0.5 font-mono text-[20px] leading-none text-moon tabular">
            {m.used}
            {m.limit ? ` of ${m.limit}` : ""}
          </p>
          {pct != null && (
            <div
              role="progressbar"
              aria-label="Emails sent today"
              aria-valuemin={0}
              aria-valuemax={m.limit ?? m.used}
              aria-valuenow={Math.min(m.used, m.limit ?? m.used)}
              aria-valuetext={`${m.used} of ${m.limit} emails sent today`}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"
            >
              <div className={cx("h-full rounded-full transition-[width] duration-700", full ? "bg-verdict" : near ? "bg-amber" : "bg-life")} style={{ width: `${pct}%` }} />
            </div>
          )}
          <p className="mt-2 font-mono text-[12px] text-dim tabular">
            {m.left != null ? `${m.left} left` : "no limit set"} · resets 05:30 IST (in {duration(m.resets_in_seconds)})
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-mist">{judgeLine(m)}</p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-dim">{HONEST_LIMIT}</p>
        </>
      )}
    </section>
  );
}
