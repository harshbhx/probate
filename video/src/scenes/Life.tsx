// One life, drawn as one day: an arc from birth to midnight. Fly.io Sprites are what make it possible,
// so the scene starts in the machine itself, follows the Sprite along its day, watches it deleted, and
// then shows that the length of the day is only a setting.
import React from "react";
import { useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, lerp, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Card, Dissolve, Face, Head, In, Label, Node, Pulse, Scramble, Seal, Stage, Terminal } from "../ui";

const NAME = "gen-012-leela";
const CX = 960, CY = 900, R = 640;
const P = (u: number) => ({ x: CX - R * Math.cos(Math.PI * u), y: CY - R * Math.sin(Math.PI * u) });
const ARC = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;

export const Life: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const a = cue(s, 1), d = cue(s, 2), l = cue(s, 3);
  const born = within(s, 0, 0.72);
  const del = within(s, 2, 0.3), nf = within(s, 2, 0.56);
  const squeeze = within(s, 3, 0.56); // "For these runs I compressed each life to five minutes."
  // where the Sprite is in its day
  const u = 0.8 * prog(frame, a + 0.2, d - a - 0.4, inOut) + 0.2 * prog(frame, d, 1.2, inOut);
  const at = P(u);
  const gone = prog(frame, del + 0.3, 0.6);
  const small = prog(frame, squeeze, 1.1, inOut);
  const k = lerp(1, 0.4, small);
  const title = t < a - 0.2 ? "Fly.io Sprites make this possible." : t < d - 0.2 ? "One life is one day." : t < l - 0.3 ? "Then it dies, for real." : t < squeeze - 0.2 ? "A day is only a setting." : "These runs: five minutes a life.";
  const titleAt = t < a - 0.2 ? 0.3 : t < d - 0.2 ? a : t < l - 0.3 ? d : t < squeeze - 0.2 ? l : squeeze;
  return (
    <Stage
      cam={[
        { t: 0, x: 420, y: 655, s: 1.5 },
        { t: a - 0.4, x: 440, y: 662, s: 1.42 },
        { t: a + 1.1, x: 900, y: 600, s: 0.98 },
        { t: d - 0.3, x: 1000, y: 600, s: 1 },
        { t: d + 1.2, x: 1650, y: 730, s: 1.34 },
        { t: nf - 0.2, x: 1660, y: 735, s: 1.38 },
        { t: nf + 1.0, x: 1480, y: 720, s: 1.42 },
        { t: l - 0.4, x: 1480, y: 722, s: 1.46 },
        { t: l + 0.9, x: 960, y: 660, s: 0.94 },
        { t: l + 9, x: 960, y: 665, s: 0.98 },
      ]}
      hits={[nf + 0.95]}
      hud={<Head title={title} at={titleAt} note="illustration; the API replies are as documented" />}
    >
      {/* the day: an arc from birth to midnight, which later shrinks to five minutes */}
      <div style={{ ...box(0, 0, 1920, 1080), transformOrigin: `${CX}px ${CY}px`, transform: `scale(${k})` }}>
        <svg style={box(0, 0)} width={1920} height={1080} overflow="visible">
          <path d={ARC} fill="none" stroke={C.line2} strokeWidth={3 / k} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(frame, 0.4, 1.6, inOut)} />
          <path d={ARC} fill="none" stroke={gone > 0.5 ? C.faint : C.life} strokeWidth={5 / k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(u, small)} />
          {Array.from({ length: 23 }, (_, i) => {
            const p0 = P((i + 1) / 24), o = prog(frame, 0.9 + i * 0.03, 0.3);
            const dx = (p0.x - CX) / R, dy = (p0.y - CY) / R;
            return <line key={i} x1={p0.x - dx * 12} y1={p0.y - dy * 12} x2={p0.x - dx * 26} y2={p0.y - dy * 26} stroke={C.line2} strokeWidth={2} opacity={o * (1 - small)} />;
          })}
        </svg>
        <div style={{ ...box(CX - R - 40, CY, 2 * R + 80, 3 / k), background: C.line2, transformOrigin: "left", transform: `scaleX(${prog(frame, 0.3, 1.2)})` }} />
      </div>
      <div style={{ ...box(CX - R - 60, CY + 18, 120), textAlign: "center", ...fade(frame, 1.0), opacity: prog(frame, 1.0, 0.4) * (1 - small) }}><Label color={C.life}>born</Label></div>
      <div style={{ ...box(CX + R - 60, CY + 18, 120), textAlign: "center", ...fade(frame, 1.2), opacity: prog(frame, 1.2, 0.4) * (1 - small) }}><Label>midnight</Label></div>

      {/* the machine: what Fly gives every generation */}
      <Card at={0.5} x={90} y={470} w={400} h={330} style={{ opacity: 1 - 0.75 * prog(frame, l - 0.3, 0.5) }}>
        <div style={{ padding: "26px 30px" }}>
          <Label color={C.life}>a Fly.io Sprite</Label>
          <div style={{ marginTop: 4, font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>A whole computer</div>
          {["its own disk", "its own processes", "its own URL"].map((x, i) => (
            <div key={x} style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 14, font: `400 25px/30px ${F.sans}`, color: C.silver, ...fade(frame, within(s, 0, 0.48) + i * 0.22, 0.3) }}>
              <i style={{ width: 11, height: 11, borderRadius: 6, background: C.life, transform: `scale(${prog(frame, within(s, 0, 0.48) + i * 0.22, 0.4, back)})` }} />{x}
            </div>
          ))}
          <div style={{ marginTop: 20, font: `400 19px/26px ${F.mono}`, color: C.mist, ...fade(frame, born - 0.9, 0.3) }}>$ POST /v1/sprites</div>
          <div style={{ font: `400 19px/26px ${F.mono}`, color: C.life, ...fade(frame, born - 0.2, 0.2) }}>201 Created  {NAME}</div>
        </div>
      </Card>
      <Beam d={`M 320 800 V ${CY - 70}`} at={born - 0.3} dur={0.4} color={C.life} />

      {/* what it does with its day */}
      <In at={a + 0.9} x={90} y={290} w={250} from="left" dim={1 - prog(frame, d + 0.2, 0.5)}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: i * 16, top: i * 14, width: 190, height: 70, boxSizing: "border-box", borderRadius: 12, border: `2px solid ${C.line2}`, background: C.night2, padding: "12px 16px" }}>
            <div style={{ width: "60%", height: 6, borderRadius: 3, background: C.line2 }} /><div style={{ marginTop: 10, width: "85%", height: 6, borderRadius: 3, background: C.line }} />
          </div>
        ))}
        <div style={{ position: "absolute", top: 112, left: 0 }}><Label>the family inbox</Label></div>
      </In>
      <div style={{ opacity: 1 - prog(frame, d + 0.2, 0.5) }}>
        {[0, 1, 2].map((i) => <Beam key={i} d={`M 320 ${340 + i * 12} C 400 ${350 + i * 10}, 480 ${P(0.3).y + 8}, ${P(0.3).x - 60} ${P(0.3).y + 8}`} at={within(s, 1, 0.34) + i * 0.16} dur={0.5} color={C.line2} />)}
      </div>
      <In at={within(s, 1, 0.72)} x={P(0.62).x - 20} y={P(0.62).y + 96} w={170} from="pop" dim={1 - prog(frame, d + 0.2, 0.5)}>
        <div style={{ boxSizing: "border-box", width: 150, height: 180, borderRadius: 12, border: `2px solid ${C.gilt}`, background: C.night2, padding: "18px 18px" }}>
          <Label color={C.gilt}>its will</Label>
          {[88, 70, 80, 55, 76].map((w, i) => <div key={i} style={{ marginTop: 13, width: `${w * prog(frame, within(s, 1, 0.76) + i * 0.1, 0.4)}%`, height: 6, borderRadius: 3, background: C.line2 }} />)}
        </div>
      </In>
      <div style={{ opacity: 1 - prog(frame, d + 0.2, 0.5) }}><Beam d={`M ${P(0.62).x} ${P(0.62).y + 56} V ${P(0.62).y + 96}`} at={within(s, 1, 0.68)} dur={0.3} color={C.gilt} packet={false} /></div>

      {/* the Sprite itself, travelling its day */}
      {t >= born - 0.1 ? (
        <div style={{ ...box(at.x - 68, at.y - 68, 136, 136), opacity: 1 - gone }}>
          <div style={{ width: 136, height: 136, boxSizing: "border-box", borderRadius: 68, border: `3px solid ${C.life}`, background: C.night, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${prog(frame, born - 0.1, 0.5, back)})` }}>
            <Face k={u > 0.05 && u < 0.98 ? "12-alive-happy" : "12-alive-idle"} size={104} />
          </div>
          <div style={{ position: "absolute", top: 142, left: -32, width: 200, textAlign: "center", ...fade(frame, born + 0.2) }}><Label>{NAME}</Label></div>
        </div>
      ) : null}
      <Pulse x={P(0).x} y={P(0).y} r={70} at={born} color={C.life} grow={1.1} />

      {/* midnight: deleted, and Fly says so */}
      <Dissolve x={P(1).x - 110} y={P(1).y - 150} w={230} h={230} at={del + 0.25} cell={18} dur={1.4} />
      <In at={del + 0.9} x={P(1).x - 44} y={P(1).y - 44} w={88} from="pop" dim={0.55 * (1 - small)}><Face k="12-sealed-idle" size={88} /></In>
      <div style={{ opacity: 1 - prog(frame, l - 0.3, 0.5) }}>
      <Terminal
        x={1760} y={590} w={600} h={300}
        lines={[
          { at: del - 0.6, cmd: `DELETE /v1/sprites/${NAME}` },
          { at: del + 0.2, out: "204 No Content", color: C.mist },
          { at: del + 0.3, out: " " },
          { at: nf - 0.9, cmd: `GET /v1/sprites/${NAME}` },
          { at: nf, out: "404 Not Found", color: C.gilt, scramble: true },
        ]}
      />
      </div>
      <Card at={nf + 0.3} x={1090} y={540} w={400} h={300} style={{ borderColor: C.gilt, opacity: 1 - prog(frame, l - 0.2, 0.5) }}>
        <div style={{ padding: "26px 30px", textAlign: "center" }}>
          <Label color={C.gilt}>certificate of death</Label>
          <div style={{ marginTop: 10, font: `400 60px/1 ${F.serif}`, letterSpacing: "-0.02em" }}><Scramble text="404" at={nf + 0.5} dur={0.5} /></div>
          <div style={{ marginTop: 6, font: `400 26px/1.2 ${F.serif}` }}>Not Found</div>
          <div style={{ margin: "14px auto 0", width: 220, height: 2, background: C.line2 }} />
          <div style={{ marginTop: 12, font: `400 19px/26px ${F.mono}`, color: C.mist }}>{NAME}</div>
          <div style={{ font: `400 19px/26px ${F.sans}`, color: C.mist }}>Fly.io’s own answer, saved with the will.</div>
        </div>
        <div style={{ position: "absolute", right: -22, bottom: -22, transform: `scale(${prog(frame, nf + 0.9, 0.35, back)}) rotate(-8deg)` }}><Seal size={84} drawn /></div>
      </Card>

      {/* how long a day is */}
      <div style={{ ...box(CX - 400, lerp(540, 724, small), 800), textAlign: "center", ...fade(frame, l + 0.5) }}>
        <div style={{ font: `400 ${lerp(150, 62, small)}px/1 ${F.serif}`, letterSpacing: "-0.03em", color: small > 0.5 ? C.gilt : C.moon }}>{small > 0.5 ? "5 minutes" : "1 day"}</div>
        <div style={{ marginTop: 12 }}><Label>{small > 0.5 ? "a life in the recorded runs" : "a life, by design"}</Label></div>
      </div>
      {/* the setting: a slider the day's length sits on */}
      <In at={within(s, 3, 0.26)} x={CX - 330} y={390} w={660} dim={1}>
        <div style={{ display: "flex", justifyContent: "space-between" }}><Label>shorter</Label><Label color={C.gilt}>life length: one setting</Label><Label>longer</Label></div>
        <div style={{ marginTop: 12, height: 6, borderRadius: 3, background: C.line2 }} />
        <i style={{ position: "absolute", top: 30, left: `${lerp(78, 12, small)}%`, width: 30, height: 30, marginLeft: -15, borderRadius: 15, background: C.gilt, transform: `scale(${prog(frame, within(s, 3, 0.26) + 0.2, 0.4, back)})` }} />
      </In>
      {/* forty-nine short lives, back to back */}
      <svg style={box(0, 0)} width={1920} height={1080} overflow="visible">
        {Array.from({ length: 49 }, (_, i) => {
          const x0 = 300 + i * 27, p = prog(frame, within(s, 3, 0.78) + i * 0.022, 0.35);
          // generation 42 never lived: its place stays an empty dashed arc
          return i === 41
            ? <path key={i} d={`M ${x0} 1000 a 12 12 0 0 1 24 0`} fill="none" stroke={C.amber} strokeWidth={2.5} strokeDasharray="3 4" opacity={p} />
            : <path key={i} d={`M ${x0} 1000 a 12 12 0 0 1 24 0`} fill="none" stroke={C.life} strokeWidth={2.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </svg>
      <div style={{ ...box(300, 1016, 1320), display: "flex", justifyContent: "space-between", ...fade(frame, within(s, 3, 0.86)) }}><Label>26 November</Label><Label color={C.life}>48 lives, each really created and deleted; one never born</Label><Label>28 November</Label></div>
      <Node x={P(1).x} y={P(1).y} at={d + 1.1} size={14} color={C.line2} />
    </Stage>
  );
};
