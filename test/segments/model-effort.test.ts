import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { COLORS, EFFORT_COLORS } from "../../src/constants.ts";
import { effortSegment } from "../../src/segments/effort.ts";
import { modelSegment } from "../../src/segments/model.ts";
import { fg, makeContext, piecesText } from "../helpers.ts";

describe("model segment", () => {
  test("prints the display name in the model color and bold", () => {
    const ctx = makeContext({ model: { display_name: "Opus 5.5" } });
    assert.equal(
      piecesText(modelSegment.render(ctx)),
      `\x1b[1m${fg(COLORS.model, "Opus 5.5")}\x1b[0m`,
    );
  });

  test("is hidden without a model", () => {
    assert.equal(piecesText(modelSegment.render(makeContext({}))), null);
  });
});

describe("effort segment", () => {
  for (const [level, code] of Object.entries(EFFORT_COLORS)) {
    test(`prints ${level} in its scale color`, () => {
      const ctx = makeContext({ effort: { level } });
      assert.equal(piecesText(effortSegment.render(ctx)), fg(code, level));
    });
  }

  test("medium and high get different colors", () => {
    assert.notEqual(EFFORT_COLORS.medium, EFFORT_COLORS.high);
  });

  for (const level of ["turbo", "toString"]) {
    test(`prints unknown level ${level} in dim color`, () => {
      const ctx = makeContext({ effort: { level } });
      assert.equal(piecesText(effortSegment.render(ctx)), fg(COLORS.dim, level));
    });
  }

  test("is hidden without effort.level", () => {
    assert.equal(piecesText(effortSegment.render(makeContext({}))), null);
  });
});
