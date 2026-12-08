## 1. Model color

- [x] 1.1 Add `COLORS.model = 173` to `src/constants.ts`
- [x] 1.2 Test (RED): model segment prints the name in color `COLORS.model` wrapped in bold
- [x] 1.3 Paint the model with `ansi.bold(ansi.color(COLORS.model, name))` (GREEN)

## 2. Effort scale

- [x] 2.1 Add `EFFORT_COLORS` (low 244, medium 75, high 141, xhigh 171, max 201) to `src/constants.ts`
- [x] 2.2 Test (RED): each level in `EFFORT_COLORS` prints in its color; an unknown level and
      `toString` print in `COLORS.dim`
- [x] 2.3 Look the level up with `Object.hasOwn`, fall back to `COLORS.dim` (GREEN)

## 3. Docs

- [x] 3.1 README segment table: model "orange bold", effort "colored by level (gray → magenta)"
- [x] 3.2 CHANGELOG `Unreleased` entry
- [x] 3.3 `npm run check` green
