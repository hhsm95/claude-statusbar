# AGENTS.md

`@hhsm95/claude-statusbar` es un CLI en TypeScript y ESM para Node.js 22.13 o superior. Claude Code lo ejecuta como comando de `statusLine`. Codex CLI se conecta al subcomando `codex-mcp` como proveedor MCP de su barra.

## Comandos

```bash
npm ci
npm run check
npm run build
npm test
npx biome check --write .
```

`npm run check` ejecuta Biome, el type-check y la suite completa. `npm run build` compila a `dist/`. `Taskfile.yml` ofrece `task check`, `task setup` para compilar, enlazar e instalar la barra de Claude Code, y `task unlink`.

Las pruebas usan `node:test` con `tsx`. Incluye `test/setup.ts` para fijar la zona horaria a UTC cuando ejecutes pruebas específicas.

```bash
node --import tsx --import ./test/setup.ts --test test/segments/cache.test.ts
node --import tsx --import ./test/setup.ts --test --test-name-pattern "expired" test/segments/cache.test.ts
node --import tsx --import ./test/setup.ts --test test/codex-mcp.test.ts
```

Para comprobar los puntos de entrada compilados:

```bash
echo '{"model":{"display_name":"Opus 5.5"}}' | NO_COLOR=1 node dist/cli.js
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/cli.js codex-mcp
```

## Arquitectura

- `src/cli.ts` despacha los comandos. Sin argumentos, lee el JSON de Claude Code de stdin hasta `MAX_STDIN_BYTES`. Los comandos interactivos se cargan bajo demanda.
- `src/input.ts` normaliza el JSON de Claude Code y tolera campos ausentes o con tipos inesperados. `src/render.ts` recorre el registro y omite segmentos deshabilitados, vacíos o fallidos. Ante un fallo general muestra `no data`.
- Cada segmento de Claude Code devuelve piezas `fixed`, `name` o `bar`. `src/layout.ts` acorta nombres, elimina barras y ajusta a varias líneas según `COLUMNS`. Inyecta reloj, Git y colores mediante `RenderContext`. Para un segmento nuevo, actualiza `SEGMENT_IDS`, `src/segments/registry.ts`, pruebas, README y CHANGELOG.
- La configuración de Claude Code vive en `$CLAUDE_CONFIG_DIR` o `~/.claude`. `src/json-file.ts` escribe `settings.json` y `statusbar.json` de forma atómica. `init` cambia la entrada `statusLine` y guarda el valor previo para `uninstall`.
- `src/git.ts` ejecuta Git con tiempo límite. Los datos externos se consultan según disponibilidad. El segmento de sesión lee `<claudeDir>/sessions/*.json` y `src/transcript.ts` lee solo el final del JSONL para extraer la hora de la última solicitud, el TTL y los tokens del prompt de Claude Code.
- `src/codex/mcp.ts` anuncia el proveedor y sirve su recurso por stdio. `src/codex/footer.ts` convierte el snapshot del hilo visible en un árbol de UI y reutiliza la detección de worktrees y los formatos de cuota y tokens. La caché de Codex se muestra como porcentaje acumulado cuando hay contadores disponibles.

## Convenciones

- Mantén las rutas de renderizado con módulos integrados de Node.js. `@inquirer/prompts` se carga bajo demanda.
- Usa TypeScript con `strict` y `noUncheckedIndexedAccess`, importaciones explícitas con extensión `.ts` e identificadores en inglés. Evita `any`, `console.*` y archivos barrel.
- Centraliza las constantes, los mensajes de la interfaz, los glifos, los umbrales y los límites de tiempo en `src/constants.ts`. Los mensajes de la interfaz del CLI están en inglés.
- Mantén la compatibilidad de rutas y comandos Git con macOS, Linux y Windows. CI ejecuta `check`, `build` y una prueba de humo con Node.js 22 y 24.
- Las especificaciones vigentes están en `openspec/specs/` y los cambios archivados en `openspec/changes/archive/`.
- Usa Conventional Commits y dirige la revisión a `main`. El remoto configurado es GitHub. Los tags `v<version>` deben coincidir con `package.json` y activan la publicación en npm mediante Trusted Publishing.
