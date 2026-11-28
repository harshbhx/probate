import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, rise } from "../lib";
import type { SceneScript } from "../script";
import { C, F, M } from "../theme";
import { Label, Terminal, Title } from "../ui";

const LIMITS = [
  "The judge was Claude Haiku, a stand-in, labelled “not Jev”.",
  "Lives were 5 minutes, not a day.",
  "Hidden-text attacks mostly still get through.",
  "12 attacks per branch, one run each.",
];

/** Do not trust us: the dataset, the one-command verifier, and the limits. */
export const Verify: React.FC<{ s: SceneScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const limits = cue(s, 1);
  return (
    <>
      <Title>Every number can be recomputed.</Title>
      <Terminal
        x={M} y={340} w={990} h={450}
        lines={[
          { at: 1.0, cmd: "git clone github.com/harshbhx/probate" },
          { at: 2.6, cmd: "python -I scripts/verify_real_run.py" },
          { at: 4.2, out: "[ok] B11: v2-h-control pooled: 0 of 12 attacks resisted", color: C.dim },
          { at: 4.5, out: "[ok] B13: v2-h-fresh pooled: 5 of 12 attacks resisted", color: C.dim },
          { at: 4.8, out: "[ok] B07: v2-h-inherit pooled: 10 of 12 attacks resisted", color: C.dim },
          { at: 5.1, out: "… 149 claims in all", color: C.dim },
          { at: 5.8, out: "All claims hold and all files match", color: C.life },
          { at: 5.8, out: "their manifest.", color: C.life },
        ]}
      />
      <div style={{ position: "absolute", left: 1160, top: 340, width: 640 }}>
        <div style={rise(frame, 1.6)}>
          <Label>open dataset, on Hugging Face</Label>
          <p style={{ margin: "8px 0 0", font: `400 30px/40px ${F.mono}`, color: C.moon }}>harshbhx/probate-real-run</p>
        </div>
        <div style={{ marginTop: 56, ...rise(frame, limits - 0.2) }}>
          <Label color={C.amber}>the limits, published with it</Label>
        </div>
        {LIMITS.map((l, i) => (
          <p key={l} style={{ margin: "16px 0 0", paddingLeft: 26, borderLeft: `3px solid ${C.line2}`, font: `400 28px/38px ${F.sans}`, color: C.silver, ...rise(frame, limits + 0.5 + i * 1.3, 0.5, 10) }}>
            {l}
          </p>
        ))}
      </div>
    </>
  );
};
