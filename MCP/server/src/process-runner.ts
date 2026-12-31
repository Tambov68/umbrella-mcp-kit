import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export function runFile(file: string, args: readonly string[]) {
  return execFileAsync(file, [...args], {
    encoding: "utf8",
    windowsHide: true,
  });
}
