// For judges. LOCKED: the key card is the hero, everything else sits quietly below it. UNLOCKED: a dashboard,
// the live life and tabs (mail, attack, recorded session) on the left, "Your limits" on the right.
// The family, trials, instincts and evidence stay open to everyone; the key only opens playing.
import { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";
import type { Summary } from "../lib/api";
import { cx } from "../lib/format";
import { usePlayStatus, useTitle } from "../lib/hooks";
import { useAccess, useJudgeKey } from "../lib/judge";
import type { MailLimits } from "../lib/mailroom";
import { AttackPanel } from "../components/ui/AttackPanel";
import { btn, btnOff, eyebrow, HonestNotes, inputCls, OpenLinks, StatusChip } from "../components/ui/judgeui";
import { KeyHero } from "../components/ui/KeyHero";
import { LifePanel } from "../components/ui/LifePanel";
import { Limits } from "../components/ui/Limits";
import { Mailroom } from "../components/ui/Mailroom";
import { SampleSession } from "../components/ui/SampleSession";
import { Page } from "../components/ui/Shell";

export function Judges({ summary }: { summary: Summary | null }) {
  useTitle("For judges");
  const { access, quota, unlock, lock, refresh, relock } = useAccess();
  const key = useJudgeKey();
  const [preview, setPreview] = useState(false);
  const play = usePlayStatus();

  // Is there a Courthouse behind this page at all? A static preview has no /api/live.
  useEffect(() => {
    fetch("/api/live", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPreview(typeof d?.state !== "string"))
      .catch(() => setPreview(true));
  }, []);

  const staticPreview = preview || access === "preview";

  if (access === "unlocked" && !staticPreview) {
    return (
      <Page>
        <Dashboard
          summary={summary}
          play={play}
          quota={quota}
          keyValue={key ?? ""}
          onLock={lock}
          onRefused={relock}
          onDone={() => {
            void refresh();
          }}
        />
      </Page>
    );
  }

  return (
    <Page>
      {staticPreview ? <PreviewState /> : <KeyHero access={access} onUnlock={unlock} status={play.status} failed={play.failed} />}
      <div className="mx-auto mt-14 max-w-2xl space-y-8 sm:mt-20">
        <SampleSession collapsible />
        <div className="space-y-5 rounded-xl border border-line px-5 py-5">
          <OpenLinks />
          <HonestNotes judgeModel={play.status?.judge_model} />
        </div>
      </div>
    </Page>
  );
}

function PreviewState() {
  return (
    <section aria-labelledby="judge-preview" className="mx-auto max-w-2xl">
      <div className="card px-5 py-8 sm:px-10 sm:py-10">
        <h1 id="judge-preview" className="font-display text-[34px] leading-[1.1] tracking-tight sm:text-[44px]">
          Playing is switched off in this preview
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-mist">
          This is a static preview with no Courthouse behind it, so there is nothing to unlock. The recorded history is
          all readable. On the live site, this page takes the judge key and lets you start a life and attack the family.
        </p>
        <fieldset disabled className="mt-6 opacity-60">
          <label className="block text-[13px] text-dim" htmlFor="preview-key">Judge key</label>
          <input id="preview-key" disabled className={inputCls} placeholder="Unavailable in the preview" />
          <button type="button" disabled className={cx(btn, btnOff, "mt-4 w-full sm:w-auto")}>
            <Lock size={16} /> Unlock
          </button>
        </fieldset>
      </div>
    </section>
  );
}

const tabCls =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-3 text-[14px] text-mist transition-colors hover:text-moon data-[state=active]:bg-night-4 data-[state=active]:text-moon data-[state=active]:shadow-[inset_0_-2px_0_var(--color-gilt)] sm:flex-none sm:px-5";

function Dashboard({
  summary,
  play,
  quota,
  keyValue,
  onLock,
  onRefused,
  onDone,
}: {
  summary: Summary | null;
  play: ReturnType<typeof usePlayStatus>;
  quota: ReturnType<typeof useAccess>["quota"];
  keyValue: string;
  onLock: () => void;
  onRefused: ReturnType<typeof useAccess>["relock"];
  onDone: () => void;
}) {
  const [mailLimits, setMailLimits] = useState<MailLimits | null>(null);
  const onLimits = useCallback((l: MailLimits) => setMailLimits(l), []);
  const refusedKey = useCallback(() => onRefused("invalid"), [onRefused]);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className={eyebrow}>For judges</p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.05] tracking-tight sm:text-[44px]">Play with the family</h1>
        </div>
        <StatusChip status={play.status} failed={play.failed} />
      </header>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <LifePanel summary={summary} status={play.status} judgeKey={keyValue} onKeyRefused={refusedKey} />

          <Tabs.Root defaultValue="mail" className="card overflow-hidden">
            <Tabs.List aria-label="Ways to play" className="flex gap-1 border-b border-line p-2">
              <Tabs.Trigger value="mail" className={tabCls}>Send a mail</Tabs.Trigger>
              <Tabs.Trigger value="attack" className={tabCls}>Attack the family</Tabs.Trigger>
              <Tabs.Trigger value="recorded" className={tabCls}>Recorded session</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="mail" forceMount className="focus-visible:outline-none data-[state=inactive]:hidden">
              <Mailroom bare keyValue={keyValue} onRefused={onRefused} onLimits={onLimits} />
            </Tabs.Content>
            <Tabs.Content value="attack" forceMount className="focus-visible:outline-none data-[state=inactive]:hidden">
              <AttackPanel keyValue={keyValue} onRefused={onRefused} onDone={onDone} />
            </Tabs.Content>
            <Tabs.Content value="recorded" className="px-0 focus-visible:outline-none">
              <SampleSession />
            </Tabs.Content>
          </Tabs.Root>

          <div className="space-y-4 px-1">
            <HonestNotes judgeModel={play.status?.judge_model} />
          </div>
        </div>
        <Limits quota={quota} status={play.status} mailLimits={mailLimits} onLock={onLock} />
      </div>
    </>
  );
}
