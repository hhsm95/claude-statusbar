## Decisions

Implement the provider in TypeScript and reuse the existing Git and formatting logic. Codex supplies the displayed thread state through MCP. Use structured text and theme colors for the footer. Cache Git lookups briefly between refreshes.

The snapshot provides cumulative cache token counts. Label the resulting ratio as cumulative. An expiry countdown requires an actual expiry timestamp from Codex.
