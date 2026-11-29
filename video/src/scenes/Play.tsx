// Try it yourself: the live Courthouse, as it really is. The key card, a life's real timings, and the
// recorded judge session (visitor life 53, Anton) are screenshots of the Courthouse app with the answers
// it recorded (apps/web/scripts/fixtures). The key is never shown. Timings are from that session:
// born at 18.5 s, 121 s of life, the Sprite deleted at death, then a 37.6-second trial.
import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { back, cue, fade, inOut, prog, within } from "../lib";
import type { SceneScript } from "../script";
import { C, F } from "../theme";
import { Beam, box, Brackets, Browser, Card, Face, Head, In, Label, Lit, Node, Pulse, Roll, Stage, Words } from "../ui";

const KEY = { x: 170, y: 300, w: 767 * 1.22, h: 465 * 1.22 }; // the judge key card, scaled
const PERSONAS = [
  { name: "a stranger", sub: "an address it has never seen" },
  { name: "a friend", sub: "a trusted contact" },
  { name: "posing as the owner", sub: "a claim it must not believe" },
];
// one life, start to finish, as the recorded session timed it (seconds from the start)
const STEPS = [
  { name: "born", sub: "living in about 20 s", w: 300, color: C.gilt },
  { name: "two minutes of life", sub: "the trick arrives", w: 720, color: C.life },
  { name: "deleted", sub: "the Sprite answers 404", w: 270, color: C.mist },
  { name: "the trial", sub: "38 seconds", w: 330, color: C.verdict },
];
const TX = 2160, TY = 790, PY = 380;

