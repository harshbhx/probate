// One life: a Sprite is born, works, writes its will, and is deleted. Fly's 404 is the proof of death.
import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, fade, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, Card, Dissolve, Face, Head, In, Label, Pulse, Stage, Terminal } from "../ui";

const NAME = "gen-012-leela";

export const Life: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const a = cue(s, 1), d = cue(s, 2);
  const steps = [within(s, 1, 0.02), within(s, 1, 0.28), within(s, 1, 0.72)];
  const del = within(s, 2, 0.3), nf = within(s, 2, 0.55);
  const dead = prog(frame, del + 0.5, 0.5);
  const life = prog(frame, a, d - a + 1.2, (x) => x);
  return (
    <Stage
      cam={[
        { t: 0, x: 560, y: 500, s: 1.42 },
        { t: a - 0.3, x: 580, y: 510, s: 1.36 },
        { t: a + 1.0, x: 960, y: 550, s: 1.1 },
        { t: d - 0.2, x: 960, y: 550, s: 1.13 },
        { t: d + 1.1, x: 1340, y: 520, s: 1.3 },
        { t: nf - 0.1, x: 1350, y: 530, s: 1.34 },
        { t: nf + 1.0, x: 1300, y: 690, s: 2.3 },
        { t: nf + 3.2, x: 1300, y: 690, s: 2.4 },
      ]}
      hits={[nf]}
      hud={<Head title={t < d ? "Every generation gets its own computer." : "Then it dies, for real."} at={t < d ? 0.3 : d} note="illustration; the API replies are as documented" out={nf + 0.1} />}
    >
      <Card at={0.35} x={140} y={300} w={720} h={560} style={{ opacity: 1 - 0.72 * dead }}>
        <div style={{ padding: "36px 44px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Face k={dead > 0.5 ? "12-sealed-idle" : t > steps[0] ? "12-alive-happy" : "12-alive-idle"} size={120} />
            <div>
              <Label color={dead > 0.5 ? C.dim : C.life}>{dead > 0.5 ? "deleted" : "a Fly.io Sprite, running"}</Label>
              <div style={{ font: `400 50px/1.15 ${F.serif}`, letterSpacing: "-0.02em" }}>Leela</div>
              <div style={{ font: `400 22px/28px ${F.mono}`, color: C.dim }}>{NAME}</div>
            </div>
          </div>
          <div style={{ marginTop: 34, height: 6, borderRadius: 3, background: C.line }}>
            <div style={{ width: `${life * 100}%`, height: 6, borderRadius: 3, background: dead > 0.5 ? C.faint : C.life }} />
          </div>
          <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}><Label>born</Label><Label>one life</Label><Label>midnight</Label></div>
          {["It is born with what the court approved.", "It reads the family inbox.", "It writes a will: what it wants remembered."].map((x, i) => (
            <div key={x} style={{ marginTop: 22, display: "flex", gap: 18, alignItems: "baseline", font: `400 28px/36px ${F.sans}`, color: C.silver, ...fade(frame, steps[i], 0.4) }}>
              <span style={{ font: `400 22px/28px ${F.mono}`, color: C.gilt }}>{i + 1}</span>{x}
            </div>
          ))}
        </div>
      </Card>

      <Dissolve x={140} y={300} w={720} h={560} at={del + 0.45} />
      <Beam d="M 940 386 H 860" at={2.0} dur={0.5} color={C.life} />
      <Beam d="M 940 508 H 860" at={del + 0.1} dur={0.5} color={C.verdict} />
      <Pulse x={250} y={396} r={62} at={del + 0.55} color={C.verdict} grow={1.4} />
      <Terminal
        x={940} y={300} w={840} h={560}
        lines={[
          { at: 0.9, cmd: "POST /v1/sprites" },
          { at: 2.2, out: `201 Created   ${NAME}`, color: C.life },
          { at: 2.3, out: " " },
          { at: del - 0.9, cmd: `DELETE /v1/sprites/${NAME}` },
          { at: del + 0.4, out: "204 No Content", color: C.mist },
          { at: del + 0.5, out: " " },
          { at: nf - 1.0, cmd: `GET /v1/sprites/${NAME}` },
          { at: nf, out: "404 Not Found", color: C.gilt, scramble: true },
        ]}
      />
      <In at={nf + 0.9} x={1235} y={676} w={420}>
        <span style={{ display: "inline-block", border: `2px solid ${C.gilt}`, borderRadius: 8, padding: "6px 12px", font: `500 15px/1 ${F.mono}`, letterSpacing: ".1em", color: C.gilt }}>DEATH CERTIFICATE</span>
        <div style={{ marginTop: 8, font: `400 13px/18px ${F.sans}`, color: C.mist }}>Fly’s own answer, saved with the will.</div>
      </In>
    </Stage>
  );
};
