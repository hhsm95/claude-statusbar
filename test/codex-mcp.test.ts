import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { CODEX_STATUSLINE as MCP } from "../src/constants.ts";
import { runCli, useTempClaudeDir } from "./cli-helper.ts";

const temp = useTempClaudeDir();

test("discovers and renders the displayed Codex thread over MCP", () => {
  const main = join(temp.dir(), "main");
  const linked = join(temp.dir(), "wt-a");
  const git = (...args: string[]): void => {
    execFileSync("git", args, { cwd: temp.dir(), stdio: "ignore" });
  };
  git("init", "-q", "-b", "main", main);
  git(
    "-C",
    main,
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.com",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-q",
    "--allow-empty",
    "-m",
    "baseline",
  );
  git("-C", main, "worktree", "add", "-q", "-b", "feat/x", linked);

  const reset = Math.floor(Date.now() / 1000) + 600;
  const account = {
    rate_limits: [
      {
        limit_id: "codex",
        primary_limit: {
          used_percent: 74,
          window_minutes: 300,
          resets_at: reset,
        },
      },
    ],
  };
  const thread = {
    model: { display_name: "GPT-5.6", reasoning_level: "high" },
    name: "api-worker",
    workspace: { cwd: linked },
    usage: {
      context: { used_tokens: 163000, context_window_size: 200000 },
      total: { total_input_tokens: 200000, cache_read_input_tokens: 164000 },
    },
  };
  const read = (id: number, state: object) => ({
    id,
    method: "resources/read",
    params: { uri: MCP.uri, _meta: { [MCP.stateKey]: state } },
  });
  const requests = [
    { id: 1, method: "initialize" },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    read(3, { account, thread }),
    read(4, { thread: { ...thread, workspace: { cwd: main }, usage: {} } }),
    read(5, {}),
  ]
    .map((request) => JSON.stringify({ jsonrpc: "2.0", ...request }))
    .join("\n");
  const result = runCli(["codex-mcp"], { input: requests });
  assert.equal(result.status, 0);
  assert.equal(result.stderr, "");
  const replies = result.stdout.trim().split("\n");
  assert.equal(replies.length, 5);
  assert.match(replies[0] ?? "", /"capabilities":\{"tools":\{\},"resources":\{\}\}/);
  assert.match(
    replies[1] ?? "",
    /"type":"statusline","resourceUri":"ui:\/\/codex-statusbar\/footer"/,
  );
  assert.match(
    replies[2] ?? "",
    /GPT-5\.6.*high.*api-worker.*feat\/x.*⌂ wt-a.*5h.*74%.*↺.*163K\/200K.*cache 82% cumulative/,
  );
  assert.doesNotMatch(replies[2] ?? "", /⏱|expired/);
  assert.match(replies[3] ?? "", /⎇ main/);
  assert.doesNotMatch(replies[3] ?? "", /⌂|cache/);
  assert.match(replies[4] ?? "", /"text":"null"/);
});
