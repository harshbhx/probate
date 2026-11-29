// What I built along the way, beyond the agent: kinfaces (every face in this film), the packages, Page
// Court, and the open data on Hugging Face. Every name, registry and description is as published.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Face, type FaceKey, Head, In, Label, Lit, Node, Pulse, Stage } from "../ui";

const LINE = Array.from({ length: 12 }, (_, i) => ({ g: i + 1, x: 230 + (i % 6) * 250, y: i < 6 ? 360 : 640 }));
const PKGS = [
  { name: "probate-court-checks", where: "PyPI", cmd: "pip install probate-court-checks", what: "Dependency-free checks that flag prompt injection and memory poisoning. Command: probate-check.", f: 0.02 },
  { name: "probate-memory-court", where: "PyPI", cmd: "pip install probate-memory-court", what: "An MCP server that puts every memory on trial before it is kept.", f: 0.3 },
  { name: "Page Court", where: "Apify Store", cmd: "apify.com/harsh_bhanu/page-court", what: "The court’s checks for web pages: it reports anything aimed at an agent.", f: 0.66 },
  { name: "probate-mcp, probate-client", where: "npm, PyPI", cmd: "npm install probate-mcp", what: "A read-only MCP server and typed clients for the Courthouse API.", f: 0.9 },
];
const HF = [
  { kind: "Dataset", id: "probate-real-run", what: "49 generations on Fly Sprites, four branches, and a verifier for every claim", f: 0.42 },
  { kind: "Dataset", id: "probate-attack-suite", what: "attacks on agent memory with harmless twins; example domains only", f: 0.62 },
  { kind: "Dataset", id: "probate-expert-suite", what: "24 unseen attacks and 12 harmless twins", f: 0.68 },
  { kind: "Dataset", id: "probate-simulated-runs", what: "simulated runs, kept apart from the real run", f: 0.8 },
  { kind: "Space", id: "probate-family", what: "the family, animated", f: 0.86 },
];
const BX = 2060, HX = 4140;

