import { readFile, open } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../../../docs/windguild");

export async function annotations(args: { module?: string; start?: number }) {
  const name = args.module ?? "INDEX";
  const start = args.start ?? 1;
  if (typeof name !== "string" || !/^[\w]+(?:\/[\w]+)*$/.test(name) ||
      !Number.isSafeInteger(start) || start < 1) throw Error("Use an index entry and a positive start line.");
  const index = await readFile(join(dir, "INDEX.md"), "utf8");
  if (name === "INDEX") return index;
  if (!index.includes("[" + name + ".lua]")) throw Error("Unknown annotation. Omit module to list entries.");
  const lines = (await readFile(join(dir, name + ".lua"), "utf8").catch(() => { throw Error("Run install-windguild.ps1 to install the annotations."); })).split(/\r?\n/);
  if (start > lines.length) throw Error("Start exceeds file length.");
  const end = Math.min(start + 149, lines.length);
  return ["Windguild @meta | " + name + " | " + start + "-" + end + "/" + lines.length,
    "Declarations only. Check availability separately.", ...lines.slice(start-1, end),
    end < lines.length ? "Next start=" + (end+1) : ""].join("\n");
}

export function parseScan(text: string, phase: string) {
  if (!["loaded", "game", "latest"].includes(phase)) throw Error("Invalid phase");
  let active = "", result = "";
  const rows = new Map<string,string>();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/\[WindguildCheck\] (.*)$/);
    if (!match) continue;
    const value = match[1];
    if (value.startsWith("BEGIN ")) {
      active = /^BEGIN (loaded|game) b768e79$/.exec(value)?.[1] ?? "";
      rows.clear();
      if (active && (phase === "latest" || phase === active)) result = "";
    } else if (active && value === "END " + active + " 150") {
      if (rows.size === 150 && (phase === "latest" || phase === active))
        result = active + " | b768e79 | visible declarations, no calls tested\n" + [...rows.values()].join("\n");
      active = "";
    } else if (active) {
      const row = /^([\w/]+) [\w.]+ (?:\w+) \d+\/\d+ errors=\d+$/.exec(value);
      if (row && value.length < 512) rows.set(row[1], value);
    }
  }
  return result || "No complete WindguildCheck scan for " + phase + " in the log tail.";
}

export async function availability(phase = "latest") {
  const path = process.env.UMBRELLA_DEBUG_LOG;
  if (!path) return "Set UMBRELLA_DEBUG_LOG to the full debug.log path and restart MCP.";
  const log = await open(path, "r");
  try {
    const {size} = await log.stat();
    const length = Math.min(size, 4194304);
    const data = Buffer.alloc(length);
    const {bytesRead} = await log.read(data, 0, length, size-length);
    return parseScan(data.toString("utf8", 0, bytesRead), phase);
  } finally { await log.close(); }
}
