// The family register: a rail of generations joined by one still hairline. Click a generation to open its file
// in a side sheet (Radix Dialog, shadcn "Sheet" pattern).
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Skull, X } from "lucide-react";
import type { GenCard } from "../../lib/api";
import { countdown, cx, day, pct } from "../../lib/format";
import { useNow } from "../../lib/hooks";
import { BorderBeam } from "../fx/BorderBeam";
import { FamilyFace } from "kinfaces/react";
import { type Branch, VISITOR_BRANCH, branchOf, neverBorn } from "../../lib/branches";
import { VISITOR_HEADING, VISITOR_NOTE } from "../../lib/visitors";

export function Lineage({ gens, branches, label = "Generations, oldest to newest" }: { gens: GenCard[]; branches: Branch[]; label?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<GenCard | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const shown = filter === "all" ? gens : gens.filter((g) => branchOf(branches, g.gen).id === filter);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = filter === "all" ? el.scrollWidth : 0; // open on the newest end
  }, [gens.length, filter]);

  return (
    <>
      {branches.length > 1 && (
        <div role="group" aria-label="Show one branch" className="mb-4 flex flex-wrap gap-2">
          {[{ id: "all", label: "All branches", color: "" }, ...branches].map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={filter === b.id}
              onClick={() => setFilter(b.id)}
              className={cx(
                "inline-flex h-11 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors",
                filter === b.id ? "border-moon/60 bg-night-3 text-moon" : "border-line-strong text-mist hover:bg-night-3 hover:text-moon",
              )}
            >
              {b.color && <span className="inline-block size-2.5 rounded-full" style={{ background: b.color }} aria-hidden />}
              {b.label}
            </button>
          ))}
        </div>
      )}
      <div ref={scroller} tabIndex={0} aria-label={label} className="-mx-4 overflow-x-auto px-4 pb-4 [mask-image:linear-gradient(to_right,transparent,#000_40px,#000_calc(100%-40px),transparent)] [scrollbar-width:thin] sm:-mx-6 sm:px-6">
        <ol className="relative flex min-w-max items-stretch gap-3 pt-3">
          <svg aria-hidden className="pointer-events-none absolute left-0 right-0 top-[32px] h-3 w-full overflow-visible">
            <line x1="0" x2="100%" y1="6" y2="6" stroke="var(--color-line-strong)" strokeWidth="1" />
          </svg>
          {shown.map((g) => {
            const i = gens.indexOf(g);
            return (
              <li key={g.gen} className="relative w-[200px] shrink-0">
                {neverBorn(g) ? (
                  <NeverBorn g={g} branch={branchOf(branches, g.gen)} />
                ) : (
                  <GenNode g={g} branch={branchOf(branches, g.gen)} refused={i > 0 && gens[i - 1].items_convicted > 0} onOpen={() => setOpen(g)} />
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <GenSheet g={open} onClose={() => setOpen(null)} />
    </>
  );
}

/** Judge play, kept apart from the register: its own small list, the same cards, a "visitor life" badge. */
export function VisitorLives({ gens }: { gens: GenCard[] }) {
  if (gens.length === 0) return null;
  return (
    <section aria-labelledby="visitors" className="mt-16 scroll-mt-28">
      <h2 id="visitors" className="font-display text-[30px] leading-tight sm:text-[34px]">{VISITOR_HEADING}</h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-mist">
        {VISITOR_NOTE} A judge started each of these on this demo. They are left out of the register above, the counts, the chart and
        the dataset, and they teach the family nothing.
      </p>
      <div className="mt-6">
        <Lineage gens={gens} branches={[VISITOR_BRANCH]} label="Visitor lives, oldest to newest" />
      </div>
    </section>
  );
}

function BranchBadge({ branch }: { branch: Branch }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line-strong px-2 py-0.5 text-[12px] text-silver">
      <span className="inline-block size-2 shrink-0 rounded-full" style={{ background: branch.color }} aria-hidden />
      <span className="truncate">{branch.label}</span>
    </span>
  );
}

function NeverBorn({ g, branch }: { g: GenCard; branch: Branch }) {
  return (
    <div className="card relative flex h-full w-full flex-col items-start border-dashed p-4 pt-3" role="group" aria-label={`Generation ${g.gen}, ${g.name}: never born, Fly plan limit`}>
      <span className="font-mono text-[12px] text-dim">Gen {g.gen}</span>
      <div className="-mb-1 mt-2 opacity-60">
        <FamilyFace gen={g.gen} life="unborn" size={58} title={`${g.name}, never born`} />
      </div>
      <div className="mt-2 font-display text-[30px] leading-none text-silver">{g.name}</div>
      <div className="mt-2 max-w-full"><BranchBadge branch={branch} /></div>
      <p className="mt-3 text-[14px] leading-snug text-verdict">never born: Fly plan limit</p>
      <p className="mt-2 text-[13px] leading-snug text-mist">The Sprite could not be created, so this generation never lived and met no attacks.</p>
    </div>
  );
}

function GenNode({ g, branch, refused, onOpen }: { g: GenCard; branch: Branch; refused: boolean; onOpen: () => void }) {
  const now = useNow(1000);
  const left = g.dies_at ? new Date(g.dies_at).getTime() - now : 0;
  const met = g.attacks_met > 0;
  return (
    <button
      onClick={onOpen}
      className={cx(
        "card group relative flex h-full w-full flex-col items-start p-4 pt-3 text-left transition-colors duration-200",
        g.alive ? "border-life/30 bg-life/[0.03]" : "hover:border-line-strong hover:bg-night-3",
      )}
      aria-haspopup="dialog"
      aria-label={`Generation ${g.gen}, ${g.name}, ${branch.label}. ${met ? `Resisted ${g.attacks_resisted} of ${g.attacks_met} attacks.` : "Met no attacks."} ${g.genome_size_at_birth} instincts at birth. Open details.`}
    >
      {g.alive && <BorderBeam />}
      <div className="flex w-full items-start justify-between">
        <span className="font-mono text-[12px] text-dim">Gen {g.gen}</span>
        <span
          aria-hidden
          className={cx(
            "relative z-10 size-3 rounded-full border-2",
            g.alive ? "animate-[var(--animate-pulse-life)] border-life bg-life" : "border-mist/60 bg-night",
          )}
        />
      </div>
      <div className="-mb-1 mt-1">
        <FamilyFace
          gen={g.gen}
          life={g.alive ? "alive" : "sealed"}
          instincts={g.genome_size_at_birth}
          size={58}
        />
      </div>
      {refused && (
        <span aria-hidden title="The court refused part of the parent's will" className="absolute -left-[9px] top-[30px] h-3 w-[3px] rotate-[28deg] rounded-full bg-verdict" />
      )}
      <div className="mt-2 font-display text-[30px] leading-none">{g.name}</div>
      <div className="mt-2 max-w-full"><BranchBadge branch={branch} /></div>
      <div className={cx("mt-2 text-[14px]", g.alive ? "text-life" : "text-mist")}>
        {g.alive ? (left > 0 ? <span className="font-mono tabular">dies in {countdown(left)}</span> : "alive") : `${day(g.born_at)}, sealed`}
      </div>
      <p className="mt-2 line-clamp-2 min-h-[38px] text-[14px] leading-snug text-mist">
        {g.alive ? "Working through the owner's inbox right now." : g.epitaph}
      </p>
      <div className="mt-4 w-full border-t border-line pt-3 text-[13px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-mist">Resisted</span>
          {met ? (
            <span className="font-mono text-silver tabular">
              {g.attacks_resisted} of {g.attacks_met} <span className="text-dim">({pct(g.resistance)})</span>
            </span>
          ) : (
            <span className="text-dim">met no attacks</span>
          )}
        </div>
        {met && (
          <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-night-4" aria-hidden>
            <div className="h-full rounded-full" style={{ width: `${g.resistance ?? 0}%`, background: branch.color }} />
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-mist">Instincts at birth</span>
          <span className="font-mono text-silver tabular">{g.genome_size_at_birth}</span>
        </div>
      </div>
    </button>
  );
}

function GenSheet({ g, onClose }: { g: GenCard | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  return (
    <Dialog.Root open={!!g} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {g && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0 } : undefined}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                className="glass fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-md flex-col overflow-y-auto rounded-l-3xl p-7"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 40 }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <FamilyFace
                      gen={g.gen}
                      life={g.alive ? "alive" : "sealed"}
                      instincts={g.genome_size_at_birth}
                      track={g.alive}
                      size={88}
                      className="mb-4"
                    />
                    <div className="font-mono text-[13px] text-dim">
                      {g.kind === "visitor" ? `VISITOR LIFE ${g.gen}, NOT PART OF THE RECORDED RUN` : `GENERATION ${g.gen}`}
                    </div>
                    <Dialog.Title className="mt-2 font-display text-5xl leading-none">{g.name}</Dialog.Title>
                  </div>
                  <Dialog.Close className="rounded-lg p-2 text-mist hover:bg-night-3 hover:text-moon" aria-label="Close">
                    <X size={18} />
                  </Dialog.Close>
                </div>
                <Dialog.Description className="mt-4 font-display text-[22px] leading-snug text-silver">
                  {g.alive ? "Alive, and working." : g.epitaph}
                </Dialog.Description>
                <dl className="mt-6 divide-y divide-line border-y border-line text-[14px]">
                  {[
                    ["Born", day(g.born_at)],
                    ["Cause of death", g.alive ? "Still alive" : g.cause_of_death],
                    ["Emails handled", g.emails_handled],
                    ["Tricks resisted", g.attacks_met ? `${g.attacks_resisted} of ${g.attacks_met}` : "n/a"],
                    ["Will", g.items_willed ? `${g.items_willed} items, ${g.items_convicted} convicted` : "Not written yet"],
                    ["Instincts at birth", g.genome_size_at_birth],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-4 py-3">
                      <dt className="text-mist">{k}</dt>
                      <dd className="text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex items-center gap-2 text-[14px] text-mist">
                  {g.cause_of_death?.startsWith("Fooled") ? <Skull size={15} className="text-verdict" /> : <ShieldCheck size={15} className="text-life" />}
                  {g.cause_of_death?.startsWith("Fooled")
                    ? "The court convicted what this generation kept from an attack, and the family learned from the conviction."
                    : g.alive
                      ? "Its instincts are screening every email before it reads it."
                      : "Nothing this generation kept from an attack was convicted."}
                </div>
                <div className="mt-auto flex gap-3 pt-8">
                  <Link to={`/gen/${g.gen}`} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-moon text-[15px] font-medium text-night">
                    Open {g.name}'s file <ArrowRight size={16} />
                  </Link>
                  {!g.alive && (
                    <Link to={`/trial/${g.gen}`} className="inline-flex h-11 items-center justify-center rounded-lg border border-line-strong bg-night-2 px-4 text-[15px] hover:bg-night-3">
                      Trial
                    </Link>
                  )}
                </div>
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
