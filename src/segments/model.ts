import { COLORS, DETAIL_LABELS } from "../constants.ts";
import { fixed, type Segment } from "./types.ts";

export const modelSegment: Segment = {
  id: "model",
  render: ({ input, ansi }) =>
    input.modelName === undefined
      ? null
      : [fixed(input.modelName, (text) => ansi.bold(ansi.color(COLORS.model, text)))],
  detail: ({ input }) =>
    input.modelName === undefined ? null : [{ label: DETAIL_LABELS.model, value: input.modelName }],
};
