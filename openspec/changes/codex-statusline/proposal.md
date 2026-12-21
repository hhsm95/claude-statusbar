## Why

Codex CLI can render a custom footer through MCP. Users want the visual style and worktree information already available in Claude Code.

## What Changes

- Add a local stdio MCP provider for the Codex CLI footer.
- Display model, reasoning, thread, Git, quota windows, context and observed cache usage when available.

## Capabilities

- `codex-statusline` provides the Codex CLI footer.

## Impact

The existing npm package ships the provider through a new CLI subcommand.
