## ADDED Requirements

### Requirement: Codex CLI footer

The CLI SHALL expose a local MCP statusline provider that renders data for the displayed Codex thread.

#### Scenario: Session in a linked worktree

- **WHEN** Codex requests the footer for a thread in a linked worktree
- **THEN** the footer shows the branch and worktree folder name

#### Scenario: Cache counters without an expiry timestamp

- **WHEN** Codex provides cumulative input and cached input token counts without a verified expiry
- **THEN** the footer shows the cumulative cache hit rate and omits the expiry countdown
