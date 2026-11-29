// Every judge's product, by name, and the one way Probate reaches all of them: Sprites connectors.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Face, In, Label, Line, Node, Pulse, Seal, Stage } from "../ui";

const ROWS = [
  { name: "Fly.io Sprites", role: "A computer for every life, and the Courthouse itself." },
  { name: "Jev, by TypeSafe", role: "The judge’s seat: layer two of the court." },
  { name: "Box", role: "The family archive: wills, verdicts, obituaries." },
  { name: "Pinecone", role: "Ancestral memory, searched with citations." },
  { name: "Ollama", role: "The brain of each generation." },
  { name: "Apify", role: "Reads the pages that emails link to." },
];
const Y0 = 262, DY = 112;

export const Tools: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const first = cue(s, 1), last = cue(s, 6);
  const out = cue(s, 6) + 0.5;
  return (
    <Stage
      cam={[
        { t: 0, x: 600, y: 580, s: 1.5 },
        { t: within(s, 0, 0.45), x: 640, y: 580, s: 1.42 },
        { t: within(s, 0, 0.45) + 1.3, x: 960, y: 545, s: 1 },
        { t: first, x: 975, y: 545, s: 1.05 },
        { t: last, x: 975, y: 640, s: 1.1 },
        { t: out, x: 975, y: 645, s: 1.1 },
        { t: out + 1.2, x: 975, y: 625, s: 0.92 },
      ]}
      hud={
        <>
          <div style={{ position: "absolute", left: 120, top: 56, display: "flex", alignItems: "center", gap: 16, ...fade(frame, 0.1) }}>
            <Seal size={40} drawn />
            <span style={{ font: `400 32px/1 ${F.serif}`, letterSpacing: "-0.01em" }}>Probate</span>
          </div>
          <Line text="Built with every judge’s tool." from={0.3} to={first - 0.3} size={84} />
        </>
      }
    >
      {/* one generation's Sprite */}
      <Pulse x={570} y={580} r={10} at={within(s, 0, 0.5)} grow={4} />
      <In at={0.5} x={150} y={430} w={420} h={300} from="left">
        <Card x={0} y={0} w={420} h={300}>
          <div style={{ padding: "30px 34px" }}>
            <Face k="12-alive-happy" size={110} />
            <div style={{ marginTop: 14, font: `400 38px/1.15 ${F.serif}`, letterSpacing: "-0.02em" }}>A generation’s Sprite</div>
            <Label>holds no API key at all</Label>
          </div>
        </Card>
      </In>

      {/* the gateway */}
      <Beam d="M 570 580 H 720" at={within(s, 0, 0.5)} dur={0.6} color={C.gilt} />
      <div style={{ ...box(718, 250, 5, 700), background: C.gilt, transformOrigin: "center", transform: `scaleY(${prog(frame, within(s, 0, 0.55), 0.8)})` }} />
      <div style={{ ...box(580, 780, 280), textAlign: "center", ...fade(frame, within(s, 0, 0.7)) }}>
        <div style={{ display: "inline-block", padding: "10px 14px", background: C.night, font: `400 30px/1.15 ${F.serif}`, color: C.gilt }}>Sprites connectors</div>
        <div style={{ background: C.night, paddingBottom: 6 }}><Label>keys stay with Fly</Label></div>
      </div>

      {ROWS.map((r, i) => {
        const at = cue(s, i + 1);
        const on = prog(frame, at - 0.1, 0.4);
        const y = Y0 + i * DY;
        return (
          <React.Fragment key={r.name}>
            <Beam d={`M 722 ${y + 48} H 860`} at={at - 0.25} dur={0.45} color={C.gilt} />
            <Node x={720} y={y + 48} at={at - 0.3} />
            <Node x={866} y={y + 48} at={at + 0.15} size={12} />
            <In at={within(s, 0, 0.6) + i * 0.08} x={872} y={y} w={940} h={96} dim={0.34 + 0.66 * on} from="right">
              <div style={{ height: 96, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 28, padding: "0 30px", border: `2px solid ${on > 0.5 ? C.gilt : C.line2}`, borderRadius: 16, background: C.night2 }}>
                <span style={{ width: 300, flex: "none", font: `400 40px/1 ${F.serif}`, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{r.name}</span>
                <span style={{ font: `400 25px/32px ${F.sans}`, color: C.silver }}>{r.role}</span>
                <span style={{ marginLeft: "auto", flex: "none", font: `400 20px/1 ${F.mono}`, color: C.life, opacity: on }}>wired in</span>
              </div>
            </In>
          </React.Fragment>
        );
      })}

      <div style={{ ...box(150, 962, 1660), ...fade(frame, out + 0.6) }}>
        <div style={{ font: `400 29px/38px ${F.sans}`, color: C.mist }}>Also in the build: AgentMail, ElevenLabs, Cloudflare, Hugging Face and Sarvam.</div>
        <div style={{ font: `400 29px/38px ${F.sans}`, color: C.amber }}>Said plainly: in the recorded runs, Claude Haiku stood in as judge and brain.</div>
      </div>
    </Stage>
  );
};
