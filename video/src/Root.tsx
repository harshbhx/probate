import React from "react";
import { Composition } from "remotion";
import { Launch } from "./Launch";
import { TOTAL } from "./lib";
import { FPS, H, W } from "./theme";

export const Root: React.FC = () => <Composition id="Launch" component={Launch} defaultProps={{ music: true }} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />;
