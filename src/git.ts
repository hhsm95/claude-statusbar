import { execFileSync } from "node:child_process";
import { GIT_TIMEOUT_MS } from "./constants.ts";

/** Runs `git -C <dir> <args>`; returns trimmed stdout, or null on any failure or timeout. */
export function runGit(
  dir: string,
  args: readonly string[],
  timeout = GIT_TIMEOUT_MS,
): string | null {
  try {
    return execFileSync("git", ["-C", dir, ...args], {
      encoding: "utf8",
      timeout,
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    }).trim();
  } catch {
    return null;
  }
}