export const Built: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const l1 = cue(s, 1), l2 = cue(s, 2), l3 = cue(s, 3);
  const pair = within(s, 1, 0.62); // "every child really inherits its parent's face"
  const title = t < l1 - 0.2 ? "I built more than an agent." : t < l2 - 0.2 ? "kinfaces: every face in this film." : t < l3 - 0.2 ? "Packages anyone can use." : "All of it, open on Hugging Face.";
  const titleAt = t < l1 - 0.2 ? 0.3 : t < l2 - 0.2 ? l1 : t < l3 - 0.2 ? l2 : l3;
  return (
    <Stage
      cam={[
        { t: 0, x: 960, y: 560, s: 1.3 },
        { t: l1 - 0.2, x: 960, y: 560, s: 1.06 },
        { t: pair - 0.6, x: 960, y: 560, s: 1.02 },
        { t: pair + 0.3, x: 1110, y: 520, s: 1.55 },
        { t: l2 - 0.5, x: 1120, y: 520, s: 1.6 },
        { t: l2 + 0.6, x: BX + 900, y: 590, s: 1.02 },
        { t: l3 - 0.5, x: BX + 920, y: 592, s: 1.05 },
        { t: l3 + 0.6, x: HX + 900, y: 600, s: 1.04 },
        { t: l3 + 6, x: HX + 920, y: 604, s: 1.09 },
      ]}
      hud={<Head title={title} at={titleAt} note="npm, PyPI, the Apify Store and Hugging Face" />}
    >
      {/* ---------- kinfaces: a family line, each face from its parent's ---------- */}
      {LINE.slice(0, -1).map((a, i) => {
        const b = LINE[i + 1];
        const d = a.y === b.y ? `M ${a.x + 62} ${a.y + 60} H ${b.x + 58}` : `M ${a.x + 60} ${a.y + 124} C ${a.x + 60} ${a.y + 210}, ${b.x + 60} ${b.y - 90}, ${b.x + 60} ${b.y - 4}`;
        return <Beam key={i} d={d} at={0.6 + i * 0.17} dur={0.35} color={C.line2} packet={false} />;
      })}
      {LINE.map((p, i) => (
        <React.Fragment key={p.g}>
          <In at={0.4 + i * 0.17} x={p.x} y={p.y} w={120} h={120} from="pop">
            <Face k={`${p.g}-alive-idle` as FaceKey} size={120} />
          </In>
          <div style={{ ...box(p.x - 20, p.y + 128, 160), textAlign: "center", ...fade(frame, 0.6 + i * 0.17) }}><Label>gen {p.g}</Label></div>
        </React.Fragment>
      ))}
      {/* one parent and its child, side by side */}
      {[LINE[2], LINE[3]].map((p, k) => (
        <React.Fragment key={k}>
          <Pulse x={p.x + 60} y={p.y + 60} r={70} at={pair + k * 0.2} grow={0.6} />
          <div style={{ ...box(p.x - 14, p.y - 14, 148, 148), boxSizing: "border-box", borderRadius: 74, border: `3px solid ${C.gilt}`, opacity: prog(frame, pair + k * 0.2, 0.3) * (1 - prog(frame, l2 - 0.3, 0.4)), transform: `scale(${prog(frame, pair + k * 0.2, 0.4, back)})` }} />
        </React.Fragment>
      ))}
      <In at={pair + 0.5} x={LINE[2].x - 30} y={LINE[2].y + 168} w={440} from="pop" dim={1 - prog(frame, l2 - 0.3, 0.4)}>
        <div style={{ textAlign: "center" }}><Label color={C.gilt}>parent and child: the same family face</Label></div>
      </In>
      <In at={l1 + 0.6} x={230} y={880} w={1500} from="up" style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
        <span style={{ font: `400 46px/1 ${F.serif}`, letterSpacing: "-0.02em" }}>kinfaces</span>
        <span style={{ padding: "6px 14px", borderRadius: 8, border: `2px solid ${C.line2}`, font: `400 20px/1 ${F.mono}`, color: C.silver }}>npm install kinfaces</span>
        <Label>deterministic faces for a family line, drawn for Probate</Label>
      </In>

      {/* ---------- the packages ---------- */}
      {PKGS.map((p, i) => {
        const at = within(s, 2, p.f);
        const x = BX + (i % 2) * 920, y = 280 + Math.floor(i / 2) * 330;
        return (
          <React.Fragment key={p.name}>
            <In at={l2 - 0.3 + i * 0.1} x={x} y={y} w={880} h={290} from={i % 2 ? "right" : "left"} dim={0.45 + 0.55 * prog(frame, at - 0.1, 0.4)}>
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
      <In at={l3 - 0.3} x={HX} y={250} w={1760} h={680} from="flip">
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
            const on = prog(frame, within(s, 3, r.f) - 0.1, 0.35);
            return (
              <div key={r.id} style={{ position: "absolute", left: 36, right: 36, top: 176 + i * 92, height: 78, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, padding: "0 24px", borderRadius: 14, border: `2px solid ${on > 0.5 ? C.gilt : C.line}`, background: C.night2, opacity: prog(frame, l3 + i * 0.08, 0.35) }}>
                <span style={{ width: 120, flex: "none" }}><Label color={r.kind === "Space" ? C.life : C.gilt}>{r.kind}</Label></span>
                <span style={{ width: 560, flex: "none", font: `400 26px/1 ${F.mono}`, color: C.moon }}>harshbhx/{r.id}</span>
                <span style={{ font: `400 23px/30px ${F.sans}`, color: C.silver }}>{r.what}</span>
              </div>
            );
          })}
        </Card>
      </In>
      <Node x={HX + 880} y={935} at={within(s, 3, 0.9)} />
      <In at={within(s, 3, 0.9)} x={HX + 530} y={960} w={700} from="pop" style={{ textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "10px 20px", borderRadius: 10, border: `2px solid ${C.life}`, font: `400 22px/28px ${F.mono}`, color: C.life }}>python -I scripts/verify_real_run.py: 149 claims hold</span>
      </In>
    </Stage>
  );
};
