// It's all open: the packages anyone can install, and the open data on Hugging Face with the verifier.
// Every name, registry and description is as published.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { box, Card, Head, In, Label, Lit, Node, Stage } from "../ui";

const PKGS = [
  { name: "probate-court-checks", where: "PyPI", cmd: "pip install probate-court-checks", what: "The court's code checks for prompt injection and memory poisoning. No dependencies. Command: probate-check.", f: 0.28 },
  { name: "probate-memory-court", where: "PyPI", cmd: "uvx probate-memory-court serve", what: "The memory court: an MCP server that puts every memory on trial before it is kept.", f: 0.4 },
  { name: "probate-client", where: "npm, PyPI", cmd: "npm install probate-client", what: "Typed clients for the Courthouse's public API, in TypeScript and Python.", f: 0.72 },
  { name: "probate-mcp", where: "npm", cmd: "npx -y probate-mcp", what: "A read-only MCP server over the Courthouse: the family, its trials and its evidence.", f: 0.84 },
];
const HF = [
  { kind: "Dataset", id: "probate-real-run", what: "49 generations on Fly Sprites, four branches, and a verifier for every claim", f: 0.3 },
  { kind: "Dataset", id: "probate-attack-suite", what: "attacks on agent memory with harmless twins; example domains only", f: 0.52 },
  { kind: "Dataset", id: "probate-expert-suite", what: "24 unseen attacks and 12 harmless twins", f: 0.6 },
  { kind: "Dataset", id: "probate-simulated-runs", what: "simulated runs, kept apart from the real run", f: 0.72 },
  { kind: "Space", id: "probate-family", what: "the family, animated", f: 0.8 },
];
const BX = 120, HX = 2160;

export const Open: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const l1 = cue(s, 1);
  const title = t < l1 - 0.2 ? "It's all open." : "The data, and the verifier.";
  return (
    <Stage
      cam={[
        { t: 0, x: BX + 900, y: 600, s: 1.22 },
        { t: 1.4, x: BX + 900, y: 590, s: 1.02 },
        { t: l1 - 0.5, x: BX + 920, y: 592, s: 1.05 },
        { t: l1 + 0.6, x: HX + 900, y: 560, s: 0.95 },
        { t: l1 + 6, x: HX + 920, y: 566, s: 1.0 },
      ]}
      hud={<Head title={title} at={t < l1 - 0.2 ? 0.3 : l1} note="PyPI, npm and Hugging Face" />}
    >
      {/* ---------- the packages ---------- */}
      {PKGS.map((p, i) => {
        const at = within(s, 0, p.f);
        const x = BX + (i % 2) * 920, y = 280 + Math.floor(i / 2) * 330;
        return (
          <React.Fragment key={p.name}>
            <In at={0.3 + i * 0.12} x={x} y={y} w={880} h={290} from={i % 2 ? "right" : "left"} dim={0.45 + 0.55 * prog(frame, at - 0.1, 0.4)}>
              <Card x={0} y={0} w={880} h={290}>
                <div style={{ padding: "26px 32px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>{p.name}</span>
                    <Label color={C.gilt}>{p.where}</Label>
                  </div>
                  <div style={{ marginTop: 16, padding: "10px 16px", borderRadius: 10, background: C.night, border: `2px solid ${C.line}`, font: `400 22px/28px ${F.mono}`, color: C.moon }}>
                    <span style={{ color: C.dim }}>{p.cmd.startsWith("apify") ? "" : "$ "}</span>{p.cmd}
                  </div>
                  <div style={{ marginTop: 16, font: `400 24px/32px ${F.sans}`, color: C.silver }}>{p.what}</div>
                </div>
              </Card>
            </In>
            <Lit x={x} y={y} w={880} h={290} at={at} />
          </React.Fragment>
        );
      })}

      {/* ---------- Hugging Face ---------- */}
      <In at={l1 - 0.3} x={HX} y={250} w={1760} h={680} from="flip">
        <Card x={0} y={0} w={1760} h={680}>
          <div style={{ height: 56, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `2px solid ${C.line}` }}>
            {[0, 1, 2].map((i) => <i key={i} style={{ width: 13, height: 13, borderRadius: 7, background: C.line2 }} />)}
            <span style={{ marginLeft: 18, padding: "5px 18px", borderRadius: 9, background: C.night3, font: `400 21px/26px ${F.mono}`, color: C.mist }}>huggingface.co/collections/harshbhx/probate</span>
          </div>
          <div style={{ padding: "24px 36px 0" }}>
            <div style={{ font: `400 46px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>Probate</div>
            <div style={{ marginTop: 4 }}><Label>a collection by harshbhx: open data from the family, labelled evidence, not proof</Label></div>
          </div>
          {HF.map((r, i) => {
            const on = prog(frame, within(s, 1, r.f) - 0.1, 0.35);
            return (
              <div key={r.id} style={{ position: "absolute", left: 36, right: 36, top: 176 + i * 92, height: 78, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 24px", borderRadius: 14, border: `2px solid ${on > 0.5 ? C.gilt : C.line}`, background: C.night2, opacity: prog(frame, l1 + i * 0.08, 0.35) }}>
                <span style={{ width: 120, flex: "none" }}><Label color={r.kind === "Space" ? C.life : C.gilt}>{r.kind}</Label></span>
                <span style={{ width: 560, flex: "none", font: `400 26px/1 ${F.mono}`, color: C.moon }}>harshbhx/{r.id}</span>
                <span style={{ font: `400 23px/30px ${F.sans}`, color: C.silver }}>{r.what}</span>
              </div>
            );
          })}
        </Card>
      </In>
      <Node x={HX + 880} y={935} at={within(s, 1, 0.9)} />
      <In at={within(s, 1, 0.9)} x={HX + 530} y={960} w={700} from="pop" style={{ textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "10px 20px", borderRadius: 10, border: `2px solid ${C.life}`, font: `400 22px/28px ${F.mono}`, color: C.life }}>python -I scripts/verify_real_run.py: 149 claims hold</span>
      </In>
    </Stage>
  );
};
