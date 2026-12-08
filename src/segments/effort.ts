import { COLORS, DETAIL_LABELS, EFFORT_COLORS } from "../constants.ts";
import { fixed, type Segment } from "./types.ts";

/** `Object.hasOwn` keeps inherited keys such as `toString` out of the lookup. */
function effortColor(level: string): number {
  return Object.hasOwn(EFFORT_COLORS, level) ? (EFFORT_COLORS[level] ?? COLORS.dim) : COLORS.dim;
}

export const effortSegment: Segment = {
  id: "effort",
  render: ({ input, ansi }) => {
    const level = input.effortLevel;
    if (level === undefined) return null;
    return [fixed(level, (text) => ansi.color(effortColor(level), text))];
  },
  detail: ({ input }) =>
    input.effortLevel === undefined
      ? null
      : [{ label: DETAIL_LABELS.effort, value: input.effortLevel }],
};
