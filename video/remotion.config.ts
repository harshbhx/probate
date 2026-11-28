import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setConcurrency(2);
Config.setChromiumOpenGlRenderer("angle");
// A Chromium that is already on the machine (CI, a cloud box): PROBATE_CHROME=/path/to/chrome
if (process.env.PROBATE_CHROME) Config.setBrowserExecutable(process.env.PROBATE_CHROME);
