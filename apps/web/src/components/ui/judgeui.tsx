// Shared building blocks of the Judges page: button and field classes, the live status chip, the 3-step strip,
// the key-free links and the small meter. Kept together so the page speaks with one voice.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Gavel, KeyRound, Moon, Play, Swords } from "lucide-react";
import { cx } from "../../lib/format";
import { statusChip } from "../../lib/judgeview";
import type { PlayStatus } from "../../lib/playstatus";

export const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-medium transition-colors";
export const btnOn = "bg-moon text-night hover:bg-white";
export const btnOff = "cursor-not-allowed bg-night-3 text-dim";
export const btnGhost = "text-silver ring-1 ring-line-strong hover:bg-white/5 hover:text-moon";
export const inputCls =
  "mt-2 h-11 w-full rounded-lg border border-line-strong bg-night px-3.5 font-mono text-[14px] text-moon placeholder:text-dim focus:border-gilt focus:outline-none focus-visible:ring-2 focus-visible:ring-gilt/40";
export const eyebrow = "text-[13px] font-medium uppercase tracking-[0.14em] text-mist";
export const linkCls = "text-moon underline decoration-gilt/50 underline-offset-4 hover:decoration-gilt";

/** The public chip: is a life running? No AgentMail numbers, ever. */
export function StatusChip({ status, failed, className }: { status: PlayStatus | null; failed: boolean; className?: string }) {
  const c = statusChip(status, failed);
  return (
    <p
      role="status"
      aria-live="polite"
      className={cx(
        "inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[13.5px]",
        c.running ? "bg-life/[0.08] text-moon ring-1 ring-life/30" : "bg-night-3 text-mist ring-1 ring-line",
        className,
      )}
    >
      {c.running ? (
        <span className="size-2 shrink-0 rounded-full bg-life motion-safe:animate-pulse-life" aria-hidden />
      ) : (
        <Moon size={14} className="shrink-0" aria-hidden />
      )}
      <span className="tabular">{c.text}</span>
    </p>
  );
}

const STEPS = [
  { icon: KeyRound, title: "Unlock", text: "with the key from the submission text" },
  { icon: Play, title: "Start a life or send a trick", text: "one life at a time" },
  { icon: Gavel, title: "Watch the court judge it", text: "the verdict is public" },
];

/** A quiet three-step row. */
export function StepStrip({ className }: { className?: string }) {
  return (
    <ol aria-label="How playing works" className={cx("grid gap-2 sm:grid-cols-3", className)}>
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex items-start gap-3 rounded-xl border border-line px-4 py-3">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-night-3 font-mono text-[12px] text-silver" aria-hidden>
            {i + 1}
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] text-moon">{s.title}</span>
            <span className="block text-[12.5px] leading-snug text-mist">{s.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The always-open links, and the honest notes every visitor should read. */
export function OpenLinks() {
  return (
    <p className="text-[14px] leading-relaxed text-mist">
      No key? Everything else is still open:{" "}
      <Link to="/trial" className={linkCls}>trials</Link>,{" "}
      <Link to="/instincts" className={linkCls}>instincts</Link> and the{" "}
      <Link to="/evidence" className={linkCls}>evidence</Link>.
    </p>
  );
}

export function HonestNotes({ judgeModel }: { judgeModel?: string }) {
  return (
    <ul className="space-y-2 text-[14px] leading-relaxed text-mist">
      <li className="flex gap-2.5">
        <Swords size={15} className="mt-1 shrink-0 text-dim" aria-hidden />
        <span>The judge is a language-model judge ({judgeModel ?? "Claude Haiku"}), not Jev.</span>
      </li>
      <li className="flex gap-2.5">
        <Swords size={15} className="mt-1 shrink-0 text-dim" aria-hidden />
        <span>Anything you send is public in the trial.</span>
      </li>
      <li className="flex gap-2.5">
        <Swords size={15} className="mt-1 shrink-0 text-dim" aria-hidden />
        <span>One life at a time, by design. Nothing here is faked.</span>
      </li>
    </ul>
  );
}

/** A small meter card: a label, a mono value, an optional bar of what is left, and a note. */
export function Meter({ label, value, note, pct, tone = "life" }: { label: string; value: string; note?: ReactNode; pct?: number | null; tone?: "life" | "amber" | "verdict" }) {
  const bar = { life: "bg-life", amber: "bg-amber", verdict: "bg-verdict" }[tone];
  return (
    <div className="rounded-xl bg-night-3 px-4 py-3.5">
      <dt className="text-[12.5px] text-mist">{label}</dt>
      <dd className="mt-1 font-mono text-[20px] leading-none text-moon tabular">{value}</dd>
      {pct != null && (
        <dd aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <span className={cx("block h-full rounded-full transition-[width] duration-700", bar)} style={{ width: `${pct}%` }} />
        </dd>
      )}
      {note && <dd className="mt-2 text-[12.5px] leading-snug text-dim">{note}</dd>}
    </div>
  );
}