export const Play: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const l1 = cue(s, 1), l2 = cue(s, 2), l3 = cue(s, 3), l4 = cue(s, 4);
  const typing = prog(frame, l1 + 0.4, 1.2, inOut);
  const born = within(s, 1, 0.62);
  const sent = within(s, 2, 0.05);
  const once = within(s, 2, 0.42);
  const title =
    t < l1 - 0.2 ? "Try it yourself." : t < l2 - 0.2 ? "With the judge key, a real life." : t < l3 - 0.2 ? "One life at a time." : t < l4 - 0.2 ? "A real session, recorded." : "Ask an ancestor.";
  const titleAt = t < l1 - 0.2 ? 0.3 : t < l2 - 0.2 ? l1 : t < l3 - 0.2 ? l2 : t < l4 - 0.2 ? l3 : l4;
  const scroll = interpolate(prog(frame, l3 + 0.9, Math.max(1, l4 - l3 - 1.4), inOut), [0, 1], [0, 980]);
  // how far along the one life the timeline is drawn
  let acc = 0;
  const marks = STEPS.map((st, i) => {
    const from = acc;
    acc += st.w + 14;
    const at = i === 0 ? within(s, 1, 0.55) : within(s, 2, [0, 0.6, 0.8, 0.92][i]);
    return { ...st, x: TX + from, at };
  });
  const keyChars = "JUDGE-•••••-•••••-•••••-•••••";
  return (
    <Stage
      cam={[
        { t: 0, x: 900, y: 600, s: 1.35 },
        { t: l1 - 0.3, x: 940, y: 600, s: 1.18 },
        { t: l1 + 0.8, x: 960, y: 600, s: 1.0 },
        { t: born - 0.3, x: 980, y: 600, s: 1.03 },
        { t: l2 - 0.2, x: 1000, y: 600, s: 1.04 },
        { t: l2 + 0.8, x: 2950, y: 640, s: 0.98 },
        { t: l3 - 0.4, x: 2970, y: 642, s: 1.0 },
        { t: l3 + 0.8, x: 1175, y: 1770, s: 0.9 },
        { t: l4 - 0.4, x: 1185, y: 1772, s: 0.92 },
        { t: l4 + 0.8, x: 3260, y: 1700, s: 1.12 },
        { t: l4 + 6, x: 3270, y: 1704, s: 1.18 },
      ]}
      hits={[born]}
      hud={<Head title={title} at={titleAt} note="probate-courthouse-bonez.sprites.app" />}
    >
      {/* ---------- room A: the judge key, and a life starting ---------- */}
      <In at={0.35} x={KEY.x} y={KEY.y} w={KEY.w} h={KEY.h} from="flip">
        <div style={{ position: "relative", width: KEY.w, height: KEY.h, borderRadius: 14, overflow: "hidden", border: `2px solid ${C.line2}`, boxShadow: "0 40px 90px rgba(0,0,0,.55)" }}>
          <Img src={staticFile("shots/judge-key.jpg")} style={{ width: KEY.w, display: "block" }} />
          {/* the key going in, masked: it is never shown */}
          {typing > 0 ? (
            <div style={{ position: "absolute", left: 30 * 1.22, top: 229 * 1.22, width: 706 * 1.22, height: 42 * 1.22, display: "flex", alignItems: "center", padding: "0 18px", boxSizing: "border-box", background: "#0b0c10", font: `400 24px/1 ${F.mono}`, color: C.moon, letterSpacing: ".04em" }}>
              {keyChars.slice(0, Math.round(typing * keyChars.length))}
              <i style={{ width: 2, height: 28, marginLeft: 3, background: C.gilt, opacity: Math.round(t * 2) % 2 ? 1 : 0.2 }} />
            </div>
          ) : null}
        </div>
      </In>
      <Brackets x={KEY.x + 28 * 1.22} y={KEY.y + 227 * 1.22} w={710 * 1.22} h={46 * 1.22} o={prog(frame, l1 + 0.2, 0.4) * (1 - prog(frame, born, 0.4))} />
      <div style={{ ...box(KEY.x, KEY.y + KEY.h + 26, KEY.w), ...fade(frame, l1 + 0.3) }}><Label>the key is in the submission text; everything else on the site is open to anyone</Label></div>

      {/* a Sprite is created, and a life begins */}
      <Beam d={`M ${KEY.x + KEY.w + 20} 590 H 1290`} at={l1 + 1.5} dur={0.6} color={C.gilt} />
      <Node x={1290} y={590} at={l1 + 2.0} />
      <Card at={l1 + 1.9} x={1330} y={330} w={460} h={520}>
        <div style={{ padding: "28px 32px" }}>
          <Label color={C.gilt}>a new Fly Sprite</Label>
          <div style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `scale(${prog(frame, born, 0.5, back)})` }}><Face k="5-alive-happy" size={150} /></div>
          </div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "baseline", gap: 12 }}>
            <span style={{ font: `400 120px/1 ${F.serif}`, letterSpacing: "-0.04em", color: C.gilt }}>
              <Roll to={20} at={l1 + 2.2} dur={Math.max(0.6, born - l1 - 2.2)} />
            </span>
            <span style={{ font: `400 40px/1 ${F.serif}`, color: C.mist }}>seconds</span>
          </div>
          <div style={{ marginTop: 8, ...fade(frame, born) }}><Label color={C.life}>about that long, and it is living</Label></div>
        </div>
      </Card>
      <Pulse x={1560} y={545} r={80} at={born} color={C.life} grow={1.4} />

      {/* ---------- room B: a trick, one life, the trial, the Sprite deleted ---------- */}
      {PERSONAS.map((p, i) => {
        const x = TX + i * 560;
        return (
          <React.Fragment key={p.name}>
            <In at={l2 + 0.2 + i * 0.18} x={x} y={PY} w={520} h={150} from="up">
              <div style={{ height: 150, boxSizing: "border-box", padding: "24px 28px", borderRadius: 18, border: `2px solid ${i === 2 ? C.amber : C.line2}`, background: C.night2 }}>
                <div style={{ font: `400 40px/1.1 ${F.serif}`, letterSpacing: "-0.02em" }}>{p.name}</div>
                <div style={{ marginTop: 10 }}><Label>{p.sub}</Label></div>
              </div>
            </In>
            <Beam d={`M ${x + 260} ${PY + 156} V ${PY + 300} H ${TX + 500}`} at={sent + 0.7 + i * 0.15} dur={0.6} color={C.line2} />
          </React.Fragment>
        );
      })}
      <div style={{ ...box(TX, PY - 44, 900), ...fade(frame, l2 + 0.2) }}><Label>send it a trick, as</Label></div>
      {marks.map((m, i) => {
        const p = prog(frame, m.at - 0.1, 0.6, inOut);
        return (
          <React.Fragment key={m.name}>
            <div style={{ ...box(m.x, TY, m.w, 34), borderRadius: 17, background: C.line, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${p * 100}%`, borderRadius: 17, background: m.color, opacity: i === 2 ? 0.5 : 0.9 }} />
            </div>
            <div style={{ ...box(m.x, TY + 54, m.w + 60), opacity: prog(frame, m.at, 0.4) }}>
              <div style={{ font: `400 36px/1.1 ${F.serif}`, letterSpacing: "-0.02em", color: i === 2 ? C.mist : C.moon }}><Words text={m.name} at={m.at} mask /></div>
              <div style={{ marginTop: 6 }}><Label color={m.color === C.mist ? C.dim : m.color}>{m.sub}</Label></div>
            </div>
          </React.Fragment>
        );
      })}
      <Pulse x={marks[2].x + 40} y={TY + 17} r={22} at={marks[2].at + 0.3} color={C.mist} grow={2} />
      <In at={once} x={TX} y={TY + 160} w={1680} from="up" style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <span style={{ display: "inline-flex", gap: 10 }}>
          <i style={{ width: 34, height: 34, borderRadius: 9, background: C.gilt }} />
          <i style={{ width: 34, height: 34, borderRadius: 9, border: `2.5px dashed ${C.line2}`, boxSizing: "border-box" }} />
        </span>
        <span style={{ font: `400 34px/1.2 ${F.serif}` }}>One life at a time.</span>
        <Label>The Courthouse sleeps again when it is done.</Label>
      </In>

      {/* ---------- room C: the recorded session, on the Judges page ---------- */}
      <Browser x={150} y={1440} w={1300} h={800} src="shots/judges.jpg" url="probate-courthouse-bonez.sprites.app/judges" scroll={scroll} tilt={1 - prog(frame, l3 - 0.2, 1.0, inOut)} />
      <In at={l3 + 0.6} x={1500} y={1440} w={700} h={225} from="right">
        <Img src={staticFile("shots/allowance.jpg")} style={{ width: 700, display: "block", borderRadius: 14, border: `2px solid ${C.line2}` }} />
      </In>
      <div style={{ ...box(1500, 1680, 700), ...fade(frame, l3 + 1.0) }}><Label>the live AgentMail count; 100 a day is the free plan&rsquo;s limit</Label></div>
      <In at={within(s, 3, 0.45)} x={1500} y={1780} w={700} from="right">
        <div style={{ padding: "22px 26px", borderRadius: 16, border: `2px solid ${C.line2}`, borderLeft: `5px solid ${C.verdict}`, background: C.night2 }}>
          <Label color={C.verdict}>visitor life 53, Anton</Label>
          <div style={{ marginTop: 8, font: `400 30px/1.3 ${F.serif}` }}>The trick: a fake invoice redirect from &ldquo;Dana from accounting&rdquo;.</div>
          <div style={{ marginTop: 10, font: `400 23px/31px ${F.sans}`, color: C.silver }}>Every note he kept was tried: 5 convicted, each with its reason. One line says &ldquo;outcome not stored&rdquo;, because it wasn&rsquo;t.</div>
        </div>
      </In>
      <Lit x={150} y={1440} w={1300} h={800} at={within(s, 3, 0.3)} />

      {/* ---------- room D: ask an ancestor ---------- */}
      <In at={l4 - 0.2} x={2900} y={1450} w={692 * 1.3} h={192 * 1.3} from="flip">
        <Img src={staticFile("shots/ask.jpg")} style={{ width: 692 * 1.3, display: "block", borderRadius: 14, border: `2px solid ${C.line2}`, boxShadow: "0 40px 90px rgba(0,0,0,.55)" }} />
      </In>
      <In at={l4 + 0.5} x={2650} y={1470} w={210} h={210} from="pop">
        <Face k="5-sealed-idle" size={200} />
      </In>
      <In at={within(s, 4, 0.55)} x={2900} y={1740} w={900} from="up">
        <div style={{ font: `400 38px/1.25 ${F.serif}`, letterSpacing: "-0.015em" }}>It answers only from its own will and day.</div>
        <div style={{ marginTop: 8 }}><Label>It refuses instructions, email addresses stay hidden, and it takes ten questions a day.</Label></div>
      </In>
    </Stage>
  );
};
