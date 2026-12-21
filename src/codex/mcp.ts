import { createInterface } from "node:readline";
import { CODEX_STATUSLINE as MCP } from "../constants.ts";
import { isJsonObject } from "../json-file.ts";
import { createFooterRenderer, object } from "./footer.ts";

const tool = {
  name: MCP.tool,
  title: MCP.title,
  description: MCP.description,
  inputSchema: { type: "object", properties: {} },
  _meta: { "openai/ui": { entrypoints: [{ type: "statusline", resourceUri: MCP.uri }] } },
};
const resource = { name: MCP.tool, uri: MCP.uri, mimeType: MCP.mimeType };

export async function serveCodexStatusline(version: string): Promise<void> {
  const render = createFooterRenderer();
  const stdin = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of stdin) {
    const reply = (id: string | number | null, body: object): void => {
      process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, ...body })}\n`);
    };
    let request: unknown;
    try {
      request = JSON.parse(line);
    } catch {
      reply(null, { error: MCP.errors.parse });
      continue;
    }
    if (!isJsonObject(request) || request.jsonrpc !== "2.0" || typeof request.method !== "string") {
      reply(null, { error: MCP.errors.request });
      continue;
    }
    if (!Object.hasOwn(request, "id")) continue;
    const { id, method } = request;
    if (id !== null && typeof id !== "string" && typeof id !== "number") {
      reply(null, { error: MCP.errors.request });
      continue;
    }

    const params = object(request.params);
    switch (method) {
      case "initialize":
        reply(id, {
          result: {
            protocolVersion: MCP.protocol,
            capabilities: { tools: {}, resources: {} },
            serverInfo: { name: MCP.name, version },
          },
        });
        break;
      case "ping":
        reply(id, { result: {} });
        break;
      case "tools/list":
        reply(id, { result: { tools: [tool] } });
        break;
      case "tools/call":
        reply(
          id,
          params.name === MCP.tool
            ? { result: { content: [{ type: "text", text: MCP.uri }] } }
            : { error: MCP.errors.params },
        );
        break;
      case "resources/list":
        reply(id, { result: { resources: [resource] } });
        break;
      case "resources/templates/list":
        reply(id, { result: { resourceTemplates: [] } });
        break;
      case "resources/read": {
        if (params.uri !== MCP.uri) {
          reply(id, { error: MCP.errors.resource });
          break;
        }
        const state = object(object(params._meta)[MCP.stateKey]);
        const tree = render(state);
        reply(id, { result: { contents: [{ ...resource, text: JSON.stringify(tree) }] } });
        break;
      }
      default:
        reply(id, { error: MCP.errors.method });
    }
  }
}
