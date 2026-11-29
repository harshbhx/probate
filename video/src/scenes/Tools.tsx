// Every tool Probate reaches, by name, and the one way it reaches all of them: a generation's Sprite
// in the middle, the ring of Sprites connectors around it, and seven spokes that light as each is named.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Face, In, Label, Line, Lit, Node, Pulse, Seal, Stage } from "../ui";

const TOOLS = [
  { name: "Fly.io Sprites", role: "A computer for every life, and the Courthouse.", proof: "used in the recorded runs" },
  { name: "AgentMail", role: "The family’s real inbox: mail in, replies out.", proof: "used in the recorded runs" },
  { name: "Box", role: "The family archive: wills, verdicts, obituaries.", proof: "used in the recorded runs" },
  { name: "Cloudflare", role: "Workers AI fallback, and the sender for the owner’s test mail.", proof: "used in the recorded runs" },
  { name: "Anthropic", role: "Claude Haiku: the brain and the judge.", proof: "used in the recorded runs" },
  { name: "Jev, Pinecone", role: "Built for the judge’s seat and ancestral memory.", proof: "tested in simulation; not connected" },
  { name: "Ollama, Apify", role: "Built as an alternative brain (Claude Haiku was the brain) and a page reader.", proof: "tested in simulation; not connected" },
];
const HX = 520, HY = 560, RING = 300, REACH = 700, CW = 780, CH = 104;
const rad = (i: number) => ((-54 + i * 18) * Math.PI) / 180;
const at = (i: number, r: number) => ({ x: HX + r * Math.cos(rad(i)), y: HY + r * Math.sin(rad(i)) });

export const Tools: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const first = cue(s, 1);
  // each card lights as its name is spoken: five in one list (line 1), then the four not connected (line 2)
  const named = [0.22, 0.41, 0.52, 0.565, 0.7].map((f) => within(s, 1, f)).concat([within(s, 2, 0.0), within(s, 2, 0.15)]);
  const out = within(s, 2, 0.6);
  const ring = prog(frame, within(s, 0, 0.5), 1.1, inOut);
  // the camera rides down the fan, a step ahead of the voice
  const ride = TOOLS.map((_, i) => ({ t: named[i] + 0.25, x: 1190, y: HY + (at(i, REACH).y - HY) * 0.82, s: 1.12 }));
  return (
    <Stage
      cam={[
        { t: 0, x: HX + 60, y: HY, s: 1.5 },
        { t: within(s, 0, 0.42), x: HX + 80, y: HY, s: 1.4 },
        { t: within(s, 0, 0.42) + 1.5, x: 1070, y: 575, s: 0.72 },
        { t: first - 0.5, x: 1080, y: 575, s: 0.74 },
        ride[0],
        { ...ride[6], t: named[6] + 0.6 },
        { t: out, x: 1190, y: ride[6].y, s: 1.12 },
        { t: out + 1.4, x: 1070, y: 575, s: 0.72 },
      ]}
      hud={
        <>
          <div style={{ position: "absolute", left: 120, top: 56, display: "flex", alignItems: "center", gap: 16, ...fade(frame, 0.1) }}>
            <Seal size={40} drawn />
            <span style={{ font: `400 32px/1 ${F.serif}`, letterSpacing: "-0.01em" }}>Probate</span>
          </div>
          <Line text="Every call through one gateway." from={0.3} to={first - 0.4} size={84} />
        </>
      }
    >
      {/* the ring of connectors, and the spokes */}
      <svg style={box(0, 0)} width={1920} height={1080} overflow="visible">
        <circle cx={HX} cy={HY} r={RING} fill="none" stroke={C.gilt} strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-150 ${HX} ${HY})`} />
        <circle cx={HX} cy={HY} r={RING - 16} fill="none" stroke={C.gilt} strokeWidth={1.2} opacity={0.4 * ring} />
      </svg>
      <div style={{ ...box(HX - 200, HY - RING - 56, 400), textAlign: "center", ...fade(frame, within(s, 0, 0.62)) }}>
        <span style={{ font: `400 34px/1.1 ${F.serif}`, color: C.gilt }}>Sprites connectors</span>
      </div>
      <div style={{ ...box(HX - 200, HY + RING + 18, 400), textAlign: "center", ...fade(frame, within(s, 0, 0.8)) }}><Label>the keys stay with Fly, never on a machine</Label></div>

      {/* one generation's Sprite, in the middle */}
      <Pulse x={HX} y={HY} r={RING} at={within(s, 0, 0.5) + 1.0} grow={0.25} />
      <In at={0.45} x={HX - 190} y={HY - 130} w={380} h={260} from="pop">
        <Card x={0} y={0} w={380} h={260}>
          <div style={{ padding: "26px 30px" }}>
            <Face k="12-alive-happy" size={96} />
            <div style={{ marginTop: 12, font: `400 36px/1.15 ${F.serif}`, letterSpacing: "-0.02em" }}>A generation’s Sprite</div>
            <Label>holds no API key at all</Label>
          </div>
        </Card>
      </In>

      {TOOLS.map((tool, i) => {
        const t0 = named[i];
        const on = prog(frame, t0 - 0.05, 0.4);
        const a = at(i, RING), b = at(i, REACH);
        const x = b.x + 26, y = b.y - CH / 2;
        return (
          <React.Fragment key={tool.name}>
            <Beam d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} at={t0 - 0.4} dur={0.55} color={C.gilt} />
            <Node x={a.x} y={a.y} at={t0 - 0.45} size={18} />
            <Node x={b.x} y={b.y} at={t0 + 0.1} size={14} />
            <In at={within(s, 0, 0.55) + 1.2 + i * 0.07} x={x} y={y} w={CW} h={CH} dim={0.3 + 0.7 * on} from="right">
              <div style={{ height: CH, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 24px", border: `2px solid ${on > 0.5 ? C.gilt : C.line2}`, borderRadius: 18, background: C.night2 }}>
                <span style={{ width: 270, flex: "none", font: `400 34px/1 ${F.serif}`, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{tool.name}</span>
                <span style={{ flex: 1, font: `400 22px/28px ${F.sans}`, color: C.silver }}>{tool.role}</span>
                <span style={{ flex: "none", width: 190, textAlign: "right", font: `400 16px/20px ${F.mono}`, color: C.life, opacity: on }}>{tool.proof}</span>
              </div>
            </In>
            <Lit x={x} y={y} w={CW} h={CH} r={18} at={t0 - 0.05} />
          </React.Fragment>
        );
      })}

      <In at={out + 1.0} x={60} y={1010} w={860}>
        <div style={{ font: `400 29px/38px ${F.sans}`, color: C.mist }}>Also in the build, tested in simulation: ElevenLabs (not connected). Also used: Hugging Face (the dataset) and Sarvam (this narration).</div>
        <div style={{ font: `400 29px/38px ${F.sans}`, color: C.amber }}>Said plainly: in the recorded runs, Claude Haiku stood in as judge and brain.</div>
      </In>
    </Stage>
  );
};
