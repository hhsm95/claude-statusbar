import { isAbsolute } from "node:path";
import {
  CODEX_STATUSLINE,
  GLYPHS,
  MS_PER_SECOND,
  PERCENT,
  STRINGS,
  THRESHOLDS,
} from "../constants.ts";
import { bar } from "../format/bar.ts";
import { formatReset } from "../format/time.ts";
import { humanTokens } from "../format/tokens.ts";
import { runGit } from "../git.ts";
import { isJsonObject, type JsonObject } from "../json-file.ts";
import { readGit } from "../segments/git.ts";

type Color =
  | "status-model"
  | "status-mode"
  | "status-thread"
  | "status-branch"
  | "status-metadata"
  | "status-usage"
  | "green"
  | "yellow"
  | "red";

interface TextNode {
  type: "text";
  props: { color?: Color; weight?: "bold" };
  children: (string | TextNode)[];
}

export function object(value: unknown): JsonObject {
  return isJsonObject(value) ? value : {};
}

function label(value: unknown): string {
  if (typeof value !== "string") return "";
  return Array.from(value.replace(/[\p{Cc}\p{Cf}]/gu, " ").trim())
    .slice(0, CODEX_STATUSLINE.maxFieldLength)
    .join("");
}

function number(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function text(child: string, color?: Color, weight?: "bold"): TextNode {
  return { type: "text", props: { color, weight }, children: [child] };
}

function windows(account: JsonObject): JsonObject[] {
  const limits = Array.isArray(account.rate_limits) ? account.rate_limits.map(object) : [];
  const limit =
    limits.find((entry) => entry.limit_id === CODEX_STATUSLINE.quotaId) ??
    (limits.length === 1 ? limits[0] : undefined);
  return limit ? [object(limit.primary_limit), object(limit.secondary_limit)] : [];
}

function quota(window: JsonObject, name: string, now: Date): TextNode | undefined {
  const used = number(window.used_percent);
  if (used === undefined) return undefined;
  const reset = number(window.resets_at);
  const expired = reset !== undefined && reset <= now.getTime() / MS_PER_SECOND;
  const pct = expired ? 0 : Math.min(PERCENT, used);
  const color =
    pct >= THRESHOLDS.windowCrit ? "red" : pct >= THRESHOLDS.windowWarn ? "yellow" : "green";
  const children = [text(`${name} `), text(`${bar(pct)} ${Math.round(pct)}%`, color)];
  if (
    reset !== undefined &&
    !expired &&
    Number.isFinite(new Date(reset * MS_PER_SECOND).getTime())
  ) {
    children.push(text(` ${GLYPHS.reset}${formatReset(reset, now)}`, "status-metadata"));
  }
  return { type: "text", props: {}, children };
}

export function createFooterRenderer(loadGit = readGit) {
  let git: { cwd: string; until: number; state: ReturnType<typeof readGit> } | undefined;

  return (state: JsonObject, now = new Date()) => {
    const thread = object(state.thread);
    const model = object(thread.model);
    const usage = object(thread.usage);
    const cwd = object(thread.workspace).cwd;
    const segments: TextNode[] = [];
    const modelName = label(model.display_name);
    const reasoning = label(model.reasoning_level);
    const threadName = label(thread.name);
    if (modelName) segments.push(text(modelName, "status-model", "bold"));
    if (reasoning) segments.push(text(reasoning, "status-mode"));
    if (threadName) segments.push(text(`${GLYPHS.session} ${threadName}`, "status-thread"));

    if (typeof cwd === "string" && isAbsolute(cwd) && !cwd.includes("\0")) {
      if (git?.cwd !== cwd || git.until <= now.getTime()) {
        const deadline = performance.now() + CODEX_STATUSLINE.gitBudgetMs;
        git = {
          cwd,
          until: now.getTime() + CODEX_STATUSLINE.gitRefreshMs,
          state: loadGit(cwd, (dir, args) => {
            const remaining = Math.floor(deadline - performance.now());
            return remaining > 0 ? runGit(dir, args, remaining) : null;
          }),
        };
      }
      if (git.state) {
        const { branch, worktree, ahead } = git.state;
        const children = [text(`${GLYPHS.branch} ${label(branch)}`, "status-branch")];
        if (worktree)
          children.push(text(` ${GLYPHS.worktree} ${label(worktree)}`, "status-metadata"));
        if (ahead > 0) children.push(text(` ${GLYPHS.ahead}${ahead}`, "green"));
        segments.push({ type: "text", props: {}, children });
      }
    }

    const accountWindows = windows(object(state.account));
    for (const { minutes, label: name } of CODEX_STATUSLINE.windows) {
      const window = accountWindows.find((entry) => entry.window_minutes === minutes);
      const segment = window && quota(window, name, now);
      if (segment) segments.push(segment);
    }

    const context = object(usage.context);
    const used = number(context.used_tokens);
    const size = number(context.context_window_size);
    if (used !== undefined && size !== undefined && size > 0) {
      segments.push(text(`${humanTokens(used)}/${humanTokens(size)}`, "status-usage"));
    } else {
      const pct = number(context.used_percentage);
      if (pct !== undefined) {
        segments.push(
          text(`${STRINGS.contextPrefix} ${Math.round(Math.min(PERCENT, pct))}%`, "status-usage"),
        );
      }
    }

    const totals = object(usage.total);
    const input = number(totals.total_input_tokens);
    const cached = number(totals.cache_read_input_tokens);
    if (input !== undefined && input > 0 && cached !== undefined && cached <= input) {
      const pct = Math.round((cached / input) * PERCENT);
      segments.push(
        text(
          `${CODEX_STATUSLINE.cacheLabel} ${pct}% ${CODEX_STATUSLINE.cumulativeLabel}`,
          "status-usage",
        ),
      );
    }

    if (segments.length === 0) return null;
    return {
      type: "row",
      props: { gap: 1, rowGap: 0, wrap: "wrap" },
      children: segments.map((segment, index) =>
        index === 0
          ? segment
          : {
              type: "text",
              props: {},
              children: [text(`${GLYPHS.separator} `, "status-metadata"), segment],
            },
      ),
    };
  };
}
