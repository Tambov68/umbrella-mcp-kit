#!/usr/bin/env node

import { annotations, availability } from "./windguild.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { readFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { runFile } from "./process-runner.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to luatool.exe (relative to MCP server)
const LUATOOL_PATH = join(__dirname, "../../runtime/luatool.exe");
const API_DOCS_PATH = join(__dirname, "../../../docs/API");

function getArgumentRecord(args: unknown): Record<string, unknown> {
  if (typeof args !== "object" || args === null || Array.isArray(args)) return {};
  return args as Record<string, unknown>;
}

function requiredString(args: unknown, key: string): string {
  const value = getArgumentRecord(args)[key];
  if (typeof value !== "string" || value.trim().length === 0 || value.includes("\0")) {
    throw new Error(`${key} must be a non-empty string`);
  }
  return value;
}

function optionalString(args: unknown, key: string): string | undefined {
  if (getArgumentRecord(args)[key] === undefined) return undefined;
  return requiredString(args, key);
}

function optionalBoolean(args: unknown, key: string): boolean | undefined {
  const value = getArgumentRecord(args)[key];
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") throw new Error(`${key} must be a boolean`);
  return value;
}

function commandErrorText(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const details = error as Error & { stdout?: string; stderr?: string };
  const stdout = details.stdout?.trimEnd();
  const stderr = details.stderr?.trimEnd();
  const output = [stdout, stderr ? `Stderr: ${stderr}` : undefined].filter(Boolean).join("\n");
  return output || error.message;
}

class UmbrellaMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "umbrella-mcp-server",
        version: "1.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();

    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "umbrella_check",
          description: "Check Lua script for syntax errors, API usage, localization issues, and more using luatool.exe check",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                minLength: 1,
                description: "Path to the .lua script file to check",
              },
              against: {
                type: "string",
                minLength: 1,
                description: "Optional path to compare against (to detect breaking changes in menu items)",
              },
              with_log: {
                type: "boolean",
                description: "Show errors from debug.log after last reload (use --log flag)",
              },
            },
            required: ["file_path"],
          },
        },
        {
          name: "umbrella_data",
          description: "Get game data (abilities, items, units) from Dota 2 using luatool.exe data",
          inputSchema: {
            type: "object",
            properties: {
              type: {
                type: "string",
                enum: ["ability", "item", "unit", "find"],
                description: "Type of data to retrieve",
              },
              name: {
                type: "string",
                minLength: 1,
                description: "Name of ability/item/unit, or search query for 'find' type",
              },
            },
            required: ["type", "name"],
          },
        },
        {
          name: "umbrella_new",
          description: "Create a new Lua script with qLocalizer and menu template using luatool.exe new",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                minLength: 1,
                description: "Path where the new .lua script will be created",
              },
              title: {
                type: "string",
                minLength: 1,
                description: "Optional script title for the menu (defaults to filename)",
              },
              prefix: {
                type: "string",
                pattern: "^[A-Za-z]{2,3}$",
                description: "Optional 2-3 letter prefix for localization keys",
              },
            },
            required: ["file_path"],
          },
        },
        {
          name: "umbrella_migrate",
          description: "Migrate old script to use qLocalizer and modern menu patterns using luatool.exe migrate",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                minLength: 1,
                description: "Path to the existing .lua script to migrate",
              },
              prefix: {
                type: "string",
                pattern: "^[A-Za-z]{2,3}$",
                description: "2-3 letter prefix for localization keys",
              },
            },
            required: ["file_path", "prefix"],
          },
        },
        {
          name: "umbrella_version",
          description: "Get luatool.exe version and check for updates",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
        {
          name: "umbrella_windguild",
          description: "List Windguild annotations or read a module such as helpers/XHelpers/XNeutralCamps. Omit .lua.",
          inputSchema: { type: "object", properties: { module: { type: "string" }, start: { type: "integer", minimum: 1 } } },
        },
        {
          name: "umbrella_windguild_status",
          description: "Read a completed WindguildCheck scan from the configured Umbrella log. No live calls.",
          inputSchema: { type: "object", properties: { phase: { type: "string", enum: ["latest", "loaded", "game"] } } },
        },
        {
          name: "umbrella_get_api",
          description: "Get Umbrella API documentation for a specific module",
          inputSchema: {
            type: "object",
            properties: {
              module: {
                type: "string",
                description: "Module name (e.g., 'NPC', 'Render', 'Entity', 'Ability')",
              },
            },
            required: ["module"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        switch (request.params.name) {
          case "umbrella_check":
            return await this.handleCheck(request.params.arguments);
          case "umbrella_data":
            return await this.handleData(request.params.arguments);
          case "umbrella_new":
            return await this.handleNew(request.params.arguments);
          case "umbrella_migrate":
            return await this.handleMigrate(request.params.arguments);
          case "umbrella_version":
            return await this.handleVersion();
          case "umbrella_windguild":
            return { content: [{ type: "text", text: await annotations(request.params.arguments ?? {}) }] };
          case "umbrella_windguild_status":
            return { content: [{ type: "text", text: await availability(request.params.arguments?.phase as string | undefined) }] };
          case "umbrella_get_api":
            return await this.handleGetAPI(request.params.arguments);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${request.params.name}`
            );
        }
      } catch (error: unknown) {
        if (error instanceof McpError) throw error;
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
  }

  private async handleCheck(args: unknown) {
    const filePath = requiredString(args, "file_path");
    const against = optionalString(args, "against");
    const withLog = optionalBoolean(args, "with_log") ?? false;
    const commandArgs = ["check", filePath];
    if (against !== undefined) commandArgs.push("--against", against);
    if (withLog) commandArgs.push("--log");

    try {
      const { stdout, stderr } = await runFile(LUATOOL_PATH, commandArgs);

      return {
        content: [
          {
            type: "text",
            text: `Script check completed:\n\n${stdout}${stderr ? `\nStderr: ${stderr}` : ""}`,
          },
        ],
      };
    } catch (error: unknown) {
      return {
        content: [
          {
            type: "text",
            text: `Script check found issues:\n\n${commandErrorText(error)}`,
          },
        ],
      };
    }
  }

  private async handleData(args: unknown) {
    const type = requiredString(args, "type");
    if (!["ability", "item", "unit", "find"].includes(type)) {
      throw new Error("type must be ability, item, unit, or find");
    }
    const name = requiredString(args, "name");

    try {
      const { stdout } = await runFile(LUATOOL_PATH, ["data", type, name]);

      return {
        content: [
          {
            type: "text",
            text: `Game data:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: unknown) {
      throw new Error(`Failed to get game data: ${commandErrorText(error)}`);
    }
  }

  private async handleNew(args: unknown) {
    const filePath = requiredString(args, "file_path");
    const title = optionalString(args, "title");
    const prefix = optionalString(args, "prefix");
    if (prefix !== undefined && !/^[A-Za-z]{2,3}$/.test(prefix)) {
      throw new Error("prefix must contain 2 or 3 ASCII letters");
    }
    const commandArgs = ["new", filePath];
    if (title !== undefined) commandArgs.push("--title", title);
    if (prefix !== undefined) commandArgs.push("--prefix", prefix);

    try {
      const { stdout } = await runFile(LUATOOL_PATH, commandArgs);

      return {
        content: [
          {
            type: "text",
            text: `New script created:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: unknown) {
      throw new Error(`Failed to create new script: ${commandErrorText(error)}`);
    }
  }

  private async handleMigrate(args: unknown) {
    const filePath = requiredString(args, "file_path");
    const prefix = requiredString(args, "prefix");
    if (!/^[A-Za-z]{2,3}$/.test(prefix)) {
      throw new Error("prefix must contain 2 or 3 ASCII letters");
    }

    try {
      const { stdout } = await runFile(LUATOOL_PATH, ["migrate", filePath, "--prefix", prefix]);

      return {
        content: [
          {
            type: "text",
            text: `Script migrated:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: unknown) {
      throw new Error(`Failed to migrate script: ${commandErrorText(error)}`);
    }
  }

  private async handleVersion() {
    try {
      const { stdout } = await runFile(LUATOOL_PATH, ["version"]);

      return {
        content: [
          {
            type: "text",
            text: `luatool.exe version:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: unknown) {
      throw new Error(`Failed to get version: ${commandErrorText(error)}`);
    }
  }

  private async handleGetAPI(args: unknown) {
    const module = requiredString(args, "module");
    if (!/^\w+$/.test(module)) throw Error("Invalid API module");
    const apiFilePath = join(API_DOCS_PATH, `${module}.md`);

    try {
      const content = await readFile(apiFilePath, "utf8");

      return {
        content: [
          {
            type: "text",
            text: `API Documentation for ${module}:\n\n${content}`,
          },
        ],
      };
    } catch (error: unknown) {
      throw new Error(`API documentation not found for module '${module}'. Available modules are in docs/API/ directory.`);
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Umbrella MCP server running on stdio");
  }
}

const server = new UmbrellaMCPServer();
server.run().catch(console.error);
