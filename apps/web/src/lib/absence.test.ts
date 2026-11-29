// Run with: npm test -w @probate/web  (node --experimental-strip-types --test)
import assert from "node:assert/strict";
import { test } from "node:test";
import { causeOfDeath, certificate, shownPath } from "./absence.ts";

test("the certificate names the requested path and a cause of death", () => {
  const c = certificate("/nowhere");
  assert.equal(c.title, "Page not found");
  assert.equal(c.line, "This page has passed away.");
  assert.equal(c.requested, "/nowhere");
  assert.equal(c.cause, "no such route");
  assert.equal(c.footnote, "Fly answers 404 for the dead. So do we.");
});

test("a generation that never lived says so", () => {
  assert.equal(causeOfDeath("/gen/9999"), "no such generation");
  assert.equal(causeOfDeath("/trial/12"), "no such generation");
  assert.equal(causeOfDeath("/trial"), "no such route");
});

test("paths are shown with a slash and cut when long", () => {
  assert.equal(shownPath(""), "/");
  assert.equal(shownPath("x"), "/x");
  const long = shownPath("/" + "a".repeat(500), 20);
  assert.equal(long.length, 20);
  assert.ok(long.endsWith("…"));
});
