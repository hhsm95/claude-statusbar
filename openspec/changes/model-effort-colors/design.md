## Context

`model.ts` paints with `ansi.bold`; `effort.ts` with `ansi.dim` (code 244). `Ansi` exposes
`color(code, text)`, `bold(text)` and `dim(text)`, and returns plain text when color is disabled.

## Goals / Non-Goals

**Goals:** orange bold model name; one color per known effort level, with `medium` and `high`
differing in hue, not only in brightness.

**Non-Goals:** configurable colors; changing the `details` command output.

## Decisions

- **Model orange = 173** (#d7875f, Claude's terracotta) rather than 208/214: 214 is already
  `COLORS.warn` on the quota and context bars, so a bright orange model could read as a warning.
- **Effort uses cool hues** (gray → blue → violet → magenta) so it never collides with the model's
  orange or the amber/red warning colors.
- **Constants**: `COLORS.model = 173` and `EFFORT_COLORS: Readonly<Record<string, number>>` keyed
  by level in `src/constants.ts`. The effort segment looks the level up with `Object.hasOwn` and
  falls back to `COLORS.dim`, so unknown or future levels (and keys like `toString`) stay gray.
- **Bold + color**: compose `ansi.bold(ansi.color(COLORS.model, name))`; no new `Ansi` method.
  The nested reset codes are harmless (inner reset closes both, outer reset is a no-op).

## Risks / Trade-offs

- [Light terminal themes may lower the contrast of 75/141] → acceptable; the level text is still
  printed, color is only an extra cue.
- [Claude Code adds a new effort level] → it renders in dim gray until added to the map.
