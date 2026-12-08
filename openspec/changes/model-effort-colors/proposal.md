## Why

The model name is only bold and the effort level is always dim gray, so telling `medium` from
`high` at a glance means reading the word. Coloring both makes the model stand out and lets the
effort level be recognized by its color.

## What Changes

- The model segment prints `model.display_name` in orange (ANSI 256 code 173) and bold.
- The effort segment colors `effort.level` on a cool scale: `low` 244 (gray), `medium` 75 (sky
  blue), `high` 141 (violet), `xhigh` 171 (light magenta), `max` 201 (magenta). Any other level
  stays in dim 244.
- README segment table and CHANGELOG updated.

## Capabilities

### New Capabilities

### Modified Capabilities
- `statusline-render`: the "Model and effort segments" requirement changes the model's style and
  the effort's color.

## Impact

`src/constants.ts`, `src/segments/model.ts`, `src/segments/effort.ts`,
`test/segments/model-effort.test.ts`, README, CHANGELOG. No config or input format changes.
