// The locked Judges page: the key card is the hero. Big headline, big monospace field, one primary button,
// one line of help, the live status chip, then a quiet three-step row. Everything else sits below the fold.
import { type FormEvent, useState } from "react";
import { KeyRound, Loader2, Lock } from "lucide-react";
import { cx } from "../../lib/format";
import type { Access } from "../../lib/judge";
import { KEY_PLACEHOLDER, keyProblem, normalizeKey, shapeNote, type PlayStatus } from "../../lib/playstatus";
import { btn, btnOff, btnOn, eyebrow, StatusChip, StepStrip } from "./judgeui";

export function KeyHero({
  access,
  onUnlock,
  status,
  failed,
}: {
  access: Access;
  onUnlock: (k: string) => Promise<void>;
  status: PlayStatus | null;
  failed: boolean;
}) {
  const [value, setValue] = useState("");
  const checking = access === "checking";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void onUnlock(value).then(() => setValue(""));
  };
  const problem = keyProblem(access === "invalid" || access === "disabled" || access === "throttled" ? access : null);
  const note = problem ? null : shapeNote(value);
  const closed = status ? !status.play.open : false;
  return (
    <section aria-labelledby="judge-locked" className="mx-auto max-w-2xl text-center">
      <p className={eyebrow}>Play with the family</p>
      <div className="card mt-4 px-5 py-8 text-left shadow-[0_24px_80px_-32px_rgb(217_180_106/0.25)] sm:px-10 sm:py-12">
        <form onSubmit={submit} aria-live="polite" className="flex flex-col items-center text-center">
          <span className="grid size-12 place-items-center rounded-full bg-gilt/10 text-gilt ring-1 ring-gilt/30" aria-hidden>
            <Lock size={20} />
          </span>
          <h1 id="judge-locked" className="mt-5 font-display text-[40px] leading-[1.05] tracking-tight sm:text-[56px]">
            Enter the judge key
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-mist">
            The key is in the submission text. It stays in this tab only.
          </p>
          {closed && (
            <p className="mt-4 w-full rounded-lg border border-amber/25 bg-amber/[0.06] px-3.5 py-2.5 text-left text-[14px] text-amber">
              Play is closed right now. You can still enter the key; it will work when play opens.
            </p>
          )}
          <label htmlFor="judge-key" className="mt-8 w-full text-left text-[13px] text-dim">Judge key</label>
          <input
            id="judge-key"
            name="judge-key"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={64}
            value={value}
            onChange={(e) => setValue(normalizeKey(e.target.value))}
            aria-invalid={!!problem}
            aria-describedby={cx("judge-key-help", problem && "judge-key-problem")}
            className="mt-2 h-14 w-full rounded-xl border border-line-strong bg-night px-4 text-center font-mono text-[15px] tracking-[0.04em] text-moon placeholder:text-dim focus:border-gilt focus:outline-none focus-visible:ring-2 focus-visible:ring-gilt/40 sm:h-16 sm:text-[20px]"
            placeholder={KEY_PLACEHOLDER}
          />
          <p id="judge-key-help" className="mt-2.5 min-h-5 text-[13px] text-dim">
            {note ?? "Spaces are removed and letters are made capital for you."}
          </p>
          {problem && (
            <p id="judge-key-problem" role="alert" className="mt-2 w-full rounded-lg border border-verdict/30 bg-verdict/[0.06] px-3.5 py-2.5 text-left text-[14px] text-verdict">
              {problem}
            </p>
          )}
          <button
            type="submit"
            disabled={checking || !value}
            className={cx(btn, "mt-5 h-14 w-full text-[16px]", checking || !value ? btnOff : btnOn)}
          >
            {checking ? <Loader2 size={18} className="motion-safe:animate-spin" /> : <KeyRound size={18} />}
            {checking ? "Checking" : "Unlock"}
          </button>
        </form>
        <div className="mt-6 flex justify-center">
          <StatusChip status={status} failed={failed} />
        </div>
      </div>
      <StepStrip className="mt-5 text-left" />
    </section>
  );
}
